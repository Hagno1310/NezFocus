import { TERMS_VERSION } from '@nezfocus/shared';
import {
  CONTACT_EMAIL,
  LEGAL_BODY,
  LEGAL_SUMMARY,
  LEGAL_TITLE,
  type LegalLang,
  type LegalPage,
} from './legal-text.js';

const UI = {
  vi: {
    other: 'English',
    updated: 'Cập nhật',
    version: 'phiên bản',
    summary: 'Tóm tắt',
    summaryNote: 'Phần này để đọc nhanh. Nội dung đầy đủ ở bên dưới.',
    toc: 'Mục lục',
    contact: 'Cần hỏi thêm?',
    contactText: 'Viết cho nhóm phát triển NezFocus:',
    project: 'Đồ án môn học, không phải dịch vụ thương mại',
  },
  en: {
    other: 'Tiếng Việt',
    updated: 'Updated',
    version: 'version',
    summary: 'In short',
    summaryNote: 'For a quick read. The full text is below.',
    toc: 'Contents',
    contact: 'Questions?',
    contactText: 'Write to the NezFocus team:',
    project: 'A university course project, not a commercial service',
  },
} satisfies Record<LegalLang, Record<string, string>>;

export const legalLang = (raw: unknown): LegalLang =>
  raw === 'en' ? 'en' : 'vi';

const url = (page: LegalPage, lang: LegalLang) =>
  lang === 'en' ? `/${page}?lang=en` : `/${page}`;

