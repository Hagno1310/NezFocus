import type {
  AdminReportHandler,
  AdminReportPlace,
  AdminReportRow,
  ReportHandledVia,
  ReportOutcome,
  ReportReason,
  ReportTargetType,
} from '@nezfocus/shared';

// REQ-SAFE-02 order, as the "Lý do" filter lists them.
export const REASON_LABEL: Record<ReportReason, string> = {
  spam: 'Spam hoặc quảng cáo',
  cheating: 'Gian lận học tập',
  harassment: 'Quấy rối hoặc bắt nạt',
  sensitive: 'Nội dung nhạy cảm',
  scam: 'Lừa đảo',
  offensive_profile: 'Tên, ảnh hoặc giới thiệu phản cảm',
  impersonation: 'Mạo danh người khác',
  other: 'Khác',
};

export const TYPE_LABEL: Record<ReportTargetType, string> = {
  message: 'Tin nhắn',
  user: 'Hồ sơ',
  server: 'Server',
};

export const DELETED_ACCOUNT = 'tài khoản đã bị xóa';

export const reasonsText = (reasons: ReportReason[]) =>
  reasons.map((r) => REASON_LABEL[r]).join(', ');

// "Tin nhắn của khanh.le" · "Hồ sơ của nam.ho" · "Server Chợ tài liệu K22" (the snapshot's name).
export function subjectText(
  row: Pick<AdminReportRow, 'target_type' | 'subject' | 'place'>,
): string {
  if (row.target_type === 'server')
    return `Server ${row.place.kind === 'server' ? row.place.server_name : ''}`.trim();
  const name = row.subject?.username ?? DELETED_ACCOUNT;
  return row.target_type === 'message'
    ? `Tin nhắn của ${name}`
    : `Hồ sơ của ${name}`;
}

// "Nơi" in the table: server above, "#kênh" below (#34 C8); the others one line.
export function placeText(place: AdminReportPlace): {
  main: string;
  side?: string;
} {
  switch (place.kind) {
    case 'channel':
      return {
        main: place.server_name,
        side: place.channel_name ? `#${place.channel_name}` : undefined,
      };
    case 'dm':
      return { main: 'Tin nhắn riêng' };
    case 'server':
      return { main: place.server_name };
    case 'outside':
      return { main: 'Ngoài server' };
  }
}

const TIMEOUT_LABEL = {
  '60s': '60 giây',
  '5m': '5 phút',
  '10m': '10 phút',
  '1h': '1 giờ',
  '1d': '1 ngày',
  '1w': '1 tuần',
} as const;

const SUSPEND_LABEL = {
  '1d': 'khóa 1 ngày',
  '7d': 'khóa 7 ngày',
  '30d': 'khóa 30 ngày',
  permanent: 'khóa vĩnh viễn',
} as const;

function outcomeText(a: ReportOutcome, via: ReportHandledVia): string {
  switch (a.type) {
    case 'dismiss':
      return 'bỏ qua';
    case 'delete_message':
      // CR-18 #6: deleted from the channel's message menu, not from the report.
      return via === 'channel' ? 'xóa tin trong kênh' : 'xóa tin';
    case 'timeout':
      return `tạm khóa ${TIMEOUT_LABEL[a.level]}`;
    case 'kick':
      return 'mời ra khỏi server';
    case 'ban':
      return 'cấm khỏi server';
    case 'suspend':
      return SUSPEND_LABEL[a.duration];
    case 'reset_profile':
      return 'đặt lại hồ sơ';
    case 'remove_server':
      return 'gỡ server';
    case 'server_removed':
      return 'server đã bị gỡ';
  }
}

const capitalize = (text: string) =>
  text.charAt(0).toLocaleUpperCase('vi') + text.slice(1);

// "Kết quả": "Xóa tin, khóa 7 ngày" · "Xóa tin, tạm khóa 1 ngày" · "Server đã bị gỡ".
export const resultText = (actions: ReportOutcome[], via: ReportHandledVia) =>
  capitalize(actions.map((a) => outcomeText(a, via)).join(', '));

// "Người xử lý": the admin's name, or the moderator's username over "người quản lý server".
export function handlerText(by: AdminReportHandler): {
  main: string;
  side?: string;
} {
  return by.kind === 'admin'
    ? { main: by.name }
    : {
        main: by.username ?? capitalize(DELETED_ACCOUNT),
        side: 'người quản lý server',
      };
}

// "Còn {n} việc có người quản lý server, chưa quá 24 giờ."
export const notDueText = (n: number) =>
  `Còn ${n} việc có người quản lý server, chưa quá 24 giờ.`;
