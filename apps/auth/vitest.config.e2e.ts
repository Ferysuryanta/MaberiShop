import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    // Menyalakan container PostgreSQL bisa lama, terutama saat image diunduh.
    hookTimeout: 120_000,
    testTimeout: 15_000,
  },
});
