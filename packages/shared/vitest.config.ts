import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    globals: true,
    // NFR-MAINT-02: the Permission module's other half is apps/backend/src/modules/permissions.
    coverage: {
      provider: 'v8',
      reporter: ['text-summary', 'html'],
      include: ['src/**/*.ts'],
      exclude: ['src/**/*.spec.ts'],
      thresholds: { 'src/permissions/**': { lines: 80 } },
    },
  },
});
