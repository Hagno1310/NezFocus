import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    // `pnpm test:cov`: NFR-MAINT-02, the Permission module ≥ 80% (its backend half: apps/backend).
    coverage: {
      provider: 'v8',
      reporter: ['text-summary', 'html'],
      include: ['src/**/*.ts'],
      exclude: ['src/**/*.spec.ts'],
      thresholds: { 'src/permissions/**': { lines: 80 } },
    },
  },
});
