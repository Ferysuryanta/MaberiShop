import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import argon2 from 'argon2';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { AppModule } from '../src/app.module.js';
import { startPostgres } from './support/postgres.js';
import { testConfig } from './support/config.js';

const input = {
  email: 'Budi@Example.com',
  password: 'kata-sandi-panjang',
  name: 'Budi',
};

describe('POST /v1/auth/register', () => {
  let postgres: Awaited<ReturnType<typeof startPostgres>>;
  let app: INestApplication<App>;

  beforeAll(async () => {
    postgres = await startPostgres();
    const module = await Test.createTestingModule({
      imports: [AppModule.register(testConfig(postgres.url))],
    }).compile();
    app = module.createNestApplication();
    await app.init();
  });
  beforeEach(() => postgres.pool.query('TRUNCATE users CASCADE'));
  afterAll(async () => {
    await app?.close();
    await postgres?.stop();
  });

  const register = (body: object) =>
    request(app.getHttpServer()).post('/v1/auth/register').send(body);

  const errorBody = (code: string) => ({
    code,
    message: expect.any(String),
    correlationId: expect.any(String),
  });

  it('membuat akun buyer dan menyimpan hash Argon2id', async () => {
    const response = await register(input).expect(201);
    expect(response.body).toEqual({
      id: expect.any(String),
      email: 'budi@example.com',
      name: 'Budi',
      role: 'buyer',
    });

    const { rows } = await postgres.pool.query('SELECT * FROM users');
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject(response.body);
    expect(rows[0].password_hash).toMatch(/^\$argon2id\$/);
    expect(await argon2.verify(rows[0].password_hash, input.password)).toBe(
      true,
    );
  });

  it('mengabaikan role dari klien', async () => {
    const response = await register({ ...input, role: 'admin' }).expect(201);
    expect(response.body.role).toBe('buyer');

    const { rows } = await postgres.pool.query('SELECT role FROM users');
    expect(rows).toEqual([{ role: 'buyer' }]);
  });

  it('menolak email duplikat walaupun beda huruf', async () => {
    await register(input).expect(201);
    const response = await register({
      ...input,
      email: 'BUDI@example.com',
    }).expect(409);
    expect(response.body).toEqual(errorBody('EMAIL_TAKEN'));
  });

  it('hanya menerima satu dari dua request bersamaan', async () => {
    const responses = await Promise.all([register(input), register(input)]);
    const statuses = responses.map((r) => r.status);
    expect(statuses.sort((a, b) => a - b)).toEqual([201, 409]);
  });

  it.each([
    ['password 11 karakter', { ...input, password: 'a'.repeat(11) }],
    ['email tidak valid', { ...input, email: 'bukan-email' }],
    ['body kosong', {}],
  ])('menolak %s', async (_label, body) => {
    const response = await register(body).expect(400);
    expect(response.body).toEqual(errorBody('VALIDATION_FAILED'));
  });

  it('menolak JSON rusak', async () => {
    const response = await request(app.getHttpServer())
      .post('/v1/auth/register')
      .set('content-type', 'application/json')
      .set('x-correlation-id', 'req-123')
      .send('{"email":')
      .expect(400);
    expect(response.body).toEqual({
      ...errorBody('VALIDATION_FAILED'),
      correlationId: 'req-123',
    });
  });
});
