import {
  ErrorCode,
  type AdminProfile,
  type AdminSessionResponse,
} from '@nezfocus/shared';
import {
  useQuery,
  useQueryClient,
  type QueryClient,
} from '@tanstack/react-query';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { ApiError } from '../../data/api/client';
import {
  adminAuth,
  onSessionEnded,
  serverClockOffset,
} from '../../data/repositories';
import { BootErrorScreen, BootScreen, useBootPhase } from './boot';
import { createCrossTab } from './crossTab';
import { keepDrafts } from './drafts';
import { watchExpiry } from './expiry';
import { setLoginNotice } from './loginNotice';
import { loginPath } from './next';

type Session = { admin: AdminProfile; signOut: () => Promise<void> };

const SessionContext = createContext<Session | null>(null);

export const SESSION_KEY = ['admin', 'session'] as const;

export const crossTab = createCrossTab();

export function useSession(): Session {
  const session = useContext(SessionContext);
  if (!session) throw new Error('useSession() outside <RequireSession>');
  return session;
}

export const isSessionEnded = (error: unknown): error is ApiError =>
  error instanceof ApiError && error.code === ErrorCode.TokenInvalid;

// GET /admin/auth/me, shared by the frame and the sign-in page.
export const useSessionQuery = () =>
  useQuery({
    queryKey: SESSION_KEY,
    queryFn: () => adminAuth.me(),
    retry: false,
    staleTime: Infinity,
  });

// Asking again after a failed boot or another tab's sign-in. TanStack joins a request still in
// flight when the query has no data yet, so a hung boot request is cancelled first.
export async function refetchSession(queryClient: QueryClient) {
  await queryClient.cancelQueries({ queryKey: SESSION_KEY });
  return queryClient.refetchQueries({ queryKey: SESSION_KEY });
}

// Pages inside the frame need a live admin session (REQ-ADMIN-01). However it ends — expiry,
// a 40100 from any call, signing out here or in another tab — the tab goes to sign-in with the
// reason, keeps open Decision drafts and comes back to the same page after.
export function RequireSession({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const here = location.pathname + location.search;
  const query = useSessionQuery();
  const ended = useRef(false); // guards against a second end (expiry and a 40100 together)
  const [gone, setGone] = useState(false);

  // Set before the sign-in page mounts and reads it (the redirect below renders first). Not once
  // endSession ran: removeQueries makes this still-mounted query ask /me again, and its 40100
  // would replace the notice that carries the email (spec W4 AC3; lost on slow CI runners).
  const bootError = query.error;
  useEffect(() => {
    if (!ended.current && isSessionEnded(bootError))
      setLoginNotice(bootError.body?.reason);
  }, [bootError]);

  const [attempt, setAttempt] = useState(0);
  const boot = useBootPhase(query.isFetching && !query.data, attempt);

  const endSession = useCallback(
    (reason: string | undefined) => {
      if (ended.current) return;
      ended.current = true;
      setGone(true);
      const admin =
        queryClient.getQueryData<AdminSessionResponse>(SESSION_KEY)?.admin;
      // SRS REQ-ADMIN-01: drafts are kept only when the admin is sent back, not when they
      // signed out themselves (here or in another tab; the computer may be shared).
      if (admin && reason !== 'signed_out') keepDrafts(admin.id);
      setLoginNotice(reason, admin?.email);
      navigate(loginPath(here), { replace: true });
      // Nothing of the old session stays to be drawn again (spec W4 › Sau khi đăng nhập).
      queryClient.removeQueries();
    },
    [here, navigate, queryClient],
  );

  useEffect(() => onSessionEnded(endSession), [endSession]);

  useEffect(
    () =>
      crossTab.listen((message) => {
        if (message === 'signed_out') endSession('signed_out');
        // Another tab signed in, maybe as another admin: this tab follows the cookie.
        else void refetchSession(queryClient);
      }),
    [endSession, queryClient],
  );

  const expiresAt = query.data?.expires_at;
  useEffect(() => {
    if (!expiresAt) return;
    return watchExpiry(expiresAt, serverClockOffset, () =>
      endSession('expired'),
    );
  }, [expiresAt, endSession]);

  const signOut = useCallback(async () => {
    // A failed call still signs this tab out; the cookie then dies at expires_at.
    await adminAuth.logout().catch(() => undefined);
    crossTab.post('signed_out');
    endSession('signed_out');
  }, [endSession]);

  if (gone) return null;
  if (query.data)
    return (
      <SessionContext.Provider value={{ admin: query.data.admin, signOut }}>
        {children}
      </SessionContext.Provider>
    );
  if (isSessionEnded(query.error))
    return <Navigate to={loginPath(here)} replace />;
  if ((query.isError && !query.isFetching) || boot === 'slow')
    return (
      <BootErrorScreen
        onRetry={() => {
          setAttempt((n) => n + 1);
          void refetchSession(queryClient);
        }}
      />
    );
  return boot === 'boot' ? <BootScreen /> : null;
}
