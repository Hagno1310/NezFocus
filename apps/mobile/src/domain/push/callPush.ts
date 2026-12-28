export type CallPush =
  | { kind: 'call'; id: string; hasVideo: boolean; title: string; body: string }
  | { kind: 'cancel'; id: string };

const ID = /^\d{1,20}$/;

// The push's data as expo-notifications hands it over. #338: on Android `dataString` is a copy of
// `body`, not JSON, so it is only read when the data has no `type` of its own.
const fieldsOf = (data: unknown): Record<string, unknown> | null => {
  if (!data || typeof data !== 'object') return null;
  const d = data as Record<string, unknown>;
  if (typeof d.type === 'string' || typeof d.dataString !== 'string') return d;
  try {
    const parsed: unknown = JSON.parse(d.dataString);
    return parsed && typeof parsed === 'object'
      ? (parsed as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
};

// SRS 5.6 data message of a call (strings, as FCM delivers data).
export function callPushOf(data: unknown): CallPush | null {
  const d = fieldsOf(data);
  if (!d) return null;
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
    body: text(d.detail ?? d.body), // `body` from a server before #338
  };
}
