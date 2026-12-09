import argon2 from 'argon2';
import { StringDecoder } from 'node:string_decoder';

function readHidden(label) {
  if (!process.stdin.isTTY || typeof process.stdin.setRawMode !== 'function') {
    throw new Error('Run this command from an interactive terminal.');
  }

  return new Promise((resolve, reject) => {
    let value = '';
    const decoder = new StringDecoder('utf8');

    const cleanup = () => {
      process.stdin.off('data', onData);
      process.stdin.setRawMode(false);
      process.stdin.pause();
      process.stdout.write('\n');
    };

    const onData = (chunk) => {
      for (const character of decoder.write(chunk)) {
        if (character === '\u0003' || character === '\u0004') {
          cleanup();
          reject(new Error('Credential input cancelled.'));
          return;
        }
        if (character === '\r' || character === '\n') {
          cleanup();
          resolve(value);
          return;
        }
        if (character === '\u007f' || character === '\b') {
          value = Array.from(value).slice(0, -1).join('');
          continue;
        }
        if (character >= ' ') value += character;
      }
    };

    process.stdout.write(label);
    process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdin.on('data', onData);
  });
}

async function hashSecret(secret) {
  return argon2.hash(secret, {
    type: argon2.argon2id,
    memoryCost: 19_456,
    timeCost: 2,
    parallelism: 1,
  });
}

try {
  const username = (await readHidden('Admin username (input hidden): ')).trim();
  if (username.length < 1 || username.length > 128 || Buffer.byteLength(username, 'utf8') > 1024) {
    throw new Error('Username must contain between 1 and 128 characters.');
  }

  const password = await readHidden('Admin password (input hidden): ');
  if (password.length < 1 || Buffer.byteLength(password, 'utf8') > 1024) {
    throw new Error('Password must contain between 1 and 1024 bytes.');
  }

  const passwordConfirmation = await readHidden('Confirm admin password (input hidden): ');
  if (password !== passwordConfirmation) {
    throw new Error('Passwords do not match.');
  }

  const usernameHash = await hashSecret(username);
  const passwordHash = await hashSecret(password);
  process.stdout.write(`ADMIN_USERNAME_HASH=${usernameHash}\n`);
  process.stdout.write(`ADMIN_PASSWORD_HASH=${passwordHash}\n`);
} catch (error) {
  const message = error instanceof Error ? error.message : 'Credential hash generation failed.';
  process.stderr.write(`${message}\n`);
  process.exitCode = 1;
}
