import { DrizzleQueryError } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DatabaseError } from 'pg';
import type { UserRepository } from '../../application/ports.js';
import { EmailTakenError, type NewUser } from '../../domain/user.js';
import { EMAIL_UNIQUE_CONSTRAINT, users } from './schema.js';

const UNIQUE_VIOLATION = '23505';

export class DrizzleUserRepository implements UserRepository {
  constructor(private readonly db: NodePgDatabase) {}

  async insert(user: NewUser): Promise<void> {
    try {
      await this.db.insert(users).values(user);
    } catch (error) {
      if (isEmailTaken(error)) throw new EmailTakenError();
      throw error;
    }
  }
}

function isEmailTaken(error: unknown): boolean {
  return (
    error instanceof DrizzleQueryError &&
    error.cause instanceof DatabaseError &&
    error.cause.code === UNIQUE_VIOLATION &&
    error.cause.constraint === EMAIL_UNIQUE_CONSTRAINT
  );
}
