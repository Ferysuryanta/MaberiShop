import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { testConfig } from './support/config.js';
import { startPostgres } from './support/postgres.js';

const account = {
  email: 'budi@example.com',
  password: 'kata-sandi-panjang',
  name: 'Budi',
};

describe('refresh dan logout', () => {
  let postgres: Awaited<ReturnType<typeof startPostgres>>;
  let app: INestApplication<App>;

  const post = (path: string, body: object) =>
    request(app.getHttpServer()).post(`/v1/auth/${path}`).send(body);
  const refresh = (refreshToken: string) => post('refresh', { refreshToken });
  const login = async (deviceName = 'Laptop'): Promise<string> => {
    const response = await post('login', { ...account, deviceName });
    return response.body.refreshToken;
  };

  beforeAll(async () => {
    postgres = await startPostgres();
    const module = await Test.createTestingModule({
      imports: [AppModule.register(testConfig(postgres.url))],
    }).compile();
    app = module.createNestApplication();
    await app.init();
    await post('register', account).expect(201);
  });
  beforeEach(() => postgres.pool.query('TRUNCATE sessions'));
  afterAll(async () => {
    await app?.close();
    await postgres?.stop();
  });

  it('memberi token baru dan menyimpan hash saja', async () => {
    const first = await login();
    const response = await refresh(first).expect(200);

    expect(response.headers['cache-control']).toBe('no-store');
    expect(response.body).toEqual({
      accessToken: expect.any(String),
      expiresIn: 900,
      refreshToken: expect.any(String),
      tokenType: 'Bearer',
    });
    expect(response.body.refreshToken).not.toBe(first);

    const { rows } = await postgres.pool.query('SELECT * FROM sessions');
    expect(rows).toHaveLength(1);
    expect(rows[0].device_name).toBe('Laptop');
    const secret = response.body.refreshToken.split('.')[1];
    expect(JSON.stringify(rows)).not.toContain(secret);
  });

  it('mematikan session jika token lama dipakai lagi', async () => {
    const first = await login();
    const second = (await refresh(first).expect(200)).body.refreshToken;

    const reused = await refresh(first).expect(401);
    expect(reused.body.code).toBe('INVALID_REFRESH_TOKEN');
    await refresh(second).expect(401);
  });

  it('hanya menerima satu dari dua request bersamaan', async () => {
    const token = await login();
    const responses = await Promise.all([refresh(token), refresh(token)]);
    const statuses = responses.map((r) => r.status);
    expect(statuses.sort((a, b) => a - b)).toEqual([200, 401]);
  });

  it('menolak session kedaluwarsa', async () => {
    const token = await login();
    await postgres.pool.query(
      `UPDATE sessions SET expires_at = now() - interval '1 second'`,
    );
    await refresh(token).expect(401);
  });

  it('logout hanya mencabut perangkat ini', async () => {
    const laptop = await login('Laptop');
    const phone = await login('HP');

    await post('logout', { refreshToken: laptop }).expect(204);
    await post('logout', { refreshToken: laptop }).expect(204);
    await refresh(laptop).expect(401);
    await refresh(phone).expect(200);
  });

  it('menolak body tanpa refresh token', async () => {
    const response = await post('refresh', {}).expect(400);
    expect(response.body.code).toBe('VALIDATION_FAILED');
  });
});
