import { sql } from 'drizzle-orm';
import {
  check,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
} from 'drizzle-orm/pg-core';
import type { Role } from '../../domain/user.js';

export const EMAIL_UNIQUE_CONSTRAINT = 'users_email_unique';

export const users = pgTable(
  'users',
  {
    id: uuid('id').primaryKey(),
    email: text('email').notNull(),
    name: text('name').notNull(),
    passwordHash: text('password_hash').notNull(),
    role: text('role').$type<Role>().notNull(),
    createdAt: timestamp('created_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp('updated_at', { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    unique(EMAIL_UNIQUE_CONSTRAINT).on(table.email),
    check(
      'users_email_lowercase_check',
      sql`${table.email} = lower(${table.email})`,
    ),
    check('users_role_check', sql`${table.role} IN ('buyer', 'admin')`),
  ],
);
