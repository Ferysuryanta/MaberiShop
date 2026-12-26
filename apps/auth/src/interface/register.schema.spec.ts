import { describe, expect, it } from 'vitest';
import { parseRegisterRequest, ValidationError } from './register.schema.js';

const valid = {
  email: 'budi@example.com',
  password: 'kata-sandi-panjang',
  name: 'Budi',
};

describe('parseRegisterRequest', () => {
  it('membuang field yang tidak dikenal, termasuk role', () => {
    expect(parseRegisterRequest({ ...valid, role: 'admin' })).toEqual(valid);
  });

  it('membuang spasi di tepi email dan name, tetapi tidak di password', () => {
    expect(
      parseRegisterRequest({
        email: ' budi@example.com ',
        password: ' kata-sandi-panjang ',
        name: ' Budi ',
      }),
    ).toEqual({ ...valid, password: ' kata-sandi-panjang ' });
  });

  it.each([
    ['email', undefined],
    ['email', 'bukan-email'],
    ['email', `${'a'.repeat(250)}@example.com`],
    ['password', undefined],
    ['password', 123456789012],
    ['name', undefined],
    ['name', '   '],
    ['name', 'a'.repeat(101)],
    ['name', 'Bu\u0000di'],
  ])('menolak %s bernilai %j', (field, value) => {
    const parse = () => parseRegisterRequest({ ...valid, [field]: value });
    expect(parse).toThrow(ValidationError);
    expect(parse).toThrow(field);
  });

  it.each([undefined, null, [], 'teks'])('menolak body %j', (body) => {
    expect(() => parseRegisterRequest(body)).toThrow(ValidationError);
  });
});
