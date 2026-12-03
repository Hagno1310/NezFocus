// SRS 4.11: Vietnam time, always with the year.
const parts = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Asia/Ho_Chi_Minh',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
});

function pieces(at: Date | string) {
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.formatToParts(new Date(at)).find((p) => p.type === type)!.value;
  return {
    date: `${get('day')}/${get('month')}/${get('year')}`,
    time: `${get('hour')}:${get('minute')}`,
  };
}

// In sentences and label–value strips: "18/10/2026 lúc 20:07".
export function formatDateTimeText(at: Date | string): string {
  const { date, time } = pieces(at);
  return `${date} lúc ${time}`;
}

// Table columns, the log, receipts (mono): "18/10/2026 20:07".
export function formatDateTimeCell(at: Date | string): string {
  const { date, time } = pieces(at);
  return `${date} ${time}`;
}

export function formatDate(at: Date | string): string {
  return pieces(at).date;
}

// DESIGN.md › Web quản trị: counts as "1.284".
const counts = new Intl.NumberFormat('vi-VN');
export const formatCount = (n: number) => counts.format(n);

// Message times in the evidence frame (C-48): "20:05".
export function formatTime(at: Date | string): string {
  return pieces(at).time;
}
