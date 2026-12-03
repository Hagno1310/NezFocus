import {
  ErrorCode,
  type AdminHistoryItem,
  type AdminLiveUser,
  type AdminUserDetail,
  type AdminUserServer,
  type ReportReason,
} from '@nezfocus/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Ban,
  ChevronDown,
  Clock,
  History,
  LockOpen,
  Trash2,
  TriangleAlert,
} from 'lucide-react';
import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
  type ReactNode,
} from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { ApiError } from '../../data/api/client';
import { adminUsers } from '../../data/repositories';
import { DURATION_LABEL, historyTitle } from '../../domain/reports/caseText';
import { REASON_LABEL } from '../../domain/reports/reportText';
import {
  changedNotice,
  openCasesNote,
  ownerSentence,
  pendingNote,
  seenOf,
  statusStrip,
  unlockNote,
  userActions,
  userConfirmLabel,
  userHistoryTitle,
  userReceiptSentence,
  userRequest,
  type UserActionRequest,
} from '../../domain/users/userText';
import {
  formatDate,
  formatDateTimeCell,
  formatDateTimeText,
  formatTime,
} from '../../shared/format/date';
import { Avatar, ServerIcon } from '../../shared/ui/Avatar';
import { Button } from '../../shared/ui/Button';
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
import { MonoCell, NumberCell, TextCell } from '../../shared/ui/table/cells';
import { HistoryItem } from '../reports/case/HistoryPopover';
import { NoteText } from '../reports/case/NoteText';
import { USER_CASE_COLUMNS } from '../reports/reportColumns';
import { reportKeys } from '../reports/reportQueries';
import styles from '../reports/case/CasePage.module.css';
import { registerDraft, takeDraft } from '../session/drafts';
import { useSession } from '../session/session';
import { userKeys, type UserLinkState } from './userQueries';
import own from './UserView.module.css';

const DURATIONS = (['1d', '7d', '30d', 'permanent'] as const).map((value) => ({
  value,
  label: DURATION_LABEL[value],
}));
const REASONS = (Object.keys(REASON_LABEL) as ReportReason[]).map((value) => ({
  value,
  label: REASON_LABEL[value],
}));
const FIRST = 5; // spec W2: 5 items, then "Xem thêm"
const none = <span aria-label="không có">–</span>;

const isCode = (e: unknown, code: number) =>
  e instanceof ApiError && e.code === code;

const SERVER_COLUMNS: Column<AdminUserServer>[] = [
  {
    key: 'name',
    header: 'Server',
    cell: (s) => (
      <span className={own.serverName}>
        <ServerIcon name={s.name} size={24} src={s.icon_url} />
        <span>{s.name}</span>
      </span>
    ),
  },
  {
    key: 'role',
    header: 'Vai trò',
    width: 120,
    cell: (s) => (
      <TextCell secondary={s.role !== 'owner'}>
        {s.role === 'owner' ? 'Owner' : 'Thành viên'}
      </TextCell>
    ),
  },
  {
    key: 'member_count',
    header: 'Thành viên',
    width: 112,
    align: 'end',
    hideNarrow: true,
    cell: (s) => <NumberCell value={s.member_count} />,
  },
  {
    key: 'joined_at',
    header: 'Vào server',
    width: 128,
    hideNarrow: true,
    cell: (s) => <MonoCell>{formatDate(s.joined_at)}</MonoCell>,
  },
];

function More({
  left,
  noun,
  onClick,
}: {
  left: number;
  noun: string;
  onClick: () => void;
}) {
  if (left <= 0) return null;
  return (
    <button type="button" className={styles.more} onClick={onClick}>
      Xem thêm {left} {noun}
      <ChevronDown size={14} aria-hidden />
    </button>
  );
}

// Links inside it (#57, notes) go through the page's leave guard, not their own.
function HistorySection({ history }: { history: AdminHistoryItem[] }) {
  const [all, setAll] = useState(false);
  const shown = all ? history : history.slice(0, FIRST);
  return (
    <section className={styles.section}>
      <h2 className={styles.h2}>
        Lịch sử xử lý{history.length > 0 && ` (${history.length})`}
      </h2>
      <p className={styles.sectionNote}>Chỉ tính các lần admin xử lý.</p>
      {history.length === 0 ? (
        <p className={own.empty}>Chưa từng bị admin xử lý.</p>
      ) : (
        <div className={own.history}>
          {shown.map((h) => (
            <HistoryItem
              key={h.id}
              item={h}
              title={userHistoryTitle(h, historyTitle(h))}
            />
          ))}
        </div>
      )}
      <More
        left={history.length - shown.length}
        noun="lần"
        onClick={() => setAll(true)}
      />
    </section>
  );
}

