import { createPublicKey } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { jwtVerify } from 'jose';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import type { AppConfig } from '../src/config.js';
import { testConfig } from './support/config.js';
import { startPostgres } from './support/postgres.js';

const account = {
  email: 'budi@example.com',
  password: 'kata-sandi-panjang',
  name: 'Budi',
};

describe('POST /v1/auth/login', () => {
  let postgres: Awaited<ReturnType<typeof startPostgres>>;
  let config: AppConfig;
  let app: INestApplication<App>;
  let userId: string;

  beforeAll(async () => {
    postgres = await startPostgres();
    config = testConfig(postgres.url);
    const module = await Test.createTestingModule({
      imports: [AppModule.register(config)],
    }).compile();
    app = module.createNestApplication();
    await app.init();

    const response = await request(app.getHttpServer())
      .post('/v1/auth/register')
      .send(account)
      .expect(201);
    userId = response.body.id;
  });
  afterAll(async () => {
    await app?.close();
    await postgres?.stop();
  });

  const login = (body: object) =>
    request(app.getHttpServer()).post('/v1/auth/login').send(body);

  it('mengembalikan access token yang valid', async () => {
    const response = await login({
      email: 'BUDI@example.com',
      password: account.password,
    }).expect(200);

    expect(response.headers['cache-control']).toBe('no-store');
    expect(response.body).toEqual({
      accessToken: expect.any(String),
      expiresIn: 900,
      refreshToken: expect.any(String),
      tokenType: 'Bearer',
    });
    const { payload } = await jwtVerify(
      response.body.accessToken,
      createPublicKey(config.jwtPrivateKey),
    );
    expect(payload).toMatchObject({ sub: userId, role: 'buyer' });
  });

  it('memberi jawaban yang sama untuk email dan password salah', async () => {
    const wrongPassword = await login({
      email: account.email,
      password: 'kata-sandi-salah',
    }).expect(401);
    const unknownEmail = await login({
      email: 'tidak-ada@example.com',
      password: account.password,
    }).expect(401);

    expect(wrongPassword.body.code).toBe('INVALID_CREDENTIALS');
    expect(unknownEmail.body.code).toBe(wrongPassword.body.code);
    expect(unknownEmail.body.message).toBe(wrongPassword.body.message);
  });

  it('menolak data tidak valid', async () => {
    const response = await login({ email: 'bukan-email' }).expect(400);
    expect(response.body.code).toBe('VALIDATION_FAILED');
  });
});
