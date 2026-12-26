import { KeyObject } from 'node:crypto';
import { AccessToken, TokenIssuer } from '../application/ports.js';
import { User } from '../domain/user.js';
import { SignJWT } from 'jose';

const EXPIRES_IN_SECONDS = 15 * 60; // 15 menit

export class JwtTokenIssuer implements TokenIssuer {
  constructor(private readonly privateKey: KeyObject) {}

  async issue(user: User): Promise<AccessToken> {
    const now = Math.floor(Date.now() / 1000);

    const accessToken = await new SignJWT({ role: user.role })
      .setProtectedHeader({ alg: 'EdDSA' })
      .setSubject(user.id)
      .setIssuer('maberi-auth')
      .setAudience('maberi-api')
      .setIssuedAt(now)
      .setExpirationTime(now + EXPIRES_IN_SECONDS)
      .sign(this.privateKey);
    return {
      accessToken,
      expiresIn: EXPIRES_IN_SECONDS,
    };
  }
}
