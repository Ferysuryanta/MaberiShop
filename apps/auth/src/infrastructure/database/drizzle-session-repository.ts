import { and, eq, gt, isNull, sql } from 'drizzle-orm';
import type { NodePgDatabase } from 'drizzle-orm/node-postgres';
import type { RotateSession, SessionStore } from '../../application/ports.js';
import type { NewSession } from '../../domain/session.js';
import type { User } from '../../domain/user.js';
import { sessions, users } from './schema.js';

export class DrizzleSessionRepository implements SessionStore {
  constructor(private readonly db: NodePgDatabase) {}

  async create(session: NewSession): Promise<void> {
    await this.db.insert(sessions).values(session);
  }

  async rotate(input: RotateSession): Promise<User | undefined> {
    // Pemeriksaan dan penggantian ada di satu perintah, sehingga dari dua
    // request bersamaan dengan token yang sama hanya satu yang berhasil.
    const [session] = await this.db
      .update(sessions)
      .set({
        refreshTokenHash: input.newHash,
        expiresAt: input.expiresAt,
        updatedAt: sql`now()`,
      })
      .where(
        and(
          eq(sessions.id, input.sessionId),
          eq(sessions.refreshTokenHash, input.currentHash),
          isNull(sessions.revokedAt),
          gt(sessions.expiresAt, sql`now()`),
        ),
      )
      .returning({ userId: sessions.userId });
    if (!session) return undefined;

    const [user] = await this.db
      .select({
        id: users.id,
        email: users.email,
        name: users.name,
        role: users.role,
      })
      .from(users)
      .where(eq(users.id, session.userId));
    return user;
  }

  async revoke(sessionId: string): Promise<void> {
    await this.db
      .update(sessions)
      .set({ revokedAt: sql`now()`, updatedAt: sql`now()` })
      .where(and(eq(sessions.id, sessionId), isNull(sessions.revokedAt)));
  }
}
