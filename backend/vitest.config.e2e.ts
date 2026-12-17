import { defineConfig } from 'vitest/config';

const databaseUrl = process.env.TEST_DATABASE_URL?.trim();
if (!databaseUrl || databaseUrl === process.env.DATABASE_URL?.trim()) {
  throw new Error('Isi TEST_DATABASE_URL dengan URL PostgreSQL khusus pengujian.');
}

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    env: { DATABASE_URL: databaseUrl },
    root: './',
    include: ['**/*.e2e-spec.ts'],
    testTimeout: 30_000,
  },
});
