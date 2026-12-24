import { TERMS_VERSION } from '@nezfocus/shared';
import {
  LEGAL_BODY,
  LEGAL_TITLE,
  type LegalLang,
  type LegalPage,
} from './legal-text.js';

const VERSION_LABEL: Record<LegalLang, string> = {
  vi: 'Phiên bản',
  en: 'Version',
};
const OTHER_LANG: Record<LegalLang, string> = {
  vi: 'English',
  en: 'Tiếng Việt',
};

export const legalLang = (raw: unknown): LegalLang =>
  raw === 'en' ? 'en' : 'vi';

// NFR-PRIV-01: the page carries TERMS_VERSION, the same string the app sends and the backend
// stores when the user agrees (users.terms_version), so the two always match.
export function renderLegalPage(page: LegalPage, lang: LegalLang) {
  const title = LEGAL_TITLE[page][lang];
  const other = lang === 'vi' ? `/${page}?lang=en` : `/${page}`;
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · NezFocus</title>
<style>
body{margin:0;font-family:system-ui,sans-serif;background:#11162A;color:#EEF1FA;line-height:1.6}
main{max-width:680px;margin:0 auto;padding:24px 20px 48px}
h1{font-size:26px;margin:8px 0 4px}
h2{font-size:18px;margin:28px 0 8px}
p,li{color:#D5DAEA}
ul{padding-left:20px}
.small{color:#A9B2CC;font-size:14px;margin:0}
a{color:#7FA4F4}
nav{display:flex;justify-content:space-between;align-items:center}
</style>
</head>
<body>
<main>
<nav><span class="small">NezFocus</span><a class="small" href="${other}">${OTHER_LANG[lang]}</a></nav>
<h1>${title}</h1>
<p class="small">${VERSION_LABEL[lang]} ${TERMS_VERSION}</p>
${LEGAL_BODY[page][lang]}
</main>
</body>
</html>
`;
}
