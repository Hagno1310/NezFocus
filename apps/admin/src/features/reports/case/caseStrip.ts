import type { AdminOnlyReason, AdminReportDetail } from '@nezfocus/shared';
import { Shield, Users } from 'lucide-react';
import { subjectName } from '../../../domain/reports/caseText';
import { DELETED_ACCOUNT } from '../../../domain/reports/reportText';
import { formatDate, formatTime } from '../../../shared/format/date';
import type { KeyValueItem } from '../../../shared/ui/page/KeyValueStrip';

// Spec W1 › "Ai xử lý được" for an admin-only case (A6 adds no_moderator).
const ADMIN_ONLY_WHY: Record<AdminOnlyReason, string> = {
  dm: 'Báo cáo trong tin nhắn riêng',
  subject_moderator: 'Người bị báo cáo là người quản lý server',
  no_moderator: 'Không người quản lý nào xem được kênh',
  server: 'Báo cáo về server',
  outside_server: 'Hồ sơ mở ngoài server',
};

function placeItem(d: AdminReportDetail): KeyValueItem {
  const p = d.place;
  switch (p.kind) {
    case 'channel':
      // Channel above, server below: the other way round from the queue's "Nơi" (frame pxjT2).
      return p.channel_name
        ? { label: 'Nơi', value: `#${p.channel_name}`, sub: p.server_name }
        : { label: 'Nơi', value: p.server_name };
    case 'dm': {
      const [a, b] = p.between.map((n) => n ?? DELETED_ACCOUNT);
      return {
        label: 'Nơi',
        value: 'Tin nhắn riêng',
        sub: b ? `Giữa ${a} và ${b}` : undefined,
      };
    }
    case 'server':
      return { label: 'Server', value: p.server_name };
    case 'outside':
      return { label: 'Nơi', value: 'Ngoài server' };
  }
}

// C-47 strip of S-ADM-RPT-02: Nơi · Báo cáo đầu tiên · Số báo cáo · Ai xử lý được.
export function caseStrip(d: AdminReportDetail): KeyValueItem[] {
  return [
    placeItem(d),
    {
      label: 'Báo cáo đầu tiên',
      value: formatDate(d.first_reported_at),
      sub: `lúc ${formatTime(d.first_reported_at)}`,
    },
    { label: 'Số báo cáo', value: d.report_count, kind: 'number' },
    d.scope === 'moderated'
      ? {
          label: 'Ai xử lý được',
          icon: Users,
          value: 'Admin và người quản lý server',
          sub: 'Ai xử lý trước thì việc đóng ở cả hai',
          dropSubNarrow: true,
        }
      : {
          label: 'Ai xử lý được',
          icon: Shield,
          value: 'Chỉ admin',
          sub: d.admin_only_reason
            ? ADMIN_ONLY_WHY[d.admin_only_reason]
            : undefined,
          dropSubNarrow: true,
        },
  ];
}

// The line under "Báo cáo" (spec W1 › Ai thấy gì).
export function reportersNote(d: AdminReportDetail): string {
  const lead = 'Tên người báo cáo chỉ admin thấy.';
  if (!d.subject_account || d.subject_account.status === 'deleted')
    return `${lead} Người quản lý server không thấy.`;
  const u = subjectName(d);
  return d.scope === 'moderated'
    ? `${lead} ${u} và người quản lý server không thấy.`
    : `${lead} ${u} không thấy.`;
}
