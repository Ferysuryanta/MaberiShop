import {
  InvalidRefreshTokenError,
  parseRefreshToken,
} from '../domain/session.js';
import type { SessionStore } from './ports.js';

export class LogoutUser {
  constructor(private readonly sessions: Pick<SessionStore, 'revoke'>) {}

  async execute(token: string): Promise<void> {
    try {
      await this.sessions.revoke(parseRefreshToken(token).sessionId);
    } catch (error) {
      // Token rusak berarti tidak ada session yang perlu dicabut.
      if (!(error instanceof InvalidRefreshTokenError)) throw error;
    }
  }
}
