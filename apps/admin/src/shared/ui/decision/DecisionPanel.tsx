import { Circle, CircleDot, OctagonX, type LucideIcon } from 'lucide-react';
import {
  useId,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { Button } from '../Button';
import { FormMessage } from '../FormMessage';
import { Checkbox } from '../inputs/Checkbox';
import { SegmentFilter, type SegmentOption } from '../inputs/SegmentFilter';
import { SelectField, type SelectOption } from '../inputs/SelectField';
import { TextArea } from '../inputs/TextArea';
import styles from './DecisionPanel.module.css';
import { Receipt, type ReceiptProps } from './Receipt';
import {
  decide,
  MESSAGE_MAX,
  NOTE_MAX,
  type DecisionAction,
  type DecisionState,
  type DecisionValues,
} from './decisionState';

export type ConfirmButton = {
  label: string; // says the whole consequence, e.g. "Khóa khanh.le 7 ngày và xóa tin"
  tone: 'primary' | 'danger';
  icon?: LucideIcon;
};

// C-50 DecisionPanel. The page owns the state (so it can keep and restore a draft, spec W4) and
// the call; the panel draws the groups of the chosen action and checks the reason before sending.
export function DecisionPanel({
  actions,
  state,
  onChange,
  onConfirm,
  confirm,
  text,
  durations = [],
  reasons = [],
  subject,
  info,
  durationNote,
  submitting = false,
  error = false,
  notice,
  receipt,
  children,
}: {
  actions: DecisionAction[];
  state: DecisionState;
  onChange: (state: DecisionState) => void;
  onConfirm: (values: DecisionValues) => void;
  // Ignored until an action is chosen ("Chọn một hành động").
  confirm: ConfirmButton;
  text: {
    reason: string; // "Lý do khanh.le sẽ thấy"
    missingReason: string; // "Chọn lý do khanh.le sẽ thấy"
    message: string; // "Lời nhắn cho khanh.le (không bắt buộc)"
    messagePlaceholder: string; // "khanh.le sẽ thấy lời nhắn này dưới dòng lý do"
    deleteMessage?: string; // "Xóa luôn tin bị báo cáo"
  };
  durations?: SegmentOption[];
  reasons?: SelectOption[];
  subject?: ReactNode; // C-49 SubjectCard (W1 only)
  info?: ReactNode; // `DP info`, under the actions
  durationNote?: ReactNode; // `already-suspended`
  submitting?: boolean;
  error?: boolean;
  // A neutral line above the button (W1 `40909`: "Có 1 báo cáo mới về việc này…").
  notice?: ReactNode;
  // Once handled: the groups go and C-50 `Receipt` takes their place.
  receipt?: ReceiptProps;
  // In place of the actions when there is nothing to choose (pending deletion, W2 Q11).
  children?: ReactNode;
}) {
  const reasonField = useRef<HTMLButtonElement>(null);
  // C-50 Luật: focus moves to "Sang việc" after confirming here, not when the page opens on a
  // case already handled.
  const [openedHandled] = useState(() => !!receipt);
  const chosen = actions.find((a) => a.id === state.action);
  const has = (field: DecisionAction['fields'][number]) =>
    chosen?.fields.includes(field) ?? false;
  const set = <K extends Parameters<typeof decide.set>[1]>(
    field: K,
    value: DecisionState[K],
  ) => onChange(decide.set(state, field, value));

  const submit = () => {
    if (submitting) return;
    const result = decide.confirm(state, actions);
    if (result.ok) return onConfirm(result.values);
    if (result.state !== state) onChange(result.state);
    if (result.state.missingReason) reasonField.current?.focus();
  };

  // The live region stays mounted so the receipt sentence is read when it arrives (C-50 a11y).
  const live = (
    <p className={styles.live} aria-live="polite">
      {receipt?.sentence}
    </p>
  );

  if (receipt)
    return (
      <section className={styles.panel} aria-label="Quyết định">
        {live}
        <div className={styles.scroll}>
          {subject}
          <Receipt {...receipt} takeFocus={!openedHandled} />
        </div>
      </section>
    );

  return (
    <section className={styles.panel} aria-label="Quyết định">
      {live}
      <div className={styles.scroll}>
        {subject}
        {children ?? (
          <ActionGroup
            actions={actions}
            value={state.action}
            disabled={submitting}
            onChange={(id) => onChange(decide.choose(state, id))}
          />
        )}
        {info}
        {has('duration') && (
          <div className={styles.group}>
            <span className={styles.groupLabel} aria-hidden>
              Thời hạn khóa
            </span>
            <SegmentFilter
              label="Thời hạn khóa"
              options={durations}
              value={state.duration}
              onChange={(v) => set('duration', v)}
              block
              disabled={submitting}
            />
            {durationNote}
          </div>
        )}
        {has('reason') && (
          <SelectField
            ref={reasonField}
            label={text.reason}
            options={reasons}
            value={state.reason}
            onChange={(v) => set('reason', v)}
            placeholder="Chọn lý do"
            error={state.missingReason ? text.missingReason : undefined}
            disabled={submitting}
          />
        )}
        {has('deleteMessage') && text.deleteMessage && (
          <Checkbox
            label={text.deleteMessage}
            checked={state.deleteMessage}
            onChange={(v) => set('deleteMessage', v)}
            disabled={submitting}
          />
        )}
        {has('message') && (
          <TextArea
            label={text.message}
            value={state.message}
            onChange={(v) => set('message', v)}
            max={MESSAGE_MAX}
            placeholder={text.messagePlaceholder}
            disabled={submitting}
          />
        )}
        {has('note') && (
          <TextArea
            label="Ghi chú nội bộ (chỉ admin thấy)"
            value={state.note}
            onChange={(v) => set('note', v)}
            max={NOTE_MAX}
            placeholder="Không bắt buộc"
            disabled={submitting}
          />
        )}
      </div>

      <div className={styles.foot}>
        {notice}
        {error && (
          <FormMessage icon={OctagonX} tone="danger">
            Chưa xử lý được. Thử lại.
          </FormMessage>
        )}
        {chosen ? (
          <Button
            variant={confirm.tone}
            size="M"
            block
            loading={submitting}
            onClick={submit}
          >
            {confirm.icon && <confirm.icon size={18} aria-hidden />}
            {confirm.label}
          </Button>
        ) : (
          <Button size="M" block disabled>
            Chọn một hành động
          </Button>
        )}
      </div>
    </section>
  );
}

// C-50 ActionOption group: a radiogroup "Hành động"; arrows move and choose, skipping the
// disabled ones (W1 `pending-deletion`).
function ActionGroup({
  actions,
  value,
  disabled,
  onChange,
}: {
  actions: DecisionAction[];
  value: string | null;
  disabled: boolean;
  onChange: (id: string) => void;
}) {
  const id = useId();
  const group = useRef<HTMLDivElement>(null);
  const enabled = actions.filter((a) => !a.disabledReason);
  const tabStop = enabled.find((a) => a.id === value) ?? enabled[0];

  const onKey = (event: KeyboardEvent) => {
    const step = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[
      event.key
    ];
    if (!step || enabled.length === 0) return;
    event.preventDefault();
    const at = enabled.findIndex((a) => a.id === value);
    const next =
      enabled[
        at === -1
          ? step > 0
            ? 0
            : enabled.length - 1
          : (at + step + enabled.length) % enabled.length
      ]!;
    onChange(next.id);
    group.current
      ?.querySelector<HTMLElement>(`[data-action="${next.id}"]`)
      ?.focus();
  };

  return (
    <div className={styles.group}>
      <span className={styles.groupLabel} id={`${id}-label`}>
        Hành động
      </span>
      <div
        ref={group}
        role="radiogroup"
        aria-labelledby={`${id}-label`}
        className={styles.options}
        onKeyDown={onKey}
      >
        {actions.map((action) => {
          const checked = action.id === value;
          const Icon = checked ? CircleDot : Circle;
          return (
            <button
              key={action.id}
              type="button"
              role="radio"
              data-action={action.id}
              aria-checked={checked}
              aria-describedby={
                action.disabledReason || action.note
                  ? `${id}-${action.id}-why`
                  : undefined
              }
              tabIndex={action === tabStop ? 0 : -1}
              disabled={disabled || !!action.disabledReason}
              className={styles.option}
              onClick={() => onChange(action.id)}
            >
              <span className={styles.optionRow}>
                <Icon size={18} aria-hidden className={styles.radio} />
                {action.label}
              </span>
              {(action.disabledReason ?? action.note) && (
                <span
                  id={`${id}-${action.id}-why`}
                  className={styles.optionWhy}
                >
                  {action.disabledReason ?? action.note}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
