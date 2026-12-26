import { describe, expect, it } from 'vitest';
import { ValidationError } from './register.schema.js';
import { parseLoginRequest } from './login.schema.js';

const valid = { email: 'budi@example.com', password: 'kata-sandi-panjang' };

describe('parseLoginRequest', () => {
  it('membuang field yang tidak dikenal', () => {
    const body = { ...valid, deviceName: 'Laptop Budi' };
    expect(parseLoginRequest({ ...body, role: 'admin' })).toEqual(body);
  });

  it('memberi nama perangkat bawaan', () => {
    expect(parseLoginRequest(valid).deviceName).toBe('Perangkat tidak dikenal');
  });

  it.each([
    undefined,
    {},
    { ...valid, email: 'bukan-email' },
    { ...valid, password: '' },
    { ...valid, password: 'a'.repeat(513) },
    { ...valid, password: 123 },
    { ...valid, deviceName: '  ' },
    { ...valid, deviceName: 'a'.repeat(101) },
  ])('menolak body %#', (body) => {
    expect(() => parseLoginRequest(body)).toThrow(ValidationError);
  });
});
