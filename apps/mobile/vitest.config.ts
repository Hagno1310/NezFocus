import { defineConfig } from 'vitest/config';

// Pure-TS layers only (domain, data mappers); RN screens are checked on device.
export default defineConfig({
  test: {
    include: ['src/**/*.spec.ts'],
    // NFR-MAINT-02 "logic app (store/use case)": use cases and most stores live in domain/.
    coverage: {
      provider: 'v8',
      reporter: ['text-summary', 'html'],
      include: ['src/domain/**/*.ts', 'src/features/**/*Store.ts'],
      exclude: ['src/**/*.spec.ts', 'src/**/*.fixture.ts'],
      thresholds: { lines: 50, 'src/domain/study/**': { lines: 80 } },
    },
  },
});
