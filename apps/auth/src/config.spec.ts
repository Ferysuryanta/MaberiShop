import { describe, expect, it } from 'vitest';
import { loadConfig } from './config.js';

const databaseUrl = 'postgres://maberi:rahasia@127.0.0.1:5436/auth_db';

describe('loadConfig', () => {
  it('membaca konfigurasi yang valid', () => {
    expect(
      loadConfig({ AUTH_DATABASE_URL: databaseUrl, PORT: '4000' }),
    ).toEqual({ databaseUrl, port: 4000 });
  });

  it('memakai port 3002 secara default', () => {
    expect(loadConfig({ AUTH_DATABASE_URL: databaseUrl }).port).toBe(3002);
  });

  it.each([undefined, '', 'bukan-url', 'mysql://localhost/auth_db'])(
    'menolak AUTH_DATABASE_URL %j',
    (value) => {
      expect(() => loadConfig({ AUTH_DATABASE_URL: value })).toThrow(
        /AUTH_DATABASE_URL/,
      );
    },
  );

  it.each(['abc', '0', '70000', '30.5'])('menolak PORT %j', (PORT) => {
    expect(() => loadConfig({ AUTH_DATABASE_URL: databaseUrl, PORT })).toThrow(
      /PORT/,
    );
  });

  it('tidak membocorkan nilai rahasia di pesan error', () => {
    let message = '';
    try {
      loadConfig({ AUTH_DATABASE_URL: 'mysql://maberi:rahasia@localhost/db' });
    } catch (error) {
      message = String(error);
    }
    expect(message).toContain('AUTH_DATABASE_URL');
    expect(message).not.toContain('rahasia');
  });
});
