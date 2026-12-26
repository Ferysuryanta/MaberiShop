import { createPublicKey, generateKeyPairSync } from 'node:crypto';
import { jwtVerify } from 'jose';
import { describe, expect, it } from 'vitest';
import { JwtTokenIssuer } from './jwt-token-issuer.js';

const { privateKey } = generateKeyPairSync('ed25519');
const user = {
  id: 'id-1',
  email: 'budi@example.com',
  name: 'Budi',
  role: 'buyer' as const,
};

describe('JwtTokenIssuer', () => {
  it('membuat token 15 menit yang bisa diperiksa dengan public key', async () => {
    const result = await new JwtTokenIssuer(privateKey).issue(user);
    const { payload } = await jwtVerify(
      result.accessToken,
      createPublicKey(privateKey),
      { issuer: 'maberi-auth', audience: 'maberi-api' },
    );

    expect(result.expiresIn).toBe(900);
    expect(payload).toMatchObject({ sub: 'id-1', role: 'buyer' });
    expect(payload.exp! - payload.iat!).toBe(900);
  });

  it('tidak memasukkan data pribadi', async () => {
    const { accessToken } = await new JwtTokenIssuer(privateKey).issue(user);
    const payload = Buffer.from(accessToken.split('.')[1], 'base64url');
    expect(payload.toString()).not.toMatch(/budi/i);
  });
});
