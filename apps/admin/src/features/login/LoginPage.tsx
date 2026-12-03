import type { AdminSessionEndReason } from '@nezfocus/shared';
import { Email } from '@nezfocus/shared';
import { useQueryClient } from '@tanstack/react-query';
import {
  ArrowBigUp,
  Clock3,
  KeyRound,
  LogOut,
  OctagonX,
  WifiOff,
  type LucideIcon,
} from 'lucide-react';
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from 'react';
import { Navigate, useSearchParams } from 'react-router';
import { adminAuth } from '../../data/repositories';
import { Brand } from '../../shared/ui/Brand';
import { Button } from '../../shared/ui/Button';
import { FormMessage } from '../../shared/ui/FormMessage';
import { TextField } from '../../shared/ui/TextField';
import { BootErrorScreen, BootScreen, useBootPhase } from '../session/boot';
import { discardDraftsNotOf } from '../session/drafts';
import { clearLoginNotice, readLoginNotice } from '../session/loginNotice';
import { safeNext } from '../session/next';
import {
  crossTab,
  refetchSession,
  SESSION_KEY,
  useSessionQuery,
} from '../session/session';
import { usePageTitle } from '../shell/usePageTitle';
import {
  failureOf,
  retryMessage,
  validateLogin,
  type FieldErrors,
  type LoginFailure,
} from './loginForm';
import styles from './LoginPage.module.css';

// Spec W4 › Phiên đăng nhập kết thúc: icon, tone and sentence per reason.
const NOTICE: Record<
  AdminSessionEndReason,
  { icon: LucideIcon; danger?: boolean; text: string }
> = {
  expired: {
    icon: Clock3,
    text: 'Phiên đăng nhập đã hết hạn sau 12 giờ. Đăng nhập lại để tiếp tục.',
  },
  password_reset: {
    icon: KeyRound,
    text: 'Mật khẩu của bạn vừa được đặt lại. Đăng nhập bằng mật khẩu mới.',
  },
  disabled: {
    icon: OctagonX,
    danger: true,
    text: 'Tài khoản quản trị này đã bị vô hiệu hóa.',
  },
  signed_out: { icon: LogOut, text: 'Bạn đã đăng xuất.' },
};

// S-ADM-AUTH-01. Signed in already → straight to `next` (spec W4 › URL).
export function LoginPage() {
  usePageTitle('Đăng nhập');
  const [params] = useSearchParams();
  const next = safeNext(params.get('next'));
  const queryClient = useQueryClient();
  const session = useSessionQuery();
  const [attempt, setAttempt] = useState(0);
  const boot = useBootPhase(session.isFetching && !session.data, attempt);

  // B6: another tab signed in; the cookie is there, so this one moves on too.
  useEffect(
    () =>
      crossTab.listen((message) => {
        if (message === 'signed_in') void refetchSession(queryClient);
      }),
    [queryClient],
  );

  // Replace, not push: Back does not return to /login.
  if (session.data) return <Navigate to={next} replace />;
  // Spec W4 B4: still waiting after 10 s → `boot-error` with "Thử lại", as inside the frame.
  if (session.isFetching && !session.isError) {
    if (boot === 'slow')
      return (
        <BootErrorScreen
          onRetry={() => {
            setAttempt((n) => n + 1);
            void refetchSession(queryClient);
          }}
        />
      );
    return boot === 'quiet' ? null : <BootScreen />;
  }
  return <LoginForm />;
}

