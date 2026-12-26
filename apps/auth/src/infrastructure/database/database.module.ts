import {
  type DynamicModule,
  Logger,
  Module,
  type OnApplicationShutdown,
} from '@nestjs/common';
import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import { DrizzleUserRepository } from './drizzle-user-repository.js';
import { DrizzleSessionRepository } from './drizzle-session-repository.js';

@Module({})
export class DatabaseModule implements OnApplicationShutdown {
  constructor(private readonly pool: Pool) {}

  static register(databaseUrl: string): DynamicModule {
    return {
      module: DatabaseModule,
      providers: [
        { provide: Pool, useFactory: () => createPool(databaseUrl) },
        {
          provide: DrizzleUserRepository,
          useFactory: (pool: Pool) => new DrizzleUserRepository(drizzle(pool)),
          inject: [Pool],
        },
        {
          provide: DrizzleSessionRepository,
          useFactory: (pool: Pool) =>
            new DrizzleSessionRepository(drizzle(pool)),
          inject: [Pool],
        },
      ],
      exports: [DrizzleUserRepository, DrizzleSessionRepository],
    };
  }

  async onApplicationShutdown(): Promise<void> {
    await this.pool.end();
  }
}

function createPool(connectionString: string): Pool {
  const logger = new Logger('Database');
  const pool = new Pool({ connectionString, connectionTimeoutMillis: 5_000 });
  // Tanpa listener, koneksi idle yang terputus akan mematikan proses.
  pool.on('error', (error) => {
    logger.error(`Koneksi idle terputus: ${error.message}`);
  });
  return pool;
}