// NFR-PRIV-01: the page carries TERMS_VERSION, the same string the app sends and the backend
// stores when the user agrees (users.terms_version), so the two always match.
export function renderLegalPage(page: LegalPage, lang: LegalLang) {
  const t = UI[lang];
  const title = LEGAL_TITLE[page][lang];
  const date = new Intl.DateTimeFormat(lang === 'vi' ? 'vi-VN' : 'en-GB', {
    dateStyle: 'long',
    timeZone: 'UTC',
  }).format(new Date(TERMS_VERSION));

  const toc: string[] = [];
  const body = LEGAL_BODY[page][lang]
    .replace(/<h2>(\d+)\. (.*?)<\/h2>/g, (_, n: string, name: string) => {
      toc.push(`<li><a href="#s${n}">${name}</a></li>`);
      return `<h2 id="s${n}">${n}. ${name}</h2>`;
    })
    // "<strong>Label:</strong> text" items read as a two-column table.
    .replace(
      /<li><strong>(.*?):<\/strong>\s*(.*?)<\/li>/g,
      '<li class="row"><strong>$1</strong><span>$2</span></li>',
    );
  const tab = (p: LegalPage) =>
    `<a href="${url(p, lang)}"${p === page ? ' aria-current="page"' : ''}>${LEGAL_TITLE[p][lang]}</a>`;

  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · NezFocus</title>
<style>
:root{color-scheme:dark}
*{box-sizing:border-box}
html{scroll-behavior:smooth;scroll-padding-top:24px}
body{margin:0;font:16px/1.65 system-ui,sans-serif;background:#11162A;color:#D5DAEA;overflow-wrap:break-word}
a{color:#8FB0F7}
a:focus-visible,summary:focus-visible{outline:3px solid #6EA6FB;outline-offset:3px;border-radius:6px}
.wrap{max-width:1040px;margin:0 auto;padding:0 20px}
header{border-bottom:1px solid #2B3257}
header .wrap{display:flex;flex-wrap:wrap;align-items:center;gap:4px 28px;padding-block:14px 0}
.brand{display:flex;align-items:center;gap:10px;font-weight:700;font-size:18px;color:#EEF1FA;margin-right:auto}
.brand svg{color:#6EA6FB}
.lang{font-size:15px;padding:8px 0}
nav.tabs{flex-basis:100%;display:flex;gap:28px}
nav.tabs a{padding:12px 0;font-size:15px;color:#A9B2CC;text-decoration:none;border-bottom:2px solid transparent}
nav.tabs a[aria-current]{color:#EEF1FA;font-weight:600;border-color:#6EA6FB}
h1{font-size:clamp(28px,5vw,40px);line-height:1.2;letter-spacing:-.02em;color:#EEF1FA;margin:40px 0 8px;text-wrap:balance}
.date{margin:0;color:#A9B2CC;font-size:15px}
.cols{display:grid;gap:32px;padding-block:32px 56px}
.toc summary{cursor:pointer;font-weight:600;color:#EEF1FA}
.toc ol{margin:8px 0 0;padding-left:26px;font-size:15px}
.toc li{padding:5px 0 5px 4px;color:#A9B2CC}
.toc a{color:#C6CEE6;text-decoration:none}
.toc a:hover{color:#fff;text-decoration:underline}
main{min-width:0;max-width:700px}
.sum{background:#1B2340;border-radius:16px;padding:20px 22px;margin-bottom:28px}
.sum h2{margin:0 0 8px;font-size:18px}
.sum ul{margin:0;padding-left:20px}
.sum p{margin:12px 0 0;font-size:14px;color:#A9B2CC}
h2{font-size:20px;line-height:1.35;color:#EEF1FA;margin:40px 0 10px}
main>p{margin:0 0 12px}
main>ul{margin:0 0 12px;padding-left:20px}
main>ul>li{margin:6px 0}
main>ul:has(>.row){padding:0;list-style:none;border-top:1px solid #2B3257}
.row{display:grid;gap:2px 24px;margin:0!important;padding:12px 0;border-bottom:1px solid #2B3257}
strong{color:#EEF1FA;font-weight:600}
.ask{margin-top:44px;padding-top:24px;border-top:1px solid #2B3257}
.ask h2{margin:0 0 4px}
.ask p{margin:0}
footer{border-top:1px solid #2B3257;font-size:14px;color:#A9B2CC}
footer .wrap{display:flex;flex-wrap:wrap;gap:4px 28px;justify-content:space-between;padding-block:20px 32px}
.row span::first-letter{text-transform:uppercase}
@media (min-width:640px){.row{grid-template-columns:180px 1fr}}
@media (min-width:900px){
.cols{grid-template-columns:240px minmax(0,1fr);gap:64px}
.toc{position:sticky;top:24px;align-self:start}
}
@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto}}
@media print{:root{color-scheme:light}body,.sum{background:#fff;color:#000}h1,h2,strong,.brand{color:#000}nav,.toc,.lang{display:none}}
</style>
</head>
<body>
<header><div class="wrap">
<span class="brand"><svg width="24" height="25" viewBox="-17 -18 34 36" aria-hidden="true"><path fill="currentColor" d="M-17,-4 L-10,-12 L0,0 L-14,18 L-17,16 Z M17,4 L10,12 L0,0 L14,-18 L17,-16 Z"/></svg>NezFocus</span>
<a class="lang" href="${url(page, lang === 'vi' ? 'en' : 'vi')}">${t.other}</a>
<nav class="tabs">${tab('terms')}${tab('privacy')}</nav>
</div></header>
<div class="wrap">
<h1>${title}</h1>
<p class="date">${t.updated} ${date} (${t.version} ${TERMS_VERSION})</p>
<div class="cols">
<details class="toc" open><summary>${t.toc}</summary><ol>${toc.join('')}</ol></details>
<script>if (innerWidth < 900) document.querySelector('.toc').open = false</script>
<main>
<section class="sum"><h2>${t.summary}</h2><ul>${LEGAL_SUMMARY[page][lang].map((x) => `<li>${x}</li>`).join('')}</ul><p>${t.summaryNote}</p></section>
${body}
<section class="ask"><h2>${t.contact}</h2><p>${t.contactText} <a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a></p></section>
</main>
</div>
</div>
<footer><div class="wrap"><span>© 2026 NezFocus</span><span>${t.project}</span></div></footer>
</body>
</html>
`;
}
