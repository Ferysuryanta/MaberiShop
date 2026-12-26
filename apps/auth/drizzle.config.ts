import { defineConfig } from 'drizzle-kit';

export default defineConfig({
  dialect: 'postgresql',
  schema: './src/infrastructure/database/schema.ts',
  out: './drizzle',
  // Hanya dipakai db:migrate; db:generate tidak membutuhkan database.
  dbCredentials: { url: process.env.AUTH_DATABASE_URL ?? '' },
});
