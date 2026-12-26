import { describe, expect, it } from 'vitest';
import { ValidationError } from './register.schema.js';
import { parseLoginRequest } from './login.schema.js';

const valid = { email: 'budi@example.com', password: 'kata-sandi-panjang' };

describe('parseLoginRequest', () => {
  it('hanya mengambil email dan password', () => {
    expect(parseLoginRequest({ ...valid, role: 'admin' })).toEqual(valid);
  });

  it.each([
    undefined,
    {},
    { ...valid, email: 'bukan-email' },
    { ...valid, password: '' },
    { ...valid, password: 'a'.repeat(513) },
    { ...valid, password: 123 },
  ])('menolak body %#', (body) => {
    expect(() => parseLoginRequest(body)).toThrow(ValidationError);
  });
});
