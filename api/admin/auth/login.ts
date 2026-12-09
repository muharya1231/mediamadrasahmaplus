import type { VercelApiHandler } from '@vercel/node';
import { verifyAdminCredentials } from '../../_lib/auth/credentials';
import {
  createAdminAccountCrypto,
  normalizeAdminUsername,
} from '../../_lib/auth/admin-account-crypto';
import { assertSameOrigin } from '../../_lib/auth/origin-check';
import {
  beginLoginAttempt,
  finishLoginAttempt,
  hashLoginIdentifier,
} from '../../_lib/auth/rate-limit';
import {
  createSessionToken,
  setSessionCookie,
  type AdminIdentity,
} from '../../_lib/auth/session';
import { readEnv } from '../../_lib/env';
import { ApiError } from '../../_lib/errors';
import { apiHandler, logEvent, readJsonBody, requestIdFromResponse, sendData } from '../../_lib/http';
import { getAdminClient } from '../../_lib/supabase-admin';
import { loginBodySchema, parseBody } from '../../_lib/validation';
import { findAdminAccountByUsernameHash } from '../../_lib/services/admin-account-service';

const handler: VercelApiHandler = apiHandler('POST', async (req, res) => {
  const env = readEnv();
  assertSameOrigin(req, env.appOrigin);

  const input = parseBody(loginBodySchema, await readJsonBody(req));
  const client = getAdminClient();
  const normalizedUsername = normalizeAdminUsername(input.username);
  const attempt = await beginLoginAttempt(client, [
    hashLoginIdentifier(env.sessionSecret, normalizedUsername),
  ]);
  if (!attempt.allowed) {
    throw new ApiError(429, 'rate_limited', 'Too many login attempts. Please try again later.', {
      'Retry-After': String(Math.max(1, attempt.retryAfterSeconds)),
    });
  }
  if (!attempt.attemptId) {
    throw new ApiError(503, 'rate_limit_unavailable', 'Login is temporarily unavailable.');
  }

  let authenticated = await verifyAdminCredentials(
    input.username,
    input.password,
    env.adminUsernameHash,
    env.adminPasswordHash,
  );
  let identity: AdminIdentity = {
    sub: 'root-admin',
    role: 'super_admin',
    sessionVersion: 0,
  };
  let displayUsername = 'Super Admin';

  if (!authenticated) {
    const crypto = createAdminAccountCrypto(env.adminAccountsSecret);
    const account = await findAdminAccountByUsernameHash(
      client,
      crypto.lookupHash(normalizedUsername),
    );
    if (account) {
      const credentialsMatch = await verifyAdminCredentials(
        normalizedUsername,
        input.password,
        account.username_hash,
        account.password_hash,
      );
      authenticated = account.is_active && credentialsMatch;
      if (authenticated) {
        identity = {
          sub: account.id,
          role: 'admin',
          sessionVersion: account.session_version,
        };
        displayUsername = crypto.decryptUsername(account.username_encrypted);
      }
    }
  }

  await finishLoginAttempt(client, attempt.attemptId, authenticated);
  if (!authenticated) {
    logEvent('admin_login_failed', requestIdFromResponse(res));
    throw new ApiError(401, 'invalid_credentials', 'Invalid username or password.');
  }

  setSessionCookie(
    res,
    createSessionToken(env.sessionSecret, identity),
    env.isProduction,
  );
  logEvent('admin_login_succeeded', requestIdFromResponse(res));
  sendData(res, 200, {
    admin: { id: identity.sub, username: displayUsername, role: identity.role },
  });
});

export default handler;
