import { createHash, randomBytes } from 'node:crypto';

const alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';

export function sha256(value: string) {
  return createHash('sha256').update(value, 'utf8').digest('hex');
}

export function createRandomCode(length = 6) {
  const bytes = randomBytes(length);
  let code = '';

  for (let index = 0; index < length; index += 1) {
    code += alphabet[bytes[index] % alphabet.length];
  }

  return code;
}

export function createUnlockCookieValue(code: string, passwordHash: string) {
  return sha256(`${code}:${passwordHash}`);
}
