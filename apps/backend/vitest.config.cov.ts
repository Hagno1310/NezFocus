import { defineConfig, mergeConfig } from 'vitest/config';
import e2e from './vitest.config.e2e.js';

// NFR-MAINT-02 (CR-30): the backend is measured on unit + e2e in one run, since services and
// repositories are tested against a real Postgres rather than a mocked Drizzle.
export default mergeConfig(
  e2e,
  defineConfig({
    test: {
      include: ['src/**/*.spec.ts', 'test/**/*.e2e-spec.ts'],
      coverage: {
        enabled: true,
        provider: 'v8',
        reporter: ['text-summary', 'html'],
        include: ['src/**/*.ts'],
        exclude: ['src/**/*.spec.ts'],
        thresholds: {
          lines: 60,
          'src/modules/permissions/**': { lines: 80 },
          'src/modules/study/**': { lines: 80 },
        },
      },
    },
  }),
);
