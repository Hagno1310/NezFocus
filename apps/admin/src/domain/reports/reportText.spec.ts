import type { AdminReportRow } from '@nezfocus/shared';
import {
  handlerText,
  placeText,
  reasonsText,
  resultText,
  subjectText,
} from './reportText';

const row = (r: Partial<AdminReportRow>) =>
  ({
    target_type: 'message',
    subject: { id: '1', username: 'khanh.le' },
    place: { kind: 'dm', between: ['khanh.le', 'an.nguyen'] },
    ...r,
  }) as AdminReportRow;

describe('subjectText (spec W1 › Ô đối tượng)', () => {
  it('names the message, profile or server', () => {
    expect(subjectText(row({}))).toBe('Tin nhắn của khanh.le');
    expect(
      subjectText(
        row({ target_type: 'user', subject: { id: '2', username: 'nam.ho' } }),
      ),
    ).toBe('Hồ sơ của nam.ho');
    expect(
      subjectText(
        row({
          target_type: 'server',
          subject: null,
          place: {
            kind: 'server',
            server_id: '3',
            server_name: 'Chợ tài liệu K22',
          },
        }),
      ),
    ).toBe('Server Chợ tài liệu K22');
  });

  it('a purged account', () => {
    expect(subjectText(row({ subject: null }))).toBe(
      'Tin nhắn của tài khoản đã bị xóa',
    );
  });
});

describe('placeText (#34 C8: server above, #kênh below)', () => {
  it('channel on two lines, the rest on one', () => {
    expect(
      placeText({
        kind: 'channel',
        server_id: '1',
        server_name: 'Ôn thi Giải tích 2',
        channel_name: 'hoi-dap',
      }),
    ).toEqual({ main: 'Ôn thi Giải tích 2', side: '#hoi-dap' });
    expect(
      placeText({
        kind: 'channel',
        server_id: '1',
        server_name: 'Ôn thi Giải tích 2',
        channel_name: null,
      }),
    ).toEqual({ main: 'Ôn thi Giải tích 2', side: undefined });
    expect(placeText({ kind: 'dm', between: [] })).toEqual({
      main: 'Tin nhắn riêng',
    });
    expect(placeText({ kind: 'outside' })).toEqual({ main: 'Ngoài server' });
  });
});

describe('reasonsText', () => {
  it('joins in the order they came', () => {
    expect(reasonsText(['cheating', 'scam'])).toBe('Gian lận học tập, Lừa đảo');
  });
});

describe('resultText (spec W1 › Ô kết quả)', () => {
  it('joins every action, first letter capital', () => {
    expect(
      resultText(
        [
          { type: 'delete_message' },
          { type: 'suspend', duration: '7d', until: '2026-10-26T14:46:00Z' },
        ],
        'admin',
      ),
    ).toBe('Xóa tin, khóa 7 ngày');
    expect(
      resultText(
        [
          { type: 'delete_message' },
          {
            type: 'timeout',
            level: '1d',
            timeout_until: '2026-10-17T09:30:00Z',
          },
        ],
        'reports',
      ),
    ).toBe('Xóa tin, tạm khóa 1 ngày');
  });

  it('a delete from the channel menu, a removed server, a dismissal', () => {
    expect(resultText([{ type: 'delete_message' }], 'channel')).toBe(
      'Xóa tin trong kênh',
    );
    expect(resultText([{ type: 'server_removed' }], 'admin')).toBe(
      'Server đã bị gỡ',
    );
    expect(resultText([{ type: 'dismiss' }], 'reports')).toBe('Bỏ qua');
    expect(
      resultText(
        [{ type: 'suspend', duration: 'permanent', until: null }],
        'admin',
      ),
    ).toBe('Khóa vĩnh viễn');
  });
});

describe('handlerText (spec W1 › Ô người xử lý)', () => {
  it('admin by name, moderator by username with a second line', () => {
    expect(handlerText({ kind: 'admin', id: '1', name: 'Hiếu' })).toEqual({
      main: 'Hiếu',
    });
    expect(
      handlerText({ kind: 'moderator', id: '2', username: 'binh.tran' }),
    ).toEqual({ main: 'binh.tran', side: 'người quản lý server' });
  });
});
