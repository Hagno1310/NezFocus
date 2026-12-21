import type { PasswordIssue } from '@nezfocus/shared';

export const PASSWORD_RULES = [
  'TOO_SHORT',
  'MISSING_UPPERCASE',
  'MISSING_LOWERCASE',
  'MISSING_DIGIT',
  'MISSING_SPECIAL',
] as const satisfies PasswordIssue[];

export type PasswordRule = (typeof PASSWORD_RULES)[number];
export type RuleState = 'met' | 'unmet' | 'error';

export const passwordRuleStates = (
  issues: readonly PasswordIssue[],
  submitted: boolean,
): [PasswordRule, RuleState][] =>
  PASSWORD_RULES.map((rule) => [
    rule,
    !issues.includes(rule) ? 'met' : submitted ? 'error' : 'unmet',
  ]);

export const CODE_LENGTH = 6;

const digitsOnly = (s: string) => s.replace(/\D/g, '').slice(0, CODE_LENGTH);

// C-24 › error: typing after an error clears the old code and starts again.
export function nextCode(prev: string, raw: string, hadError: boolean): string {
  if (!hadError) return digitsOnly(raw);
  if (raw.length < prev.length) return '';
  return digitsOnly(raw.startsWith(prev) ? raw.slice(prev.length) : raw);
}

// C-09: two short buttons (≤ 2 words each) go side by side; otherwise stack full width.
export const dialogLayout = (labels: readonly string[]): 'row' | 'column' =>
  labels.length === 2 && labels.every((l) => l.trim().split(/\s+/).length <= 2)
    ? 'row'
    : 'column';

const BADGE_MAX = 99;
const STACK_MAX = 3;

export const badgeText = (count: number): string | null =>
  count <= 0 ? null : count > BADGE_MAX ? `${BADGE_MAX}+` : String(count);

// NFC so a decomposed "Á" stays one letter with its mark.
export const initial = (name: string): string =>
  [...name.normalize('NFC').trim()][0]?.toLocaleUpperCase('vi') ?? '?';

export const stackAvatars = <T>(people: readonly T[]) => ({
  shown: people.slice(0, STACK_MAX),
  more: Math.max(0, people.length - STACK_MAX),
});

// C-06 ring: strokeDasharray drawing only [from, to] of a circle (lengths from 12 o'clock, clockwise).
export function arcDash(
  circumference: number,
  from: number,
  to: number,
): number[] {
  if (to - from <= 0) return [0, circumference];
  return [0, from, to - from, circumference];
}

// C-06: always minutes:seconds (120:00 at most), rounded up so a fresh 50-minute phase reads 50:00.
export function clockText(ms: number): string {
  const s = Math.ceil(ms / 1000);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(Math.floor(s / 60))}:${pad(s % 60)}`;
}

// S-MOD-03 `type-name-match`: case, accents and extra spaces do not count.
const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .replace(/đ/gi, 'd')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();

export const typedNameMatches = (typed: string, name: string) =>
  fold(typed) !== '' && fold(typed) === fold(name);

// VideoGrid tiles are 3:4. Up to two rows shrink to fit `boxH` (the grid's visible height, 0 =
// not measured yet) so a lone tile is not cut by the button row; more rows scroll.
export const fitTileWidth = (
  tileWidth: number,
  count: number,
  boxH: number,
  gap: number,
) => {
  const rows = count === 1 ? 1 : Math.ceil(count / 2);
  if (!boxH || rows > 2) return tileWidth;
  return Math.max(
    0,
    Math.min(tileWidth, ((boxH - gap * (rows - 1)) / rows) * 0.75),
  );
};

// StatText: each number alone, the words between two numbers kept together, so "11 ngày liên
// tiếp" can only break after the number (a 360 phone split "tiếp" onto its own line).
export const statWords = (text: string) =>
  text.split(' ').reduce<string[]>((acc, w) => {
    const last = acc.at(-1);
    if (last !== undefined && !/^\d+$/.test(w) && !/^\d+$/.test(last))
      acc[acc.length - 1] = `${last} ${w}`;
    else acc.push(w);
    return acc;
  }, []);
