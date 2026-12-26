import { fileURLToPath } from 'node:url';
import { PostgreSqlContainer } from '@testcontainers/postgresql';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';
import { Pool } from 'pg';

const migrationsFolder = fileURLToPath(
  new URL('../../drizzle', import.meta.url),
);

export async function startPostgres() {
  const container = await new PostgreSqlContainer('postgres:17-alpine')
    .withDatabase('auth_db')
    .start();
  const url = container.getConnectionUri();
  const pool = new Pool({ connectionString: url });
  await migrate(drizzle(pool), { migrationsFolder });

  return {
    url,
    pool,
    async stop() {
      await pool.end();
      await container.stop();
    },
  };
}