function strip(u: AdminLiveUser): KeyValueItem[] {
  const status = statusStrip(u);
  return [
    { label: 'Trạng thái', value: status.value, sub: status.sub },
    ...(u.suspension
      ? [
          {
            label: 'Lý do khóa',
            value: u.suspension.reason
              ? REASON_LABEL[u.suspension.reason]
              : none,
          },
        ]
      : []),
    { label: 'Email', value: u.email ?? none, width: 300 },
    {
      label: 'Ngày tạo',
      value: formatDate(u.created_at),
      sub: `lúc ${formatTime(u.created_at)}`,
    },
    {
      label: 'Hoạt động gần nhất',
      value: u.last_active_on
        ? formatDate(`${u.last_active_on}T12:00:00Z`)
        : none,
    },
  ];
}

const send = (id: string, r: UserActionRequest) =>
  r.action === 'suspend'
    ? adminUsers.suspend(id, r.body)
    : r.action === 'unsuspend'
      ? adminUsers.unsuspend(id, r.body)
      : adminUsers.resetProfile(id, r.body);

const fresh = () => initialDecision({ duration: '7d' }); // #34 C14; no reason preset (W2)

// S-ADM-USR-02 for an account that still exists.
export function UserView({
  user,
  back,
}: {
  user: AdminLiveUser;
  back: string;
}) {
  const { admin } = useSession();
  const navigate = useNavigate();
  const location = useLocation();
  const queryClient = useQueryClient();
  const title = useRef<HTMLHeadingElement>(null);
  const u = user.username;
  const draftKey = `user:${user.id}`;
  const here = location.pathname + location.search;

  const [restored] = useState(() =>
    takeDraft<DecisionState>(draftKey, admin.id),
  );
  const [state, setState] = useState<DecisionState>(() => restored ?? fresh());
  const [showRestored, setShowRestored] = useState(!!restored);
  const [notice, setNotice] = useState<{
    text: string;
    warning: boolean;
  } | null>(null);
  const [failed, setFailed] = useState(false);
  const [permanent, setPermanent] = useState<DecisionValues | null>(null);
  const [doneLog, setDoneLog] = useState<string | null>(null);
  const [leaveTo, setLeaveTo] = useState<string | null>(null);
  const [allCases, setAllCases] = useState(false);
  const [allServers, setAllServers] = useState(false);

  const current = useRef(state);
  useEffect(() => {
    current.current = state;
  });
  const receiptShown = doneLog !== null;
  useEffect(() => {
    if (receiptShown) return;
    return registerDraft(draftKey, () =>
      current.current.action ? current.current : null,
    );
  }, [draftKey, receiptShown]);

  // C-46 a11y: the page opens with the focus on its title.
  useEffect(() => title.current?.focus(), []);

  const reload = () =>
    queryClient.fetchQuery({
      queryKey: userKeys.detail(user.id),
      queryFn: () => adminUsers.detail(user.id),
      staleTime: 0,
    });

  const refreshLists = () =>
    Promise.all([
      queryClient.invalidateQueries({ queryKey: [...userKeys.all, 'list'] }),
      queryClient.invalidateQueries({ queryKey: reportKeys.all }),
    ]);

  const mutation = useMutation({
    mutationFn: (r: UserActionRequest) => send(user.id, r),
    onSuccess: (r) => {
      queryClient.setQueryData(userKeys.detail(user.id), r.user);
      setDoneLog(r.log_id);
      void refreshLists();
    },
    onError: async (e) => {
      // AC5: changed since the admin looked; nothing was done. Read again, keep the choices.
      if (isCode(e, ErrorCode.AdminSubjectChanged)) {
        const seen = seenOf(user);
        const now = await reload().catch(() => null);
        if (!now) return setFailed(true);
        void refreshLists();
        if (!now.deleted) setNotice(changedNotice(seen, now, admin.id));
        return;
      }
      if (isCode(e, ErrorCode.NotFound)) {
        await reload().catch(() => null);
        return;
      }
      setFailed(true);
    },
    onSettled: () => setPermanent(null),
  });
  const submitting = mutation.isPending;

  // After a 40910 the choices stay unless the action is no longer offered or is greyed out.
  const actions = userActions(user);
  const chosen = actions.find((a) => a.id === state.action);
  if (state.action && (!chosen || chosen.disabledReason))
    setState({ ...state, action: null });

  const confirm = (values: DecisionValues) => {
    setFailed(false);
    setNotice(null);
    mutation.mutate(userRequest(user, values));
  };

  const dirty = !receiptShown && !!(state.message.trim() || state.note.trim());
  const leave = (to: string) =>
    void navigate(to, { state: { from: here } satisfies UserLinkState });
  // Q13: BackLink and every link in the page ask before dropping typed text; the browser's own
  // Back, reload and closing the tab do not.
  const guard = (e: MouseEvent) => {
    if (!dirty || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0)
      return;
    const a = (e.target as Element).closest('a[href]');
    const href = a?.getAttribute('href');
    if (!href?.startsWith('/')) return;
    e.preventDefault();
    setLeaveTo(href);
  };

  const done = doneLog ? user.history.find((h) => h.id === doneLog) : undefined;
  const receipt: ReceiptProps | undefined = done && {
    sentence: userReceiptSentence(
      done.admin?.name ?? admin.display_name,
      u,
      done,
    ),
    facts: [
      { label: 'Lúc', value: formatDateTimeCell(done.at), mono: true },
      ...(done.action === 'USER_UNSUSPEND'
        ? []
        : [
            {
              label: 'Lý do',
              value: done.reason ? REASON_LABEL[done.reason] : undefined,
            },
            {
              label: 'Lời nhắn',
              value: done.message ? `“${done.message}”` : undefined,
            },
          ]),
      {
        label: 'Ghi chú',
        value: done.note && <NoteText note={done.note} />,
      },
    ],
    logHref: `/audit-logs?entry=${done.id}`,
    next: (
      <Button
        variant="secondary"
        size="M"
        block
        onClick={() => {
          setDoneLog(null);
          setState(fresh());
        }}
      >
        Hành động khác
      </Button>
    ),
  };

  const confirmButton = userConfirmLabel(u, state);
  const cases = allCases
    ? user.open_reports
    : user.open_reports.slice(0, FIRST);
  const servers = allServers ? user.servers : user.servers.slice(0, FIRST);
  const casesNote = openCasesNote(user, state.action);
  const pending = pendingNote(user);

  const info: ReactNode[] = [];
  if (notice)
    info.push(
      <DecisionInfo
        key="notice"
        icon={notice.warning ? TriangleAlert : undefined}
        tone={notice.warning ? 'warning' : undefined}
      >
        {notice.text}
      </DecisionInfo>,
    );
  if (pending)
    info.push(
      <DecisionInfo key="pending" icon={Clock}>
        {pending}
      </DecisionInfo>,
    );
  if (casesNote)
    info.push(<DecisionInfo key="cases">{casesNote}</DecisionInfo>);
  if (state.action === 'unsuspend')
    unlockNote(user).forEach((line, i) =>
      info.push(<DecisionInfo key={`unlock${i}`}>{line}</DecisionInfo>),
    );
  if (showRestored)
    info.push(
      <DecisionInfo key="restored" icon={History}>
        Đã khôi phục lựa chọn bạn đang làm dở trước khi phiên đăng nhập kết
        thúc.
      </DecisionInfo>,
    );

  return (
    <div className={styles.page} onClickCapture={guard}>
      <DetailHeader
        back={{ to: back, label: 'Người dùng' }}
        leading={<Avatar name={u} size={40} src={user.avatar?.['256']} />}
        title={u}
        titleRef={title}
      />
      <KeyValueStrip items={strip(user)} />

      <div className={styles.columns}>
        <div className={styles.main}>
          <section className={styles.section}>
            <h2 className={styles.h2}>
              Báo cáo đang chờ
              {user.open_reports.length > 0 && ` (${user.open_reports.length})`}
            </h2>
            {user.open_reports.length === 0 ? (
              <p className={own.empty}>Không có việc nào đang chờ.</p>
            ) : (
              <DataTable
                caption={`Báo cáo đang chờ về ${u}`}
                columns={USER_CASE_COLUMNS}
                rows={cases}
                rowKey={(r) => String(r.case_no)}
                rowHref={(r) => `/reports/${r.case_no}`}
                rowState={() => ({ from: here })}
              />
            )}
            <More
              left={user.open_reports.length - cases.length}
              noun="việc"
              onClick={() => setAllCases(true)}
            />
            {user.handled_reports > 0 && (
              <Link
                to={`/reports?tab=handled&subject=${user.id}`}
                className={`${styles.link} ${own.handledLink}`}
              >
                Xem {user.handled_reports} việc đã xử lý về {u} ›
              </Link>
            )}
          </section>

          <HistorySection history={user.history} />

          <section className={styles.section}>
            <h2 className={styles.h2}>Hồ sơ</h2>
            <p className={styles.sectionNote}>
              {user.profile_updated_at
                ? `Bản hiện tại, sửa lần cuối ${formatDateTimeText(user.profile_updated_at)}.`
                : 'Bản hiện tại, chưa sửa từ khi tạo tài khoản.'}
            </p>
            <div className={own.profile}>
              <Avatar
                name={user.display_name ?? u}
                size={48}
                src={user.avatar?.['256']}
              />
              <div className={own.profileText}>
                <p className={own.displayName}>{user.display_name ?? u}</p>
                {user.bio ? (
                  <p className={own.bio}>{user.bio}</p>
                ) : (
                  <p className={own.noBio}>Chưa viết giới thiệu</p>
                )}
              </div>
            </div>
          </section>

          <section className={styles.section}>
            <h2 className={styles.h2}>Server ({user.servers.length})</h2>
            {user.servers.length === 0 ? (
              <p className={own.empty}>Chưa ở server nào.</p>
            ) : (
              <DataTable
                caption={`Server của ${u}`}
                columns={SERVER_COLUMNS}
                rows={servers}
                rowKey={(s) => s.id}
                rowHref={(s) => `/servers/${s.id}`}
                rowState={() => ({ from: here })}
              />
            )}
            <More
              left={user.servers.length - servers.length}
              noun="server"
              onClick={() => setAllServers(true)}
            />
          </section>
        </div>

        <div className={styles.aside}>
          <DecisionPanel
            actions={actions}
            state={state}
            onChange={(s) => {
              if (s.action !== state.action) setShowRestored(false);
              setState(s);
            }}
            onConfirm={(values) => {
              if (
                values.action === 'suspend' &&
                values.duration === 'permanent'
              )
                return setPermanent(values);
              confirm(values);
            }}
            confirm={{
              label: confirmButton.label,
              tone: confirmButton.tone,
              ...(confirmButton.unlock && { icon: LockOpen }),
            }}
            text={{
              reason: `Lý do ${u} sẽ thấy`,
              missingReason: `Chọn lý do ${u} sẽ thấy`,
              message: `Lời nhắn cho ${u} (không bắt buộc)`,
              messagePlaceholder: `${u} sẽ thấy lời nhắn này dưới dòng lý do`,
            }}
            durations={DURATIONS}
            reasons={REASONS}
            info={info.length > 0 && info}
            submitting={submitting}
            error={failed}
            receipt={receipt}
          />
        </div>
      </div>

      {permanent && (
        <AdminDialog
          title={`Khóa vĩnh viễn ${u}?`}
          confirm={{ label: 'Khóa vĩnh viễn', tone: 'danger', icon: Ban }}
          submitting={submitting}
          onConfirm={() => confirm(permanent)}
          onClose={() => setPermanent(null)}
        >
          <p>{u} không đăng nhập được nữa cho tới khi admin mở khóa.</p>
          {ownerSentence(u, user.owned_servers) && (
            <p>{ownerSentence(u, user.owned_servers)}</p>
          )}
        </AdminDialog>
      )}

      {leaveTo !== null && (
        <AdminDialog
          variant="discard"
          title="Bỏ lời nhắn đang viết?"
          confirm={{ label: 'Bỏ và rời trang', tone: 'primary' }}
          cancelLabel="Ở lại"
          onConfirm={() => {
            const to = leaveTo;
            setLeaveTo(null);
            leave(to);
          }}
          onClose={() => setLeaveTo(null)}
        >
          <p>Lời nhắn và ghi chú bạn đã gõ cho {u} sẽ mất.</p>
        </AdminDialog>
      )}
    </div>
  );
}

