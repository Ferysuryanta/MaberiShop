import { generateKeyPairSync } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import { loadConfig } from './config.js';

const encodeKey = (type: 'ed25519' | 'x25519') => {
  const { privateKey } =
    type === 'ed25519'
      ? generateKeyPairSync('ed25519')
      : generateKeyPairSync('x25519');
  return privateKey.export({ format: 'der', type: 'pkcs8' }).toString('base64');
};

const databaseUrl = 'postgres://maberi:rahasia@127.0.0.1:5436/auth_db';
const valid = {
  AUTH_DATABASE_URL: databaseUrl,
  AUTH_JWT_PRIVATE_KEY: encodeKey('ed25519'),
};

describe('loadConfig', () => {
  it('membaca konfigurasi yang valid', () => {
    const config = loadConfig({ ...valid, PORT: '4000' });
    expect(config).toMatchObject({ databaseUrl, port: 4000 });
    expect(config.jwtPrivateKey.asymmetricKeyType).toBe('ed25519');
  });

  it('memakai port 3002 secara default', () => {
    expect(loadConfig(valid).port).toBe(3002);
  });

  it.each([undefined, '', 'bukan-url', 'mysql://localhost/auth_db'])(
    'menolak AUTH_DATABASE_URL %j',
    (value) => {
      expect(() => loadConfig({ ...valid, AUTH_DATABASE_URL: value })).toThrow(
        /AUTH_DATABASE_URL/,
      );
    },
  );

  it.each([undefined, '', 'bukan-kunci', encodeKey('x25519')])(
    'menolak AUTH_JWT_PRIVATE_KEY yang salah',
    (value) => {
      expect(() =>
        loadConfig({ ...valid, AUTH_JWT_PRIVATE_KEY: value }),
      ).toThrow(/AUTH_JWT_PRIVATE_KEY/);
    },
  );

  it.each(['abc', '0', '70000', '30.5'])('menolak PORT %j', (PORT) => {
    expect(() => loadConfig({ ...valid, PORT })).toThrow(/PORT/);
  });

  it('tidak membocorkan nilai rahasia di pesan error', () => {
    let message = '';
    try {
      loadConfig({
        AUTH_DATABASE_URL: 'mysql://maberi:rahasia@localhost/db',
        AUTH_JWT_PRIVATE_KEY: 'kunci-rahasia',
      });
    } catch (error) {
      message = String(error);
    }
    expect(message).toContain('AUTH_DATABASE_URL');
    expect(message).toContain('AUTH_JWT_PRIVATE_KEY');
    expect(message).not.toContain('rahasia');
  });
});
