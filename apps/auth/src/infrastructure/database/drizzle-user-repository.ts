import { DrizzleQueryError, eq } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import { DatabaseError } from 'pg';
import type { UserFinder, UserRepository } from '../../application/ports.js';
import { EmailTakenError, type NewUser } from '../../domain/user.js';
import { EMAIL_UNIQUE_CONSTRAINT, users } from './schema.js';

const UNIQUE_VIOLATION = '23505';

export class DrizzleUserRepository implements UserRepository, UserFinder {
  constructor(private readonly db: NodePgDatabase) {}

  async insert(user: NewUser): Promise<void> {
    try {
      await this.db.insert(users).values(user);
    } catch (error) {
      if (isEmailTaken(error)) throw new EmailTakenError();
      throw error;
    }
  }

  async findByEmail(email: string): Promise<NewUser | undefined> {
    const [user] = await this.db
      .select({
        id: users.id,
        email: users.email,
        name: users.name,
        role: users.role,
        passwordHash: users.passwordHash,
      })
      .from(users)
      .where(eq(users.email, email));
    return user;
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
