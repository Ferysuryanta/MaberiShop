import { randomUUID } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import {
  createRefreshToken,
  InvalidRefreshTokenError,
  parseRefreshToken,
  sessionExpiresAt,
} from './session.js';

describe('refresh token', () => {
  const sessionId = randomUUID();

  it('bisa dibaca kembali menjadi session id dan hash', () => {
    const { token, hash } = createRefreshToken(sessionId);
    expect(parseRefreshToken(token)).toEqual({ sessionId, hash });
  });

  it('tidak menyimpan rahasia asli di hash', () => {
    const { token, hash } = createRefreshToken(sessionId);
    expect(hash).toMatch(/^[0-9a-f]{64}$/);
    expect(token).not.toContain(hash);
  });

  it('selalu berbeda', () => {
    expect(createRefreshToken(sessionId).token).not.toBe(
      createRefreshToken(sessionId).token,
    );
  });

  it.each(['', 'asal', 'bukan-uuid.rahasia', `${randomUUID()}.pendek`])(
    'menolak token %j',
    (token) => {
      expect(() => parseRefreshToken(token)).toThrow(InvalidRefreshTokenError);
    },
  );
});

describe('sessionExpiresAt', () => {
  it('berlaku 30 hari', () => {
    const now = new Date('2027-01-01T00:00:00Z');
    expect(sessionExpiresAt(now)).toEqual(new Date('2027-01-31T00:00:00Z'));
  });
});
