import { describe, expect, it } from 'vitest';
import {
  assertValidPassword,
  createBuyer,
  InvalidPasswordError,
} from './user.js';

describe('createBuyer', () => {
  const input = {
    id: 'id-1',
    email: ' Budi@Example.COM ',
    name: ' Budi ',
    passwordHash: 'hash',
  };

  it('menormalisasi email ke huruf kecil dan merapikan nama', () => {
    expect(createBuyer(input)).toMatchObject({
      email: 'budi@example.com',
      name: 'Budi',
    });
  });

  it('selalu memberi role buyer', () => {
    const withRole = { ...input, role: 'admin' };
    expect(createBuyer(withRole).role).toBe('buyer');
  });
});

describe('assertValidPassword', () => {
  it.each([11, 129])('menolak password %i karakter', (length) => {
    expect(() => assertValidPassword('a'.repeat(length))).toThrow(
      InvalidPasswordError,
    );
  });

  it.each([12, 128])('menerima password %i karakter', (length) => {
    expect(() => assertValidPassword('a'.repeat(length))).not.toThrow();
  });

  it('menghitung emoji sebagai satu karakter', () => {
    expect(() => assertValidPassword('🔑'.repeat(6))).toThrow(
      InvalidPasswordError,
    );
  });
});
