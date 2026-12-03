import {
  ErrorCode,
  type AdminReportRow,
  type AdminServerDetail,
  type ReportReason,
} from '@nezfocus/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { History, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router';
import { ApiError } from '../../data/api/client';
import { adminServers } from '../../data/repositories';
import { historyTitle } from '../../domain/reports/caseText';
import { DELETED_ACCOUNT, REASON_LABEL } from '../../domain/reports/reportText';
import {
  casesToClose,
  ownerLock,
  removeConfirmLabel,
  removeDialogLines,
  removeReceiptSentence,
  removeRequest,
  serverActions,
  serverStatus,
} from '../../domain/servers/serverText';
import {
  formatDate,
  formatDateTimeCell,
  formatTime,
} from '../../shared/format/date';
import { formatCount } from '../../shared/format/number';
import { ServerIcon } from '../../shared/ui/Avatar';
import { DecisionPanel } from '../../shared/ui/decision/DecisionPanel';
import {
  initialDecision,
  type DecisionState,
  type DecisionValues,
} from '../../shared/ui/decision/decisionState';
import {
  DecisionInfo,
  type ReceiptProps,
} from '../../shared/ui/decision/Receipt';
import { AdminDialog } from '../../shared/ui/dialog/AdminDialog';
import {
  KeyValueStrip,
  type KeyValueItem,
} from '../../shared/ui/page/KeyValueStrip';
import { DetailHeader } from '../../shared/ui/page/PageHeader';
import { DataTable, type Column } from '../../shared/ui/table/DataTable';
import { HistoryItem } from '../reports/case/HistoryPopover';
import { NoteText } from '../reports/case/NoteText';
import {
  SERVER_CASE_COLUMNS,
  SERVER_HANDLED_COLUMNS,
} from '../reports/reportColumns';
import { reportKeys } from '../reports/reportQueries';
import { fillToWindowBottom } from '../reports/case/fillToWindowBottom';
import styles from '../reports/case/CasePage.module.css';
import { registerDraft, takeDraft } from '../session/drafts';
import { useSession } from '../session/session';
import { More, useLeaveGuard } from '../users/detailParts';
import own from '../users/UserView.module.css';
import { serverKeys } from './serverQueries';

const REASONS = (Object.keys(REASON_LABEL) as ReportReason[]).map((value) => ({
  value,
  label: REASON_LABEL[value],
}));
const FIRST = 5; // spec W2: 5 rows, then "Xem thêm {n} việc"

const isCode = (e: unknown, code: number) =>
  e instanceof ApiError && e.code === code;

function CaseBlock({
  title,
  note,
  total,
  rows,
  columns,
  empty,
  from,
}: {
  title: string;
  note?: string;
  total: number;
  rows: AdminReportRow[];
  columns: Column<AdminReportRow>[];
  empty: string;
  from: string;
}) {
  const [all, setAll] = useState(false);
  const shown = all ? rows : rows.slice(0, FIRST);
  return (
    <section className={styles.section}>
      <h2 className={styles.h2}>
        {title}
        {total > 0 && ` (${formatCount(total)})`}
      </h2>
      {note && <p className={styles.sectionNote}>{note}</p>}
      {rows.length === 0 ? (
        <p className={own.empty}>{empty}</p>
      ) : (
        <DataTable
          caption={title}
          columns={columns}
          rows={shown}
          rowKey={(r) => String(r.case_no)}
          rowHref={(r) => `/reports/${r.case_no}`}
          rowState={() => ({ from })}
        />
      )}
      <More
        left={rows.length - shown.length}
        noun="việc"
        onClick={() => setAll(true)}
      />
    </section>
  );
}

