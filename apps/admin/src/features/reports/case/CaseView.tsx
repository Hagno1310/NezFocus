import {
  ErrorCode,
  type AdminReportActionRequest,
  type AdminReportDetail,
  type ReportReason,
} from '@nezfocus/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import {
  ArrowRight,
  Ban,
  CircleCheck,
  CircleDashed,
  ClockAlert,
  History,
  Info,
  TriangleAlert,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { ApiError } from '../../../data/api/client';
import { adminReports } from '../../../data/repositories';
import {
  actionRequest,
  caseActions,
  confirmLabel,
  DURATION_LABEL,
  durationNote,
  listText,
  messageExists,
  nextCase,
  noteParts,
  receiptFacts,
  receiptSentence,
  subjectName,
} from '../../../domain/reports/caseText';
import { REASON_LABEL } from '../../../domain/reports/reportText';
import { Button } from '../../../shared/ui/Button';
import { DecisionPanel } from '../../../shared/ui/decision/DecisionPanel';
import {
  initialDecision,
  type DecisionState,
  type DecisionValues,
} from '../../../shared/ui/decision/decisionState';
import {
  DecisionInfo,
  type ReceiptProps,
} from '../../../shared/ui/decision/Receipt';
import { AdminDialog } from '../../../shared/ui/dialog/AdminDialog';
import { KeyValueStrip } from '../../../shared/ui/page/KeyValueStrip';
import {
  CasePager,
  ChipStatus,
  DetailHeader,
} from '../../../shared/ui/page/PageHeader';
import { useNow } from '../../../shared/useNow';
import { registerDraft, takeDraft } from '../../session/drafts';
import { useSession } from '../../session/session';
import type { CaseLinkState } from '../ReportsQueuePage';
import { reportKeys } from '../reportQueries';
import styles from './CasePage.module.css';
import { caseStrip, reportersNote } from './caseStrip';
import { evidenceNote, MessageEvidenceFrame } from './EvidenceFrame';
import { ReportList } from './ReportList';
import { SubjectCard } from './SubjectCard';

const DURATIONS = (['1d', '7d', '30d', 'permanent'] as const).map((value) => ({
  value,
  label: DURATION_LABEL[value],
}));
const REASONS = (Object.keys(REASON_LABEL) as ReportReason[]).map((value) => ({
  value,
  label: REASON_LABEL[value],
}));

// 40001 field codes that mean "the case changed under you" rather than a broken request.
const STALE = new Set([
  'MESSAGE_DELETED',
  'ACCOUNT_PENDING_DELETION',
  'ACCOUNT_DELETED',
  'SERVER_REMOVED',
]);

const isCode = (e: unknown, code: number) =>
  e instanceof ApiError && e.code === code;

function statusChip(d: AdminReportDetail) {
  if (d.status === 'handled')
    return (
      <ChipStatus icon={CircleCheck} iconClass={styles.success}>
        Đã xử lý
      </ChipStatus>
    );
  return d.overdue ? (
    <ChipStatus icon={ClockAlert} iconClass={styles.warning}>
      Quá 24 giờ
    </ChipStatus>
  ) : (
    <ChipStatus icon={CircleDashed}>Đang chờ</ChipStatus>
  );
}

function NoteText({ note }: { note: string }) {
  return (
    <>
      {noteParts(note).map((part, i) =>
        part.caseNo ? (
          <Link key={i} to={`/reports/${part.caseNo}`} className={styles.link}>
            {part.text}
          </Link>
        ) : (
          <span key={i}>{part.text}</span>
        ),
      )}
    </>
  );
}

