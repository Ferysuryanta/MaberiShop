import { randomUUID } from 'node:crypto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  createRefreshToken,
  InvalidRefreshTokenError,
  parseRefreshToken,
} from '../domain/session.js';
import type { User } from '../domain/user.js';
import type { SessionStore, TokenIssuer } from './ports.js';
import { RefreshSession } from './refresh-session.js';

const user: User = {
  id: 'id-1',
  email: 'budi@example.com',
  name: 'Budi',
  role: 'buyer',
};

describe('RefreshSession', () => {
  const rotate = vi.fn<SessionStore['rotate']>();
  const revoke = vi.fn<SessionStore['revoke']>();
  const issue = vi.fn<TokenIssuer['issue']>();
  const refreshSession = new RefreshSession({ rotate, revoke }, { issue });
  const sessionId = randomUUID();
  const current = createRefreshToken(sessionId);

  beforeEach(() => {
    rotate.mockReset().mockResolvedValue(user);
    revoke.mockReset().mockResolvedValue();
    issue
      .mockReset()
      .mockResolvedValue({ accessToken: 'baru', expiresIn: 900 });
  });

  it('menukar token lama dengan token baru di session yang sama', async () => {
    const result = await refreshSession.execute(current.token);
    const next = parseRefreshToken(result.refreshToken);

    expect(result.accessToken).toBe('baru');
    expect(next.sessionId).toBe(sessionId);
    expect(next.hash).not.toBe(current.hash);
    expect(rotate).toHaveBeenCalledWith({
      sessionId,
      currentHash: current.hash,
      newHash: next.hash,
      expiresAt: expect.any(Date),
    });
    expect(revoke).not.toHaveBeenCalled();
  });

  it('mencabut session jika token tidak berlaku lagi', async () => {
    rotate.mockResolvedValue(undefined);

    await expect(refreshSession.execute(current.token)).rejects.toThrow(
      InvalidRefreshTokenError,
    );
    expect(revoke).toHaveBeenCalledWith(sessionId);
    expect(issue).not.toHaveBeenCalled();
  });

  it('menolak token rusak tanpa menyentuh database', async () => {
    await expect(refreshSession.execute('asal')).rejects.toThrow(
      InvalidRefreshTokenError,
    );
    expect(rotate).not.toHaveBeenCalled();
    expect(revoke).not.toHaveBeenCalled();
  });
});