// `deleted-account` (Q12): only the admin actions are kept.
export function DeletedUserView({
  user,
  back,
}: {
  user: Extract<AdminUserDetail, { deleted: true }>;
  back: string;
}) {
  const title = useRef<HTMLHeadingElement>(null);
  useEffect(() => title.current?.focus(), []);
  return (
    <div className={styles.page}>
      <DetailHeader
        back={{ to: back, label: 'Người dùng' }}
        leading={<Avatar name={null} size={40} />}
        title="Tài khoản đã bị xóa"
        titleRef={title}
      />
      <KeyValueStrip
        items={[
          {
            label: 'Trạng thái',
            value: user.deleted_at
              ? `Đã xóa ngày ${formatDate(user.deleted_at)}`
              : 'Đã xóa',
            sub:
              user.deletion_requested_at &&
              `Yêu cầu xóa ngày ${formatDate(user.deletion_requested_at)}`,
          },
        ]}
      />
      <div className={styles.columns}>
        <div className={styles.main}>
          <HistorySection history={user.history} />
        </div>
        <div className={styles.aside}>
          <p className={own.deletedNote}>
            <Trash2 size={16} aria-hidden />
            Tài khoản này đã bị xóa hẳn. Hồ sơ và email không còn; chỉ giữ các
            lần admin xử lý.
          </p>
        </div>
      </div>
    </div>
  );
}