export function CaseView({
  detail,
  from,
  queue,
}: {
  detail: AdminReportDetail;
  from: string;
  queue?: number[];
}) {
  const { admin } = useSession();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const now = useNow();
  const title = useRef<HTMLHeadingElement>(null);
  const caseNo = detail.case_no;
  const draftKey = `report:${caseNo}`;
  const u = subjectName(detail);

  // REQ-ADMIN-01: a draft kept when the session ended comes back for the same admin only.
  const [restored] = useState(() =>
    takeDraft<DecisionState>(draftKey, admin.id),
  );
  const [state, setState] = useState<DecisionState>(
    () =>
      restored ??
      initialDecision({
        reason: detail.reports[0]?.reason ?? null, // REQ-SAFE-02: the first report's reason
        duration: '7d', // #34 C14
        deleteMessage: messageExists(detail),
      }),
  );
  const [showRestored, setShowRestored] = useState(!!restored);
  const [notice, setNotice] = useState<string | null>(null);
  const [newFrom, setNewFrom] = useState<number>();
  const [conflict, setConflict] = useState<'other' | 'self' | null>(null);
  const [failed, setFailed] = useState(false);
  const [permanent, setPermanent] = useState<DecisionValues | null>(null);
  const [leaveTo, setLeaveTo] = useState<number | null>(null);

  const current = useRef(state);
  useEffect(() => {
    current.current = state;
  });
  const handled = detail.status === 'handled';
  useEffect(() => {
    if (handled) return;
    return registerDraft(draftKey, () =>
      current.current.action ? current.current : null,
    );
  }, [draftKey, handled]);

  // C-46 a11y: the page opens with the focus on its title.
  useEffect(() => title.current?.focus(), []);

  const reload = () =>
    queryClient.fetchQuery({
      queryKey: reportKeys.detail(caseNo),
      queryFn: () => adminReports.detail(caseNo),
      staleTime: 0,
    });

  const done = () =>
    Promise.all(
      (['list', 'case-nos', 'counts'] as const).map((part) =>
        queryClient.invalidateQueries({
          queryKey: [...reportKeys.all, part],
        }),
      ),
    );

  const mutation = useMutation({
    mutationFn: (body: AdminReportActionRequest) =>
      adminReports.act(caseNo, body),
    onSuccess: (closed) => {
      queryClient.setQueryData(reportKeys.detail(caseNo), closed);
      void done();
    },
    onError: async (e) => {
      // 40901: someone closed it first (CR-29 A10: read the case again for their receipt).
      if (isCode(e, ErrorCode.Conflict)) {
        const fresh = await reload().catch(() => null);
        if (!fresh?.receipt) return setFailed(true);
        const mine =
          fresh.receipt.by.kind === 'admin' && fresh.receipt.by.id === admin.id;
        setConflict(mine ? 'self' : 'other');
        void done();
        return;
      }
      const field =
        e instanceof ApiError ? e.body?.errors?.action?.[0]?.code : undefined;
      // 40909 (CR-29 A9), or the message / account changed: nothing was done; look again.
      if (
        isCode(e, ErrorCode.ReportTargetChanged) ||
        (field !== undefined && STALE.has(field))
      ) {
        const fresh = await reload().catch(() => null);
        if (!fresh) return setFailed(true);
        const added = fresh.report_count - detail.report_count;
        const goneNow = messageExists(detail) && !messageExists(fresh);
        if (added > 0) setNewFrom(detail.report_count);
        setNotice(
          goneNow
            ? 'Tin vừa bị xóa trước khi bạn xác nhận. Chọn lại hành động.'
            : `Có ${Math.max(added, 1)} báo cáo mới về việc này. Xem lại trước khi xác nhận.`,
        );
        return;
      }
      setFailed(true);
    },
    onSettled: () => setPermanent(null),
  });
  const submitting = mutation.isPending;

  // After a 40909 the choices stay unless the action is now greyed out.
  const actions = caseActions(detail);
  const greyed = !!actions.find((a) => a.id === state.action)?.disabledReason;
  const boxGone = state.deleteMessage && !messageExists(detail);
  if (greyed || boxGone)
    setState({
      ...state,
      ...(greyed && { action: null }),
      ...(boxGone && { deleteMessage: false }),
    });

  const send = (values: DecisionValues) => {
    setFailed(false);
    setNotice(null);
    mutation.mutate(actionRequest(detail, values));
  };

  const at = queue?.indexOf(caseNo) ?? -1;
  const dirty = !handled && !!(state.message.trim() || state.note.trim());
  const go = (to: number, force = false) => {
    if (dirty && !force) return setLeaveTo(to);
    void navigate(`/reports/${to}`, {
      state: { from, queue } satisfies CaseLinkState,
    });
  };

  const next = nextCase(queue, caseNo);
  const receipt: ReceiptProps | undefined = detail.receipt
    ? (() => {
        const r = detail.receipt;
        const facts = receiptFacts(r);
        const mine = r.by.kind === 'admin' && r.by.id === admin.id;
        return {
          sentence: receiptSentence(detail, r),
          byOther: !mine,
          facts:
            r.by.kind === 'admin'
              ? [
                  { label: 'Lúc', value: facts.at, mono: true },
                  { label: 'Lý do', value: facts.reason },
                  { label: 'Lời nhắn', value: facts.message },
                  {
                    label: 'Ghi chú',
                    value: facts.note && <NoteText note={facts.note} />,
                  },
                ]
              : [{ label: 'Lúc', value: facts.at, mono: true }],
          line:
            conflict === 'other'
              ? 'Việc đã được xử lý trước khi bạn xác nhận.'
              : conflict === 'self'
                ? 'Bạn đã xử lý việc này ở tab khác.'
                : undefined,
          logHref: r.audit_log_id
            ? `/audit-logs?entry=${r.audit_log_id}`
            : undefined,
          next:
            next === undefined ? undefined : next === null ? (
              <Button
                variant="secondary"
                size="M"
                block
                onClick={() => void navigate(from)}
              >
                Về hàng đợi
              </Button>
            ) : (
              <Button size="M" block onClick={() => go(next)}>
                <ArrowRight size={18} aria-hidden />
                Sang việc #{next}
              </Button>
            ),
        };
      })()
    : undefined;

  const note = durationNote(detail.subject_account, state.duration, now);
  const owned = detail.subject_account?.owned_servers ?? [];

  return (
    <div className={styles.page}>
      <DetailHeader
        back={{ to: from, label: 'Hàng đợi' }}
        pager={
          at >= 0 &&
          queue && (
            <CasePager
              index={at + 1}
              total={queue.length}
              disabled={submitting}
              onPrev={() => go(queue[at - 1]!)}
              onNext={() => go(queue[at + 1]!)}
            />
          )
        }
        code={`#${caseNo}`}
        title={
          detail.target_type === 'server'
            ? `Server ${detail.place.kind === 'server' ? detail.place.server_name : ''}`
            : detail.target_type === 'message'
              ? `Tin nhắn của ${u}`
              : `Hồ sơ của ${u}`
        }
        status={statusChip(detail)}
        titleRef={title}
      />
      <KeyValueStrip items={caseStrip(detail)} />

      <div className={styles.columns}>
        <div className={styles.main}>
          <section className={styles.section}>
            <h2 className={styles.h2}>Bằng chứng</h2>
            {detail.evidence.kind === 'message' && (
              <>
                <p className={styles.sectionNote}>
                  {evidenceNote(detail.evidence)}
                </p>
                <MessageEvidenceFrame
                  evidence={detail.evidence}
                  deleted={!messageExists(detail)}
                />
              </>
            )}
          </section>
          <section className={styles.section}>
            <h2 className={styles.h2}>Báo cáo</h2>
            <p className={styles.sectionNote}>{reportersNote(detail)}</p>
            <ReportList reports={detail.reports} newFrom={newFrom} />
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
            onConfirm={(values) =>
              values.action === 'suspend' && values.duration === 'permanent'
                ? setPermanent(values)
                : send(values)
            }
            confirm={confirmLabel(detail, state)}
            text={{
              reason: `Lý do ${u} sẽ thấy`,
              missingReason: `Chọn lý do ${u} sẽ thấy`,
              message: `Lời nhắn cho ${u} (không bắt buộc)`,
              messagePlaceholder: `${u} sẽ thấy lời nhắn này dưới dòng lý do`,
              deleteMessage: 'Xóa luôn tin bị báo cáo',
            }}
            durations={DURATIONS}
            reasons={REASONS}
            subject={<SubjectCard detail={detail} now={now} />}
            info={
              showRestored && (
                <DecisionInfo icon={History}>
                  Đã khôi phục lựa chọn bạn đang làm dở trước khi phiên đăng
                  nhập kết thúc.
                </DecisionInfo>
              )
            }
            durationNote={
              note && (
                <DecisionInfo
                  icon={note.tone === 'warning' ? TriangleAlert : Info}
                  tone={note.tone === 'warning' ? 'warning' : undefined}
                >
                  {note.text}
                </DecisionInfo>
              )
            }
            notice={notice && <DecisionInfo>{notice}</DecisionInfo>}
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
          onConfirm={() => send(permanent)}
          onClose={() => setPermanent(null)}
        >
          <p>{u} không đăng nhập được nữa cho tới khi admin mở khóa.</p>
          {owned.length > 0 && (
            <p>
              {u} là Owner của {listText(owned.map((s) => s.name))}. Quyền Owner
              tự chuyển cho thành viên có vai trò cao nhất, và không trả lại khi
              mở khóa.
            </p>
          )}
          {permanent.deleteMessage && messageExists(detail) && (
            <p>Tin bị báo cáo cũng bị xóa.</p>
          )}
        </AdminDialog>
      )}

      {leaveTo !== null && (
        <AdminDialog
          variant="discard"
          title="Bỏ lời nhắn đang viết?"
          confirm={{ label: 'Bỏ và sang việc', tone: 'primary' }}
          cancelLabel="Ở lại"
          onConfirm={() => {
            const to = leaveTo;
            setLeaveTo(null);
            go(to, true);
          }}
          onClose={() => setLeaveTo(null)}
        >
          <p>Lời nhắn và ghi chú bạn đã gõ cho #{caseNo} sẽ mất.</p>
        </AdminDialog>
      )}
    </div>
  );
}
