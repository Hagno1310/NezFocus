import {
  type MessageResponse,
  type ReportEvidence,
  type ReportReason,
} from '@nezfocus/shared';
import { PUBLIC_PREFIX } from '../attachments/media.js';
import type { StoredEvidence } from './reports.schema.js';

// A message as the snapshot keeps it: no reactions, mentions or URLs that expire.
export const toStoredMessage = (m: MessageResponse) => ({
  id: m.id,
  author: m.author,
  type: m.type,
  content: m.content,
  attachments: m.attachments.map((a) => ({
    id: a.id,
    content_type: a.content_type,
    width: a.width,
    height: a.height,
  })),
  created_at: m.created_at,
  edited_at: m.edited_at,
});

export type EvidenceFilePath = (
  attachmentId: string,
  variant: 'original' | 'thumbnail',
) => string;

// Image URLs go through the report (CR-28 #43e), so the evidence outlives the message. The
// server's Báo cáo tab and the admin web each have their own route.
export const toEvidence = (
  stored: StoredEvidence,
  pathOf: EvidenceFilePath,
): ReportEvidence => {
  if (stored.kind !== 'message') return stored;
  const { message_id, messages, ...rest } = stored;
  return {
    ...rest,
    messages: messages.map((m) => ({
      ...m,
      attachments: m.attachments.map((a) => ({
        ...a,
        url: pathOf(a.id, 'original'),
        thumbnail_url: pathOf(a.id, 'thumbnail'),
      })),
      reported: m.id === message_id,
    })),
  };
};

// "Gian lận học tập · Lừa đảo": each reason once, in the order reports gave them.
export const reasonsOf = (rows: { reason: string }[]): ReportReason[] => [
  ...new Set(rows.map((r) => r.reason as ReportReason)),
];

export const excerptOf = (stored: StoredEvidence): string | null => {
  if (stored.kind === 'user') return stored.user.bio;
  if (stored.kind === 'server') return null;
  return (
    stored.messages.find((m) => m.id === stored.message_id)?.content ?? null
  );
};

// CR-28 #43e: the key is `public/<folder>/<attachment id>`, and the sweep must keep that file.
export const attachmentOfKey = (key: string | null): bigint | null => {
  const id = key?.startsWith(PUBLIC_PREFIX) ? key.split('/')[2] : undefined;
  return id && /^\d{1,20}$/.test(id) ? BigInt(id) : null;
};

export const heldAttachments = (
  stored: StoredEvidence,
  keys: (string | null)[] = [],
): bigint[] => {
  const ids =
    stored.kind === 'message'
      ? stored.messages.flatMap((m) => m.attachments.map((a) => BigInt(a.id)))
      : [];
  for (const key of keys) {
    const id = attachmentOfKey(key);
    if (id !== null) ids.push(id);
  }
  return ids;
};
