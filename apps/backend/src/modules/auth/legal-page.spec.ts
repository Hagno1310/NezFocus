import { TERMS_VERSION } from '@nezfocus/shared';
import { legalLang, renderLegalPage } from './legal-page.js';

describe('NFR-PRIV-01 Terms / Privacy pages', () => {
  it('shows the version users agree to (TERMS_VERSION)', () => {
    for (const page of ['terms', 'privacy'] as const)
      for (const lang of ['vi', 'en'] as const)
        expect(renderLegalPage(page, lang)).toContain(TERMS_VERSION);
  });

  it('Vietnamese by default, English with ?lang=en, each linking to the other', () => {
    const vi = renderLegalPage('privacy', legalLang(undefined));
    expect(vi).toContain('<html lang="vi">');
    expect(vi).toContain('Chính sách quyền riêng tư');
    expect(vi).toContain('href="/privacy?lang=en"');
    const en = renderLegalPage('terms', legalLang('en'));
    expect(en).toContain('<html lang="en">');
    expect(en).toContain('Terms of Service');
    expect(en).toContain('href="/terms"');
  });

  it('an unknown or repeated lang falls back to Vietnamese', () => {
    expect(legalLang('fr')).toBe('vi');
    expect(legalLang(['en', 'en'])).toBe('vi');
  });

  it('DEC-18: both pages state the 18+ age limit', () => {
    expect(renderLegalPage('terms', 'vi')).toContain('18 tuổi');
    expect(renderLegalPage('privacy', 'en')).toContain('18 or older');
  });

  it('every contents entry points to a section of the page', () => {
    for (const page of ['terms', 'privacy'] as const)
      for (const lang of ['vi', 'en'] as const) {
        const html = renderLegalPage(page, lang);
        const links = [...html.matchAll(/href="#(s\d+)"/g)].map((m) => m[1]);
        expect(links.length).toBeGreaterThan(8);
        for (const id of links) expect(html).toContain(`id="${id}"`);
      }
  });
});
