import type { AdminReportRow, ReportTargetType } from '@nezfocus/shared';
import { MessageSquare, Server, User, type LucideIcon } from 'lucide-react';
import {
  handlerText,
  placeText,
  reasonsText,
  resultText,
  subjectText,
  TYPE_LABEL,
} from '../../domain/reports/reportText';
import { formatDateTimeCell } from '../../shared/format/date';
import type { Column } from '../../shared/ui/table/DataTable';
import {
  MonoCell,
  NumberCell,
  ObjectCell,
  StatusCell,
  TextCell,
  TwoLineCell,
} from '../../shared/ui/table/cells';

const TYPE_ICON: Record<ReportTargetType, LucideIcon> = {
  message: MessageSquare,
  user: User,
  server: Server,
};

const code: Column<AdminReportRow> = {
  key: 'case_no',
  header: 'Mã',
  width: 72,
  cell: (r) => <MonoCell>#{r.case_no}</MonoCell>,
};

const subject = (width: number): Column<AdminReportRow> => ({
  key: 'subject',
  header: 'Đối tượng',
  width,
  cell: (r) => (
    <ObjectCell icon={TYPE_ICON[r.target_type]}>{subjectText(r)}</ObjectCell>
  ),
});

const place: Column<AdminReportRow> = {
  key: 'place',
  header: 'Nơi',
  width: 184,
  hideNarrow: true,
  cell: (r) => {
    const { main, side } = placeText(r.place);
    return <TwoLineCell main={main} side={side} />;
  },
};

// C-43 `Queue/row`. Widths from the frame (#34 C4); "Phạm vi" takes what is left (~220 at 1440,
// ~160 at 1024).
export const QUEUE_COLUMNS: Column<AdminReportRow>[] = [
  code,
  subject(220),
  {
    key: 'reasons',
    header: 'Lý do',
    width: 224,
    cell: (r) => <TextCell>{reasonsText(r.reasons)}</TextCell>,
  },
  {
    key: 'report_count',
    header: 'Báo cáo',
    width: 72,
    align: 'end',
    cell: (r) => <NumberCell value={r.report_count} />,
  },
  place,
  {
    key: 'scope',
    header: 'Phạm vi',
    cell: (r) =>
      r.scope === 'admin_only' ? (
        <StatusCell kind="adminOnly">Chỉ admin</StatusCell>
      ) : r.overdue ? (
        <StatusCell kind="overdue">Quá 24 giờ</StatusCell>
      ) : (
        <StatusCell kind="moderated">Có người quản lý server</StatusCell>
      ),
  },
  {
    key: 'first_reported_at',
    header: 'Báo cáo đầu',
    width: 152,
    hideNarrow: true,
    cell: (r) => <MonoCell>{formatDateTimeCell(r.first_reported_at)}</MonoCell>,
  },
];

const result = (wrap: boolean): Column<AdminReportRow> => ({
  key: 'result',
  header: 'Kết quả',
  cell: (r) =>
    r.handled && (
      <TextCell wrap={wrap}>
        {resultText(r.handled.actions, r.handled.via)}
      </TextCell>
    ),
});

const handler = (
  width: number,
  hideNarrow = false,
): Column<AdminReportRow> => ({
  key: 'handler',
  header: 'Người xử lý',
  width,
  hideNarrow,
  cell: (r) => {
    if (!r.handled) return null;
    const { main, side } = handlerText(r.handled.by);
    return <TwoLineCell main={main} side={side} />;
  },
});

const handledAt = (width: number): Column<AdminReportRow> => ({
  key: 'handled_at',
  header: 'Xử lý lúc',
  width,
  hideNarrow: true,
  cell: (r) =>
    r.handled && <MonoCell>{formatDateTimeCell(r.handled.at)}</MonoCell>,
});

// C-43 `Handled/row`; at 1024 "Nơi" and "Xử lý lúc" hide (#34 C5).
export const HANDLED_COLUMNS: Column<AdminReportRow>[] = [
  code,
  subject(236),
  result(false),
  handler(200),
  place,
  handledAt(152),
];

// S-ADM-USR-02 "Báo cáo đang chờ": the person is known, so "Đối tượng" says only the kind.
export const USER_CASE_COLUMNS: Column<AdminReportRow>[] = [
  code,
  {
    key: 'subject',
    header: 'Đối tượng',
    width: 120,
    cell: (r) => (
      <ObjectCell icon={TYPE_ICON[r.target_type]}>
        {TYPE_LABEL[r.target_type]}
      </ObjectCell>
    ),
  },
  {
    key: 'reasons',
    header: 'Lý do',
    cell: (r) => <TextCell>{reasonsText(r.reasons)}</TextCell>,
  },
  place,
  {
    key: 'first_reported_at',
    header: 'Báo cáo đầu',
    width: 152,
    hideNarrow: true,
    cell: (r) => <MonoCell>{formatDateTimeCell(r.first_reported_at)}</MonoCell>,
  },
];

// S-ADM-SRV-02: "Nơi" is the channel only (the server is the page); reason and result wrap to two
// lines (S6); 1024 keeps Mã · Đối tượng · Lý do / Kết quả.
const channelOnly: Column<AdminReportRow> = {
  key: 'place',
  header: 'Nơi',
  width: 160,
  hideNarrow: true,
  cell: (r) =>
    r.place.kind === 'channel' && r.place.channel_name ? (
      <TextCell secondary>#{r.place.channel_name}</TextCell>
    ) : (
      <span aria-label="không có">–</span>
    ),
};

export const SERVER_CASE_COLUMNS: Column<AdminReportRow>[] = [
  code,
  subject(216),
  {
    key: 'reasons',
    header: 'Lý do',
    cell: (r) => <TextCell wrap>{reasonsText(r.reasons)}</TextCell>,
  },
  channelOnly,
  {
    key: 'first_reported_at',
    header: 'Báo cáo đầu',
    width: 144,
    hideNarrow: true,
    cell: (r) => <MonoCell>{formatDateTimeCell(r.first_reported_at)}</MonoCell>,
  },
];

export const SERVER_HANDLED_COLUMNS: Column<AdminReportRow>[] = [
  code,
  subject(216),
  result(true),
  handler(150, true),
  handledAt(144),
];
