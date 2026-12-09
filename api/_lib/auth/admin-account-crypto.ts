import { createCipheriv, createDecipheriv, createHmac, randomBytes } from 'node:crypto';
import { ApiError } from '../errors';

export interface AdminAccountCrypto {
  lookupHash(username: string): string;
  encryptUsername(username: string): string;
  decryptUsername(value: string): string;
}

export function normalizeAdminUsername(username: string): string {
  return username.normalize('NFKC').trim().toLowerCase();
}

function deriveKey(secret: Buffer, purpose: string): Buffer {
  return createHmac('sha256', secret).update(`media-madrasah:${purpose}:v1`).digest();
}

function decodeBase64Url(value: string): Buffer {
  if (!/^[A-Za-z0-9_-]+$/.test(value)) {
    throw new Error('Invalid encoded admin account value.');
  }
  const decoded = Buffer.from(value, 'base64url');
  if (decoded.toString('base64url') !== value) {
    throw new Error('Invalid encoded admin account value.');
  }
  return decoded;
}

export function createAdminAccountCrypto(secret: string | null): AdminAccountCrypto {
  if (!secret) {
    throw new ApiError(
      503,
      'server_configuration_error',
      'Admin account security is not configured.',
    );
  }
  const masterKey = Buffer.from(secret, 'base64url');
  if (
    masterKey.byteLength !== 32 ||
    masterKey.toString('base64url') !== secret
  ) {
    throw new ApiError(
      503,
      'server_configuration_error',
      'Admin account security is not configured.',
    );
  }

  const lookupKey = deriveKey(masterKey, 'admin-username-lookup');
  const encryptionKey = deriveKey(masterKey, 'admin-username-encryption');

  return {
    lookupHash(username) {
      return createHmac('sha256', lookupKey)
        .update(normalizeAdminUsername(username), 'utf8')
        .digest('hex');
    },
    encryptUsername(username) {
      const iv = randomBytes(12);
      const cipher = createCipheriv('aes-256-gcm', encryptionKey, iv);
      const encrypted = Buffer.concat([
        cipher.update(username, 'utf8'),
        cipher.final(),
      ]);
      return [
        'v1',
        iv.toString('base64url'),
        cipher.getAuthTag().toString('base64url'),
        encrypted.toString('base64url'),
      ].join('.');
    },
    decryptUsername(value) {
      try {
        const [version, encodedIv, encodedTag, encodedData, extra] = value.split('.');
        if (
          version !== 'v1' ||
          !encodedIv ||
          !encodedTag ||
          encodedData === undefined ||
          extra !== undefined
        ) {
          throw new Error('Invalid encrypted admin account value.');
        }
        const iv = decodeBase64Url(encodedIv);
        const tag = decodeBase64Url(encodedTag);
        const encrypted = decodeBase64Url(encodedData);
        if (iv.byteLength !== 12 || tag.byteLength !== 16) {
          throw new Error('Invalid encrypted admin account value.');
        }
        const decipher = createDecipheriv('aes-256-gcm', encryptionKey, iv);
        decipher.setAuthTag(tag);
        return Buffer.concat([
          decipher.update(encrypted),
          decipher.final(),
        ]).toString('utf8');
      } catch {
        throw new ApiError(
          503,
          'admin_accounts_unavailable',
          'Admin accounts are temporarily unavailable.',
        );
      }
    },
  };
}
