import { beforeEach, describe, expect, it, vi } from 'vitest';
import { InvalidCredentialsError, type NewUser } from '../domain/user.js';
import type { PasswordVerifier, TokenIssuer, UserFinder } from './ports.js';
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
  const loginUser = new LoginUser({ findByEmail }, { verify }, { issue });

  beforeEach(() => {
    findByEmail.mockReset().mockResolvedValue(user);
    verify.mockReset().mockResolvedValue(true);
    issue.mockReset().mockResolvedValue(token);
  });

  it('mengembalikan token jika email dan password benar', async () => {
    const result = await loginUser.execute({
      email: ' Budi@Example.com ',
      password: 'kata-sandi-panjang',
    });

    expect(result).toEqual(token);
    expect(findByEmail).toHaveBeenCalledWith('budi@example.com');
    expect(verify).toHaveBeenCalledWith('hash-aman', 'kata-sandi-panjang');
  });

  it('menolak password salah tanpa membuat token', async () => {
    verify.mockResolvedValue(false);

    await expect(
      loginUser.execute({ email: user.email, password: 'salah' }),
    ).rejects.toThrow(InvalidCredentialsError);
    expect(issue).not.toHaveBeenCalled();
  });

  it('tetap memverifikasi password jika email tidak terdaftar', async () => {
    findByEmail.mockResolvedValue(undefined);
    verify.mockResolvedValue(false);

    await expect(
      loginUser.execute({ email: 'x@example.com', password: 'apa-saja' }),
    ).rejects.toThrow(InvalidCredentialsError);
    expect(verify).toHaveBeenCalledWith(undefined, 'apa-saja');
    expect(issue).not.toHaveBeenCalled();
  });
});
