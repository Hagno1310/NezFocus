import { defineConfig } from 'vitest/config';

// Pure-TS layers only (domain, data mappers); RN screens are checked on device.
export default defineConfig({
  test: {
    include: ['src/**/*.spec.ts'],
    // `pnpm test:cov`: NFR-MAINT-02, app logic (stores and use cases live in domain/) ≥ 50%, Study ≥ 80%.
    coverage: {
      provider: 'v8',
      reporter: ['text-summary', 'html'],
      include: ['src/domain/**/*.ts'],
      exclude: ['src/**/*.spec.ts', 'src/**/*.fixture.ts'],
      thresholds: { lines: 50, 'src/domain/study/**': { lines: 80 } },
    },
  },
});
