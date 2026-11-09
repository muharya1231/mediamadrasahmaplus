import argon2 from 'argon2';
import { StringDecoder } from 'node:string_decoder';

function readPasswordHidden() {
  if (!process.stdin.isTTY || typeof process.stdin.setRawMode !== 'function') {
    throw new Error('Run this command from an interactive terminal.');
  }

  return new Promise((resolve, reject) => {
    let password = '';
    const decoder = new StringDecoder('utf8');

    const cleanup = () => {
      process.stdin.off('data', onData);
      process.stdin.setRawMode(false);
      process.stdin.pause();
      process.stdout.write('\n');
    };

    const onData = (chunk) => {
      const input = decoder.write(chunk);
      for (const character of input) {
        if (character === '\u0003' || character === '\u0004') {
          cleanup();
          reject(new Error('Password input cancelled.'));
          return;
        }
        if (character === '\r' || character === '\n') {
          cleanup();
          resolve(password);
          return;
        }
        if (character === '\u007f' || character === '\b') {
          password = Array.from(password).slice(0, -1).join('');
          continue;
        }
        if (character >= ' ') password += character;
      }
    };

    process.stdout.write('Admin password (input hidden): ');
    process.stdin.setRawMode(true);
    process.stdin.resume();
    process.stdin.on('data', onData);
  });
}

try {
  const password = await readPasswordHidden();
  if (password.length < 1 || Buffer.byteLength(password, 'utf8') > 1024) {
    throw new Error('Password must contain between 1 and 1024 bytes.');
  }

  const hash = await argon2.hash(password, {
    type: argon2.argon2id,
    memoryCost: 19_456,
    timeCost: 2,
    parallelism: 1,
  });
  process.stdout.write(`${hash}\n`);
} catch (error) {
  const message = error instanceof Error ? error.message : 'Password hash generation failed.';
  process.stderr.write(`${message}\n`);
  process.exitCode = 1;
}
