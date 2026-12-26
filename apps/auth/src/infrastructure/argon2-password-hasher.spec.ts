import argon2 from 'argon2';
import { describe, expect, it } from 'vitest';
import { Argon2PasswordHasher } from './argon2-password-hasher.js';

describe('Argon2PasswordHasher', () => {
  const hasher = new Argon2PasswordHasher();
  const password = 'kata-sandi-panjang';

  it('menghasilkan hash Argon2id yang dapat diverifikasi', async () => {
    const hash = await hasher.hash(password);
    expect(hash).toMatch(/^\$argon2id\$v=19\$m=19456,t=2,p=1\$/);
    expect(await argon2.verify(hash, password)).toBe(true);
    expect(await argon2.verify(hash, 'kata-sandi-lainnya')).toBe(false);
  });

  it('menghasilkan hash berbeda untuk password yang sama', async () => {
    expect(await hasher.hash(password)).not.toBe(await hasher.hash(password));
  });

  it('memverifikasi password', async () => {
    const hash = await hasher.hash(password);
    expect(await hasher.verify(hash, password)).toBe(true);
    expect(await hasher.verify(hash, 'kata-sandi-lainnya')).toBe(false);
  });

  it('selalu gagal jika hash tidak ada', async () => {
    expect(await hasher.verify(undefined, password)).toBe(false);
  });
});
