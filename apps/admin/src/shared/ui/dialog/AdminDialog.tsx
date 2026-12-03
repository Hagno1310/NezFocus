import { OctagonX, type LucideIcon } from 'lucide-react';
import {
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { createPortal } from 'react-dom';
import { useBlocker } from 'react-router';
import { Button } from '../Button';
import { FormMessage } from '../FormMessage';
import styles from './AdminDialog.module.css';
import { typedNameMatches } from './typeName';

const FOCUSABLE =
  'a[href], button:not(:disabled), input:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

// C-53 AdminDialog: asks again before something that cannot be undone (`confirm`, `type-name`),
// or before dropping unsent text (`discard`). Render it only while open.
export function AdminDialog({
  variant = 'confirm',
  title,
  children,
  confirm,
  cancelLabel = 'Hủy',
  name,
  nameError,
  onConfirm,
  onClose,
  submitting = false,
  error = false,
}: {
  variant?: 'confirm' | 'type-name' | 'discard';
  title: string;
  children: ReactNode; // one <p> per consequence
  confirm: { label: string; tone: 'primary' | 'danger'; icon?: LucideIcon };
  cancelLabel?: string; // `discard`: "Ở lại"
  name?: string; // `type-name`: the server name to type
  // `type-name`: the server was renamed meanwhile (`40910`); stays, with the old text, until
  // the new name is typed.
  nameError?: string;
  onConfirm: () => void;
  onClose: () => void;
  submitting?: boolean;
  error?: boolean;
}) {
  const id = useId();
  const scrim = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const cancel = useRef<HTMLButtonElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [typed, setTyped] = useState('');
  const ready = variant !== 'type-name' || typedNameMatches(typed, name ?? '');
  const badName = variant === 'type-name' && !!nameError && !ready;

  const close = () => {
    if (!submitting) onClose();
  };
  const submit = () => {
    if (ready && !submitting) onConfirm();
  };

  // C-53 Luật: focus on "Hủy" (or the field), and back on the opener once closed. The rest of
  // the page goes inert meanwhile, so nothing there can take the focus or be read out.
  useLayoutEffect(() => {
    const opener = document.activeElement as HTMLElement | null;
    const page = [...document.body.children].filter(
      (el) => el !== scrim.current && !el.hasAttribute('inert'),
    );
    for (const el of page) el.setAttribute('inert', '');
    (variant === 'type-name' ? input.current : cancel.current)?.focus();
    return () => {
      for (const el of page) el.removeAttribute('inert');
      opener?.focus();
    };
  }, [variant]);

  // C-53 Luật: the browser's Back closes the dialog before leaving the page.
  const blocker = useBlocker(({ historyAction }) => historyAction === 'POP');
  useEffect(() => {
    if (blocker.state !== 'blocked') return;
    blocker.reset();
    close();
  });

  const onKey = (event: KeyboardEvent) => {
    if (event.key === 'Escape') {
      event.stopPropagation();
      close();
      return;
    }
    if (event.key !== 'Tab') return;
    const items = Array.from(
      box.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [],
    );
    if (items.length === 0) return;
    const first = items[0]!;
    const last = items[items.length - 1]!;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return createPortal(
    <div
      ref={scrim}
      className={styles.scrim}
      onMouseDown={(e) => e.target === e.currentTarget && close()}
    >
      <div
        ref={box}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
        aria-describedby={`${id}-body`}
        className={styles.dialog}
        onKeyDown={onKey}
      >
        <h2 id={`${id}-title`} className={styles.title}>
          {title}
        </h2>
        <div id={`${id}-body`} className={styles.body}>
          {children}
        </div>
        {variant === 'type-name' && (
          <div className={styles.field}>
            <label htmlFor={`${id}-name`} className={styles.label}>
              Gõ tên server để xác nhận
            </label>
            <input
              ref={input}
              id={`${id}-name`}
              className={styles.input}
              value={typed}
              placeholder={name}
              autoComplete="off"
              spellCheck={false}
              disabled={submitting}
              aria-invalid={badName || undefined}
              aria-describedby={badName ? `${id}-name-error` : undefined}
              onChange={(e) => setTyped(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  submit();
                }
              }}
            />
            {badName && (
              <span id={`${id}-name-error`} className={styles.nameError}>
                {nameError}
              </span>
            )}
          </div>
        )}
        {error && (
          <FormMessage icon={OctagonX} tone="danger">
            Chưa xử lý được. Thử lại.
          </FormMessage>
        )}
        <div className={styles.actions}>
          <Button
            ref={cancel}
            variant="secondary"
            size="S"
            disabled={submitting}
            onClick={close}
          >
            {cancelLabel}
          </Button>
          <Button
            variant={confirm.tone}
            size="S"
            disabled={!ready}
            loading={submitting}
            onClick={submit}
          >
            {confirm.icon && <confirm.icon size={18} aria-hidden />}
            {confirm.label}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
