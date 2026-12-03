import { readFileSync } from 'node:fs';
import {
  buildTokens,
  CSS_OUT,
  DESIGN_MD,
  TS_OUT,
} from '../../../scripts/build-tokens.mjs';

describe('design tokens (P4-A3.3)', () => {
  const built = buildTokens(readFileSync(DESIGN_MD, 'utf8'));

  it('the committed files match DESIGN.md (run `pnpm --filter admin tokens` when this fails)', () => {
    expect(readFileSync(CSS_OUT, 'utf8')).toBe(built.css);
    expect(readFileSync(TS_OUT, 'utf8')).toBe(built.ts);
  });

  it('has the light and the dark palette, with every light colour also in dark', () => {
    expect(built.css).toContain("[data-theme='dark']");
    const names = (block: string) =>
      [...block.matchAll(/--color-([\w-]+):/g)].map((m) => m[1]);
    const [light, dark] = built.css.split("[data-theme='dark']");
    expect(names(dark!).sort()).toEqual(names(light!).sort());
  });

  it('sizes text in rem and leaves out the app-only roles', () => {
    expect(built.css).toContain(
      "--font-body-sm: 400 0.875rem/1.25rem 'Be Vietnam Pro', system-ui, sans-serif;",
    );
    expect(built.css).not.toMatch(/--font-(display|tab|timer)/);
  });

  it('turns component colour references into variables', () => {
    expect(built.css).toContain('--admin-sidebar-width: 232px;');
    expect(built.css).toContain(
      '--admin-sidebar-background-color: var(--color-bg);',
    );
  });
});
