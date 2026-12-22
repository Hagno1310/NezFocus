// SRS 9.6 / #186: which AC of every MVP-Đồ án REQ has an automated test.
// Usage: node scripts/ac-coverage.mjs  →  docs/do-phu-ac.md
// ponytail: matches test titles by text (see "Quy ước" in the output), so a test that names its
// AC differently is missed; a tag per test (TC-<REQ>-<n>) would make it exact.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const srs = readFileSync(join(root, 'docs/SRS_NezFocus.md'), 'utf8');

// 1. REQs: table rows `| REQ-X-N … | name | … | priority | release | depends | AC… |`.
const reqs = [];
for (const line of srs.split('\n')) {
  const m = /^\|\s*(REQ-[A-Z]+-\d+)\b[^|]*\|\s*([^|]*?)\s*\|/.exec(line);
  if (!m) continue;
  const cells = line.split('|').map((c) => c.trim());
  const release = cells.find((c) => /^(MVP-Đồ án|v1\.x|Backlog|v2)/.test(c));
  if (release !== 'MVP-Đồ án') continue;
  const acCell = cells.at(-2) ?? '';
  const acs = [
    ...new Set([...acCell.matchAll(/\*\*AC(\d+)\b/g)].map((a) => Number(a[1]))),
  ];
  if (reqs.some((r) => r.id === m[1])) continue;
  reqs.push({ id: m[1], name: m[2].replace(/\*\*/g, ''), acs });
}
const groups = new Set(reqs.map((r) => r.id.split('-')[1]));

// 2. Test titles, each with the titles / comments of the describes around it.
const testFiles = [];
const walk = (dir) => {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    if (
      ['node_modules', 'dist', '.expo', 'android', 'coverage'].includes(e.name)
    )
      continue;
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p);
    else if (/\.(spec|e2e-spec|test)\.(ts|tsx|mjs|js)$/.test(e.name))
      testFiles.push(p);
  }
};
for (const d of ['apps', 'packages']) walk(join(root, d));

const refRe = new RegExp(
  `\\b(?:REQ-)?(${[...groups].join('|')})-(\\d+)\\b`,
  'g',
);
const refsIn = (text) =>
  [...text.matchAll(refRe)].map((m) => `REQ-${m[1]}-${m[2]}`);
const acsIn = (text) =>
  [...text.matchAll(/\bAC\s?(\d+)\b/g)].map((m) => Number(m[1]));

const covered = new Map(); // `${req} AC${n}` → Set(file)
const add = (req, ac, file) => {
  const key = `${req} AC${ac}`;
  if (!covered.has(key)) covered.set(key, new Set());
  covered.get(key).add(file);
};

const callRe =
  /^([ \t]*)(describe|it|test)(?:\.\w+)*\(\s*(['"`])((?:\\.|(?!\3)[\s\S])*?)\3/gm;
for (const file of testFiles) {
  const text = readFileSync(file, 'utf8');
  const rel = relative(root, file).split(sep).join('/');
  const lines = text.split('\n');
  const fileRefs = refsIn(
    lines
      .slice(0, 40)
      .filter((l) => l.trim().startsWith('//'))
      .join(' '),
  );
  const stack = []; // { indent, refs }
  for (const m of text.matchAll(callRe)) {
    const indent = m[1].replace(/\t/g, '  ').length;
    const lineNo = text.slice(0, m.index).split('\n').length - 1;
    // Comment lines right above the call belong to it (e.g. `// REQ-STUDY-01 …` over a describe).
    let comment = '';
    for (let i = lineNo - 1; i >= 0 && lines[i].trim().startsWith('//'); i--)
      comment += ' ' + lines[i];
    while (stack.length && stack.at(-1).indent >= indent) stack.pop();
    const own = [...refsIn(m[4]), ...refsIn(comment)];
    if (m[2] === 'describe') {
      const parent =
        [...stack].reverse().find((s) => s.refs.length)?.refs ?? fileRefs;
      stack.push({ indent, refs: own });
      // A describe that names its AC (`parseInline: MSG-02 AC1`) covers it with the tests inside.
      const req = own[0] ?? parent[0];
      if (req) for (const ac of acsIn(m[4])) add(req, ac, rel);
      continue;
    }
    const acs = acsIn(m[4]);
    if (!acs.length) continue;
    const context =
      own.length > 0
        ? own
        : ([...stack].reverse().find((s) => s.refs.length)?.refs ?? fileRefs);
    // An AC without its own REQ belongs to the nearest REQ named (the first one, if several).
    const req = refsIn(m[4])[0] ?? context[0];
    if (!req) continue;
    for (const ac of acs) add(req, ac, rel);
  }
}

// 3. The report.
const byGroup = new Map();
for (const r of reqs) {
  const g = r.id.split('-')[1];
  if (!byGroup.has(g)) byGroup.set(g, []);
  byGroup.get(g).push(r);
}
let total = 0;
let done = 0;
const rows = [];
const summary = [];
for (const [g, list] of byGroup) {
  let gt = 0;
  let gd = 0;
  for (const r of list) {
    for (const ac of r.acs) {
      const files = covered.get(`${r.id} AC${ac}`);
      gt++;
      if (files) gd++;
      rows.push(
        `| ${r.id} | AC${ac} | ${files ? 'có' : '**thiếu**'} | ${
          files
            ? [...files]
                .slice(0, 2)
                .map((f) => '`' + f + '`')
                .join(', ') + (files.size > 2 ? ` +${files.size - 2}` : '')
            : ''
        } |`,
      );
    }
  }
  total += gt;
  done += gd;
  summary.push(
    `| ${g} | ${list.length} | ${gt} | ${gd} | ${gt ? Math.round((gd / gt) * 100) : 0}% |`,
  );
}

const out = `# Độ phủ AC bằng test tự động

Sinh bằng \`node scripts/ac-coverage.mjs\` (#186, SRS 9.6), đừng sửa tay. Phạm vi: mọi REQ có Release \`MVP-Đồ án\` trong \`docs/SRS_NezFocus.md\`.

**Quy ước đối chiếu.** Một AC được tính là "có" khi tiêu đề một \`it\` / \`test\` trong \`apps/\` hoặc \`packages/\` ghi \`AC<n>\`, và REQ của nó là REQ ghi trong chính tiêu đề đó, hoặc REQ đầu tiên ghi ở \`describe\` bao quanh (tiêu đề hoặc comment ngay trên), hoặc ở comment đầu file. Một \`describe\` ghi \`AC<n>\` thì các test bên trong tính cho AC đó. REQ được viết đầy đủ (\`REQ-STUDY-10\`) hay rút gọn (\`STUDY-10\`). "Thiếu" nghĩa là không tìm thấy test tự động ghi đúng AC đó: AC có thể đã được kiểm tay trên máy thật (ghi trong issue / PR) hoặc test có mà không ghi số AC.

## Tổng hợp

| Nhóm | Số REQ | Số AC | Có test | Tỉ lệ |
| ---- | ------ | ----- | ------- | ----- |
${summary.join('\n')}
| **Tổng** | **${reqs.length}** | **${total}** | **${done}** | **${total ? Math.round((done / total) * 100) : 0}%** |

## Từng AC

| REQ | AC | Test | File |
| --- | -- | ---- | ---- |
${rows.join('\n')}
`;
writeFileSync(join(root, 'docs/do-phu-ac.md'), out);
console.log(
  `${reqs.length} REQ, ${total} AC, ${done} có test (${Math.round((done / total) * 100)}%) → docs/do-phu-ac.md`,
);
