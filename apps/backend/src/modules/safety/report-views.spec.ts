import { reportFilePath } from '@nezfocus/shared';
import {
  attachmentOfKey,
  excerptOf,
  heldAttachments,
  reasonsOf,
  toEvidence,
} from './report-views.js';
import type { StoredEvidence } from './reports.schema.js';

const khanh = {
  id: '4',
  username: 'khanh',
  display_name: 'Khánh',
  avatar: null,
};
const message = (id: string, content: string, attachments = [] as never[]) => ({
  id,
  author: khanh,
  type: 'default' as const,
  content,
  attachments,
  created_at: '2026-10-18T13:05:00.000Z',
  edited_at: null,
});
const stored: StoredEvidence = {
  kind: 'message',
  taken_at: '2026-10-18T13:07:00.000Z',
  channel: { id: '30', name: 'hoi-dap' },
  message_id: '11',
  messages: [
    message('10', 'Ai có đề không?'),
    {
      ...message('11', 'Bán đề thi giữa kỳ có đáp án 50k'),
      attachments: [
        { id: '90', content_type: 'image/png', width: 4, height: 3 },
      ],
    },
  ],
};

describe('report evidence (REQ-SAFE-01)', () => {
  it('marks the reported message and reads its images through the report (CR-28 #43e)', () => {
    const evidence = toEvidence(stored, (id, variant) =>
      reportFilePath('1', '2', id, variant),
    );
    expect(evidence.kind === 'message' && evidence.messages).toEqual([
      { ...message('10', 'Ai có đề không?'), reported: false },
      {
        ...message('11', 'Bán đề thi giữa kỳ có đáp án 50k'),
        attachments: [
          {
            id: '90',
            content_type: 'image/png',
            width: 4,
            height: 3,
            url: '/servers/1/reports/2/attachments/90/original',
            thumbnail_url: '/servers/1/reports/2/attachments/90/thumbnail',
          },
        ],
        reported: true,
      },
    ]);
    expect(evidence).not.toHaveProperty('message_id');
  });

  it('the row excerpt is the reported message, or the bio of a profile', () => {
    expect(excerptOf(stored)).toBe('Bán đề thi giữa kỳ có đáp án 50k');
    expect(
      excerptOf({
        kind: 'user',
        taken_at: '2026-10-18T12:40:00.000Z',
        user: { ...khanh, bio: 'Nhận làm hộ bài tập lớn' },
      }),
    ).toBe('Nhận làm hộ bài tập lớn');
  });

  it('"Gian lận học tập · Lừa đảo": each reason once, first seen first', () => {
    expect(
      reasonsOf([
        { reason: 'cheating' },
        { reason: 'scam' },
        { reason: 'cheating' },
      ]),
    ).toEqual(['cheating', 'scam']);
  });

  it('keeps the message images and the avatar / icon from the sweep', () => {
    expect(attachmentOfKey('public/avatars/123')).toBe(123n);
    expect(attachmentOfKey('uploads/123')).toBeNull();
    expect(attachmentOfKey(null)).toBeNull();
    expect(heldAttachments(stored, ['public/server-icons/77'])).toEqual([
      90n,
      77n,
    ]);
  });
});