function LoginForm() {
  const queryClient = useQueryClient();
  const [notice] = useState(readLoginNotice);
  useEffect(clearLoginNotice, []);

  const [email, setEmail] = useState(notice.email ?? '');
  const [password, setPassword] = useState('');
  const [showNotice, setShowNotice] = useState(true);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [failure, setFailure] = useState<LoginFailure | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [capsLock, setCapsLock] = useState(false);
  const [limitedEmail, setLimitedEmail] = useState<string | null>(null);
  const secondsLeft = useCountdown(
    failure?.kind === 'rate-limited' ? failure : null,
  );

  const emailRef = useRef<HTMLInputElement>(null);
  const passwordRef = useRef<HTMLInputElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const normalized = Email.safeParse(email);
  // Spec W4 › rate-limited / D2: the per-email wait lets another email try at once.
  // ponytail: a 40029 does not say which limit hit, so a per-IP wait also reopens on a new
  // email (the next try gets 40029 again); when the backend says so: keep it closed.
  const limited =
    failure?.kind === 'rate-limited' &&
    secondsLeft > 0 &&
    (normalized.success ? normalized.data : email) === limitedEmail;

  async function submit(event: FormEvent) {
    event.preventDefault();
    if (submitting || limited) return; // C1: a second Enter while loading does nothing
    setShowNotice(false);
    const checked = validateLogin(email, password);
    if ('errors' in checked) {
      setFieldErrors(checked.errors);
      setFailure(null);
      (checked.errors.email ? emailRef : passwordRef).current?.focus();
      return;
    }
    setFieldErrors({});
    setFailure(null);
    setSubmitting(true);
    try {
      const session = await adminAuth.login(checked.request);
      discardDraftsNotOf(session.admin.id);
      crossTab.post('signed_in');
      queryClient.setQueryData(SESSION_KEY, session);
    } catch (error) {
      const failed = failureOf(error);
      setSubmitting(false);
      setFailure(failed);
      if (failed.kind === 'rate-limited') {
        setLimitedEmail(checked.request.email);
        return;
      }
      if (failed.clearPassword) {
        setPassword('');
        passwordRef.current?.focus();
      } else buttonRef.current?.focus();
    }
  }

  const onPasswordKey = (event: KeyboardEvent<HTMLInputElement>) =>
    setCapsLock(event.getModifierState('CapsLock'));

  const reason = showNotice && notice.reason ? NOTICE[notice.reason] : null;
  const message =
    failure?.kind === 'rate-limited'
      ? limited
        ? { icon: Clock3, danger: false, text: retryMessage(secondsLeft) }
        : null
      : failure
        ? {
            icon: failure.kind === 'network-error' ? WifiOff : OctagonX,
            danger: true,
            text: failure.message,
          }
        : null;

  return (
    <main className={styles.page}>
      <div className={styles.column}>
        <Brand logoSize={28} />
        <h1 className={styles.title}>Đăng nhập</h1>
        <form className={styles.form} onSubmit={submit} noValidate>
          {reason && (
            <FormMessage
              icon={reason.icon}
              tone={reason.danger ? 'danger' : 'neutral'}
            >
              {reason.text}
            </FormMessage>
          )}
          <TextField
            ref={emailRef}
            label="Email"
            type="email"
            name="email"
            autoComplete="username"
            autoFocus={!email}
            value={email}
            readOnly={submitting}
            error={fieldErrors.email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <TextField
            ref={passwordRef}
            label="Mật khẩu"
            type="password"
            name="password"
            autoComplete="current-password"
            autoFocus={!!email}
            value={password}
            readOnly={submitting}
            error={fieldErrors.password}
            hint={
              capsLock
                ? { icon: ArrowBigUp, text: 'Caps Lock đang bật.' }
                : undefined
            }
            onChange={(e) => setPassword(e.target.value)}
            onKeyDown={onPasswordKey}
            onKeyUp={onPasswordKey}
            onBlur={() => setCapsLock(false)}
          />
          {message && (
            <FormMessage
              icon={message.icon}
              tone={message.danger ? 'danger' : 'neutral'}
            >
              {message.text}
            </FormMessage>
          )}
          <Button
            ref={buttonRef}
            type="submit"
            size="L"
            block
            loading={submitting}
            disabled={limited}
          >
            Đăng nhập
          </Button>
        </form>
        <p className={styles.help}>
          Quên mật khẩu hoặc chưa có tài khoản? Nhờ người vận hành NezFocus đặt
          lại.
        </p>
      </div>
    </main>
  );
}

// Seconds left of a 40029 wait; the sentence moves by the minute, by the second under 90.
function useCountdown(limit: { retryAfter: number } | null): number {
  const [left, setLeft] = useState(0);
  useEffect(() => {
    if (!limit) return;
    const until = Date.now() + limit.retryAfter * 1000;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const seconds = Math.max(0, Math.ceil((until - Date.now()) / 1000));
      setLeft(seconds);
      if (seconds > 0) timer = setTimeout(tick, 1000);
    };
    tick();
    return () => clearTimeout(timer);
  }, [limit]);
  return limit ? left : 0;
}
