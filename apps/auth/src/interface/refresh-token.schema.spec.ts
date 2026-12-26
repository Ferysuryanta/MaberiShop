import { describe, expect, it } from 'vitest';
import { ValidationError } from './register.schema.js';
import { parseRefreshTokenRequest } from './refresh-token.schema.js';

describe('parseRefreshTokenRequest', () => {
  it('mengambil refresh token', () => {
    expect(parseRefreshTokenRequest({ refreshToken: 'token' })).toBe('token');
  });

  it.each([
    undefined,
    {},
    { refreshToken: '' },
    { refreshToken: 123 },
    { refreshToken: 'a'.repeat(201) },
  ])('menolak body %#', (body) => {
    expect(() => parseRefreshTokenRequest(body)).toThrow(ValidationError);
  });
});
