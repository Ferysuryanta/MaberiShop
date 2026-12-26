import { randomUUID } from 'node:crypto';
import { drizzle } from 'drizzle-orm/node-postgres';
import {
  EmailTakenError,
  type NewUser,
  type Role,
} from '../src/domain/user.js';
import { DrizzleUserRepository } from '../src/infrastructure/database/drizzle-user-repository.js';
import { startPostgres } from './support/postgres.js';

function newUser(overrides: Partial<NewUser> = {}): NewUser {
  return {
    id: randomUUID(),
    email: 'budi@example.com',
    name: 'Budi',
    role: 'buyer',
    passwordHash: 'hash',
    ...overrides,
  };
}

describe('DrizzleUserRepository', () => {
  let postgres: Awaited<ReturnType<typeof startPostgres>>;
  let users: DrizzleUserRepository;

  beforeAll(async () => {
    postgres = await startPostgres();
    users = new DrizzleUserRepository(drizzle(postgres.pool));
  });
  beforeEach(() => postgres.pool.query('TRUNCATE users CASCADE'));
  afterAll(() => postgres?.stop());

  it('menyimpan user beserta waktu pembuatan dan pembaruan', async () => {
    const user = newUser();
    await users.insert(user);

    const { rows } = await postgres.pool.query('SELECT * FROM users');
    expect(rows).toEqual([
      {
        id: user.id,
        email: user.email,
        name: user.name,
        role: 'buyer',
        password_hash: 'hash',
        created_at: expect.any(Date),
        updated_at: expect.any(Date),
      },
    ]);
  });

  it('melempar EmailTakenError untuk email duplikat', async () => {
    await users.insert(newUser());
    await expect(users.insert(newUser())).rejects.toThrow(EmailTakenError);
  });

  it('menerima role admin', async () => {
    await expect(
      users.insert(newUser({ role: 'admin' })),
    ).resolves.toBeUndefined();
  });

  it('menolak role lain di database', async () => {
    const user = newUser({ role: 'seller' as Role });
    await expect(users.insert(user)).rejects.toMatchObject({
      cause: { code: '23514', constraint: 'users_role_check' },
    });
  });

  it('menolak email berhuruf besar di database', async () => {
    const user = newUser({ email: 'Budi@example.com' });
    await expect(users.insert(user)).rejects.toMatchObject({
      cause: { code: '23514', constraint: 'users_email_lowercase_check' },
    });
  });

  it('tidak menyamarkan duplikat id sebagai email duplikat', async () => {
    const user = newUser();
    await users.insert(user);
    await expect(
      users.insert({ ...user, email: 'lain@example.com' }),
    ).rejects.toMatchObject({
      cause: { code: '23505', constraint: 'users_pkey' },
    });
  });
});
