import { randomUUID } from 'node:crypto';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createRefreshToken } from '../domain/session.js';
import type { SessionStore } from './ports.js';
import { LogoutUser } from './logout-user.js';

describe('LogoutUser', () => {
  const revoke = vi.fn<SessionStore['revoke']>();
  const logoutUser = new LogoutUser({ revoke });

  beforeEach(() => void revoke.mockReset().mockResolvedValue());

  it('mencabut session milik token', async () => {
    const sessionId = randomUUID();
    await logoutUser.execute(createRefreshToken(sessionId).token);
    expect(revoke).toHaveBeenCalledWith(sessionId);
  });

  it('mengabaikan token rusak', async () => {
    await expect(logoutUser.execute('asal')).resolves.toBeUndefined();
    expect(revoke).not.toHaveBeenCalled();
  });
});
