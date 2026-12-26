import { beforeEach, describe, expect, it, vi } from 'vitest';
import { parseRefreshToken } from '../domain/session.js';
import { InvalidCredentialsError, type NewUser } from '../domain/user.js';
import type {
  PasswordVerifier,
  SessionStore,
  TokenIssuer,
  UserFinder,
} from './ports.js';
import { LoginUser } from './login-user.js';

const user: NewUser = {
  id: 'id-1',
  email: 'budi@example.com',
  name: 'Budi',
  role: 'buyer',
  passwordHash: 'hash-aman',
};
const token = { accessToken: 'token', expiresIn: 900 };

describe('LoginUser', () => {
  const findByEmail = vi.fn<UserFinder['findByEmail']>();
  const verify = vi.fn<PasswordVerifier['verify']>();
  const issue = vi.fn<TokenIssuer['issue']>();
  const create = vi.fn<SessionStore['create']>();
  const loginUser = new LoginUser(
    { findByEmail },
    { verify },
    { issue },
    { create },
  );

  beforeEach(() => {
    findByEmail.mockReset().mockResolvedValue(user);
    verify.mockReset().mockResolvedValue(true);
    issue.mockReset().mockResolvedValue(token);
    create.mockReset().mockResolvedValue();
  });

  it('mengembalikan token jika email dan password benar', async () => {
    const result = await loginUser.execute({
      email: ' Budi@Example.com ',
      password: 'kata-sandi-panjang',
      deviceName: 'Laptop',
    });

    expect(result).toEqual({ ...token, refreshToken: expect.any(String) });
    expect(findByEmail).toHaveBeenCalledWith('budi@example.com');
    expect(verify).toHaveBeenCalledWith('hash-aman', 'kata-sandi-panjang');
  });

  it('menyimpan session dengan hash dari refresh token', async () => {
    const { refreshToken } = await loginUser.execute({
      email: user.email,
      password: 'kata-sandi-panjang',
      deviceName: 'Laptop',
    });

    const { sessionId, hash } = parseRefreshToken(refreshToken);
    expect(create).toHaveBeenCalledWith({
      id: sessionId,
      userId: 'id-1',
      deviceName: 'Laptop',
      refreshTokenHash: hash,
      expiresAt: expect.any(Date),
    });
  });

  it('menolak password salah tanpa membuat token', async () => {
    verify.mockResolvedValue(false);

    await expect(
      loginUser.execute({
        email: user.email,
        password: 'salah',
        deviceName: 'Laptop',
      }),
    ).rejects.toThrow(InvalidCredentialsError);
    expect(issue).not.toHaveBeenCalled();
    expect(create).not.toHaveBeenCalled();
  });

  it('tetap memverifikasi password jika email tidak terdaftar', async () => {
    findByEmail.mockResolvedValue(undefined);
    verify.mockResolvedValue(false);

    await expect(
      loginUser.execute({
        email: 'x@example.com',
        password: 'apa-saja',
        deviceName: 'Laptop',
      }),
    ).rejects.toThrow(InvalidCredentialsError);
    expect(verify).toHaveBeenCalledWith(undefined, 'apa-saja');
    expect(issue).not.toHaveBeenCalled();
    expect(create).not.toHaveBeenCalled();
  });
});