function strip(d: AdminServerDetail, from: string): KeyValueItem[] {
  const status = serverStatus(d.state);
  const owner = d.owner;
  return [
    { label: 'Trạng thái', value: status.value, sub: status.sub },
    ...(d.state.kind === 'removed'
      ? [
          {
            label: 'Lý do gỡ',
            value: d.state.reason ? REASON_LABEL[d.state.reason] : '–',
          },
        ]
      : []),
    {
      label: 'Owner',
      value: owner.username ? (
        <Link
          to={`/users/${owner.id}`}
          state={{ from }}
          className={styles.link}
        >
          {owner.username}
        </Link>
      ) : (
        DELETED_ACCOUNT
      ),
      sub: ownerLock(owner.suspension),
    },
    {
      label: 'Loại',
      value: d.study ? 'Study Server' : 'Server',
      hideNarrow: true,
    },
    { label: 'Thành viên', value: formatCount(d.member_count), kind: 'number' },
    { label: 'Kênh', value: formatCount(d.channel_count), kind: 'number' },
    {
      label: 'Ngày tạo',
      value: formatDate(d.created_at),
      sub: `lúc ${formatTime(d.created_at)}`,
    },
  ];
}

// S-ADM-SRV-02 · Chi tiết server (REQ-ADMIN-05).
export function ServerView({
  server,
  back,
}: {
  server: AdminServerDetail;
  back: string;
}) {
  const { admin } = useSession();
  const queryClient = useQueryClient();
  const title = useRef<HTMLHeadingElement>(null);
  const draftKey = `server:${server.id}`;
  const owner = server.owner.username ?? 'Owner';

  const [restored] = useState(() =>
    takeDraft<DecisionState>(draftKey, admin.id),
  );
  const [state, setState] = useState<DecisionState>(
    () => restored ?? initialDecision(),
  );
  const [showRestored, setShowRestored] = useState(!!restored);
  const [removing, setRemoving] = useState<DecisionValues | null>(null);
  const [renamed, setRenamed] = useState<string>();
  const [failed, setFailed] = useState(false);
  const [doneLog, setDoneLog] = useState<string | null>(null);

  const current = useRef(state);
  useEffect(() => {
    current.current = state;
  });
  const open = server.state.kind !== 'removed';
  useEffect(() => {
    if (!open) return;
    return registerDraft(draftKey, () =>
      current.current.action ? current.current : null,
    );
  }, [draftKey, open]);

  // C-46 a11y: the page opens with the focus on its title.
  useEffect(() => title.current?.focus(), []);

  const reload = () =>
    queryClient.fetchQuery({
      queryKey: serverKeys.detail(server.id),
      queryFn: () => adminServers.detail(server.id),
      staleTime: 0,
    });

  const refreshLists = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: [...serverKeys.all, 'list'] }),
      queryClient.invalidateQueries({ queryKey: reportKeys.all }),
    ]);

  const mutation = useMutation({
    mutationFn: (confirmName: string) =>
      adminServers.remove(server.id, removeRequest(removing!, confirmName)),
    onSuccess: (r) => {
      queryClient.setQueryData(serverKeys.detail(server.id), r.server);
      setDoneLog(r.log_id);
      setRemoving(null);
      void refreshLists();
    },
    onError: async (e) => {
      const body = e instanceof ApiError ? e.body : null;
      // Renamed while the admin typed: the dialog stays and asks for the new name (A3).
      if (isCode(e, ErrorCode.AdminSubjectChanged)) {
        await reload().catch(() => null);
        const name = body?.errors?.confirm_name?.[0]?.message;
        if (name) return setRenamed(name);
      }
      // Removed meanwhile (40901) or gone (40401): the page reads again and says so itself.
      if (isCode(e, ErrorCode.Conflict) || isCode(e, ErrorCode.NotFound)) {
        setRemoving(null);
        await reload().catch(() => null);
        void refreshLists();
        return;
      }
      setFailed(true);
    },
  });
  const submitting = mutation.isPending;

  const actions = serverActions(server);
  const dirty = open && !!(state.message.trim() || state.note.trim());
  const leaving = useLeaveGuard(dirty, owner);
  const from = leaving.from;

  const done = doneLog
    ? server.history.find((h) => h.id === doneLog)
    : undefined;
  // S3: the four fixed rows, no next button (the server has no action left).
  const receipt: ReceiptProps | undefined = done && {
    sentence: removeReceiptSentence(
      done.admin?.name ?? admin.display_name,
      server.name,
    ),
    facts: [
      { label: 'Lúc', value: formatDateTimeCell(done.at), mono: true },
      {
        label: 'Lý do',
        value: done.reason ? REASON_LABEL[done.reason] : undefined,
      },
      {
        label: 'Lời nhắn',
        value: done.message ? `“${done.message}”` : undefined,
      },
      { label: 'Ghi chú', value: done.note && <NoteText note={done.note} /> },
    ],
    logHref: `/audit-logs?entry=${done.id}`,
  };

  const info: ReactNode[] = [];
  const closing = casesToClose(server);
  if (state.action === 'remove_server' && closing)
    info.push(<DecisionInfo key="cases">{closing}</DecisionInfo>);
  if (showRestored)
    info.push(
      <DecisionInfo key="restored" icon={History}>
        Đã khôi phục lựa chọn bạn đang làm dở trước khi phiên đăng nhập kết
        thúc.
      </DecisionInfo>,
    );

  return (
    <div className={styles.page} onClickCapture={leaving.guard}>
      <DetailHeader
        back={{ to: back, label: 'Server' }}
        leading={
          <ServerIcon name={server.name} size={40} src={server.icon_url} />
        }
        title={server.name}
        titleRef={title}
      />
      <KeyValueStrip items={strip(server, from)} />

      <div className={styles.columns}>
        <div className={styles.main}>
          <CaseBlock
            title="Báo cáo đang chờ"
            note="Về server này và về tin trong server."
            total={server.open_total}
            rows={server.open_reports}
            columns={SERVER_CASE_COLUMNS}
            empty="Không có việc nào đang chờ."
            from={from}
          />
          {server.history.length > 0 && (
            <section className={styles.section}>
              <h2 className={styles.h2}>
                Lịch sử xử lý ({server.history.length})
              </h2>
              <p className={styles.sectionNote}>
                Các lần admin xử lý chính server này.
              </p>
              <div className={own.history}>
                {server.history.map((h) => (
                  <HistoryItem key={h.id} item={h} title={historyTitle(h)} />
                ))}
              </div>
            </section>
          )}
          <CaseBlock
            title="Báo cáo đã xử lý"
            total={server.handled_total}
            rows={server.handled_reports}
            columns={SERVER_HANDLED_COLUMNS}
            empty="Chưa có việc nào đã xử lý."
            from={from}
          />
        </div>

        <div className={styles.aside} ref={fillToWindowBottom}>
          {open || receipt ? (
            <DecisionPanel
              actions={actions}
              state={state}
              onChange={(s) => {
                if (s.action !== state.action) setShowRestored(false);
                setState(s);
              }}
              onConfirm={(values) => {
                setFailed(false);
                setRenamed(undefined);
                setRemoving(values);
              }}
              confirm={removeConfirmLabel(server, state)}
              text={{
                reason: `Lý do ${owner} sẽ thấy`,
                missingReason: `Chọn lý do ${owner} sẽ thấy`,
                message: `Lời nhắn cho ${owner} (không bắt buộc)`,
                messagePlaceholder: `${owner} sẽ thấy lời nhắn này dưới dòng lý do`,
              }}
              reasons={REASONS}
              info={info.length > 0 && info}
              submitting={submitting}
              receipt={receipt}
            />
          ) : (
            <p className={own.deletedNote}>
              <Trash2 size={16} aria-hidden />
              Server đã bị gỡ nên không còn hành động nào. Thành viên không vào
              được nữa và Owner không khôi phục được.
            </p>
          )}
        </div>
      </div>

      {removing && (
        <AdminDialog
          variant="type-name"
          title={`Gỡ server ${server.name}?`}
          name={server.name}
          nameError={
            renamed && `Tên server vừa đổi thành “${renamed}”. Gõ lại tên mới.`
          }
          confirm={{ label: 'Gỡ server', tone: 'danger', icon: Trash2 }}
          submitting={submitting}
          error={failed}
          onConfirm={() => mutation.mutate(server.name)}
          onClose={() => {
            setRemoving(null);
            setFailed(false);
          }}
        >
          {removeDialogLines(server).map((line) => (
            <p key={line}>{line}</p>
          ))}
        </AdminDialog>
      )}

      {leaving.dialog}
    </div>
  );
}
