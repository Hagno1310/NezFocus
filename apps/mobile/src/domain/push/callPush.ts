export type CallPush =
  | { kind: 'call'; id: string; hasVideo: boolean; title: string; body: string }
  | { kind: 'cancel'; id: string };

const ID = /^\d{1,20}$/;

// SRS 5.6 data message of a call (strings, as FCM delivers data).
export function callPushOf(data: unknown): CallPush | null {
  if (!data || typeof data !== 'object') return null;
  const d = data as Record<string, unknown>;
  const id = typeof d.id === 'string' && ID.test(d.id) ? d.id : null;
  if (!id) return null;
  if (d.type === 'call_cancel') return { kind: 'cancel', id };
  if (d.type !== 'call') return null;
  const text = (v: unknown) => (typeof v === 'string' ? v : '');
  return {
    kind: 'call',
    id,
    hasVideo: d.has_video === '1',
    title: text(d.heading), // not `title`: see push-sender.ts (backend)
    body: text(d.body),
  };
}
