import argon2 from 'argon2';

export function hashAdminCredential(value: string): Promise<string> {
  return argon2.hash(value, {
    type: argon2.argon2id,
    memoryCost: 19_456,
    timeCost: 2,
    parallelism: 1,
  });
}

export async function verifyAdminCredentials(
  username: string,
  password: string,
  usernameHash: string,
  passwordHash: string,
): Promise<boolean> {
  const usernameMatches = await argon2.verify(usernameHash, username.trim());
  const passwordMatches = await argon2.verify(passwordHash, password);
  return usernameMatches && passwordMatches;
}
