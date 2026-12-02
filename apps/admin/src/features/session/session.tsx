import type { AdminProfile } from '@nezfocus/shared';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  type ReactNode,
} from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { adminAuth, onSessionEnded } from '../../data/repositories';

type Session = { admin: AdminProfile; signOut: () => Promise<void> };

const SessionContext = createContext<Session | null>(null);

export const SESSION_KEY = ['admin', 'session'] as const;

export function useSession(): Session {
  const session = useContext(SessionContext);
  if (!session) throw new Error('useSession() outside <RequireSession>');
  return session;
}

const loginPath = (next: string) =>
  next === '/' ? '/login' : `/login?next=${encodeURIComponent(next)}`;

// Pages inside the frame need a live admin session; without one they go to sign-in and come
// back to the same page after (REQ-ADMIN-01).
// ponytail: boot / boot-error screens and the reason sentence on sign-in are P4-A3.4 (#172).
export function RequireSession({ children }: { children: ReactNode }) {
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const here = location.pathname + location.search;
  const query = useQuery({
    queryKey: SESSION_KEY,
    queryFn: () => adminAuth.me(),
    retry: false,
  });

  useEffect(
    () =>
      onSessionEnded(() => {
        queryClient.removeQueries({ queryKey: SESSION_KEY });
        navigate(loginPath(here), { replace: true });
      }),
    [here, navigate, queryClient],
  );

  const signOut = useCallback(async () => {
    await adminAuth.logout();
    queryClient.clear();
    navigate('/login', { replace: true });
  }, [navigate, queryClient]);

  if (query.isPending) return null;
  if (query.isError) return <Navigate to={loginPath(here)} replace />;
  return (
    <SessionContext.Provider value={{ admin: query.data.admin, signOut }}>
      {children}
    </SessionContext.Provider>
  );
}
