import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  EmailTakenError,
  InvalidPasswordError,
  type NewUser,
} from '../domain/user.js';
import { RegisterUser } from './register-user.js';

const input = {
  email: 'Budi@Example.com',
  password: 'kata-sandi-panjang',
  name: 'Budi',
};

describe('RegisterUser', () => {
  const insert = vi.fn<(user: NewUser) => Promise<void>>();
  const hash = vi.fn<(password: string) => Promise<string>>();
  const registerUser = new RegisterUser({ insert }, { hash });

  beforeEach(() => {
    insert.mockReset().mockResolvedValue();
    hash.mockReset().mockResolvedValue('hash-aman');
  });

  it('menyimpan hash, bukan password asli', async () => {
    await registerUser.execute(input);

    expect(hash).toHaveBeenCalledWith(input.password);
    const saved = insert.mock.calls[0][0];
    expect(saved).toMatchObject({
      email: 'budi@example.com',
      role: 'buyer',
      passwordHash: 'hash-aman',
    });
    expect(JSON.stringify(saved)).not.toContain(input.password);
  });

  it('mengembalikan user tanpa hash password', async () => {
    const user = await registerUser.execute(input);

    expect(user).toEqual({
      id: insert.mock.calls[0][0].id,
      email: 'budi@example.com',
      name: 'Budi',
      role: 'buyer',
    });
  });

  it('menolak password pendek sebelum melakukan hash', async () => {
    await expect(
      registerUser.execute({ ...input, password: 'a'.repeat(11) }),
    ).rejects.toThrow(InvalidPasswordError);
    expect(hash).not.toHaveBeenCalled();
    expect(insert).not.toHaveBeenCalled();
  });

  it('meneruskan EmailTakenError dari repository', async () => {
    insert.mockRejectedValue(new EmailTakenError());
    await expect(registerUser.execute(input)).rejects.toThrow(EmailTakenError);
  });
});
