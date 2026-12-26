import {
  createRefreshToken,
  InvalidRefreshTokenError,
  parseRefreshToken,
  sessionExpiresAt,
} from '../domain/session.js';
import type { AuthTokens, SessionStore, TokenIssuer } from './ports.js';

export class RefreshSession {
  constructor(
    private readonly sessions: Pick<SessionStore, 'rotate' | 'revoke'>,
    private readonly tokens: TokenIssuer,
  ) {}

  async execute(token: string): Promise<AuthTokens> {
    const { sessionId, hash } = parseRefreshToken(token);
    const next = createRefreshToken(sessionId);
    const user = await this.sessions.rotate({
      sessionId,
      currentHash: hash,
      newHash: next.hash,
      expiresAt: sessionExpiresAt(),
    });
    if (!user) {
      // Token lama dipakai lagi: mungkin dicuri, jadi session dimatikan.
      await this.sessions.revoke(sessionId);
      throw new InvalidRefreshTokenError();
    }
    const accessToken = await this.tokens.issue(user);
    return { ...accessToken, refreshToken: next.token };
  }
}
