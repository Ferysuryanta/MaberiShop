import { createHash, randomBytes } from 'node:crypto';

export class InvalidRefreshTokenError extends Error {}

export interface NewSession {
  id: string;
  userId: string;
  deviceName: string;
  refreshTokenHash: string;
  expiresAt: Date;
}

const SESSION_DAYS = 30;
// <uuid session> <32 byte acak dalam base64url>
const TOKEN_PATTERN =
  /^([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})\.([\w-]{43})$/;

export function createRefreshToken(sessionId: string) {
  const secret = randomBytes(32).toString('base64url');
  return { token: `${sessionId}.${secret}`, hash: hashSecret(secret) };
}

export function parseRefreshToken(token: string) {
  const match = TOKEN_PATTERN.exec(token);
  if (!match) throw new InvalidRefreshTokenError();
  return { sessionId: match[1], hash: hashSecret(match[2]) };
}

export function sessionExpiresAt(now = new Date()): Date {
  return new Date(now.getTime() + SESSION_DAYS * 24 * 60 * 60 * 1000);
}

// SHA-256 cukup karena rahasianya acak 256 bit, bukan password buatan manusia.
function hashSecret(secret: string): string {
  return createHash('sha256').update(secret).digest('hex');
}
