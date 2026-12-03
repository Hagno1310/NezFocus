// C-45 DateRangeMenu: "dd/mm/yyyy" fields over "YYYY-MM-DD" days (Vietnam time).

const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

// "2026-02-30" rolls over to March and "2026-13-01" is no date: both refused.
export function isDay(iso: string) {
  if (!ISO_DAY.test(iso)) return false;
  const ms = Date.parse(`${iso}T00:00:00Z`);
  return !Number.isNaN(ms) && new Date(ms).toISOString().startsWith(iso);
}

// "2026-09-01" ↔ "01/09/2026"
export const dayField = (iso: string) =>
  `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}`;

export function parseDayField(text: string): string | null {
  const m = text.trim().match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!m) return null;
  const iso = `${m[3]}-${m[2]}-${m[1]}`;
  return isDay(iso) ? iso : null;
}

export const DAY_INVALID = 'Ngày không hợp lệ.';
export const DAY_ORDER = 'Ngày kết thúc phải sau ngày bắt đầu.';

// `date-invalid`: a field says nothing until typed out in full; a day in the future is fine;
// the same day twice is one day (SRS from ≤ to).
export function checkDays(fromText: string, toText: string) {
  const full = (t: string) => t.trim().length >= 10;
  const from = parseDayField(fromText);
  const to = parseDayField(toText);
  const fromError = full(fromText) && !from ? DAY_INVALID : null;
  const toError =
    full(toText) && !to
      ? DAY_INVALID
      : from && to && from > to
        ? DAY_ORDER
        : null;
  return {
    fromError,
    toError,
    days: from && to && from <= to ? { from, to } : null,
  };
}
