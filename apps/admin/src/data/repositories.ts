import type { AdminSessionEndReason } from '@nezfocus/shared';
import type { AdminAuditRepository } from '../domain/audit/AdminAuditRepository';
import type { AuditWorld } from '../domain/audit/auditFixture';
import type { AdminAuthRepository } from '../domain/auth/AdminAuthRepository';
import type { AdminOverviewRepository } from '../domain/overview/AdminOverviewRepository';
import type { AdminReportsRepository } from '../domain/reports/AdminReportsRepository';
import type { AdminServersRepository } from '../domain/servers/AdminServersRepository';
import type { AdminUsersRepository } from '../domain/users/AdminUsersRepository';
import { createApiClient } from './api/client';
import { FakeAdminAuditRepository } from './audit/FakeAdminAuditRepository';
import { RemoteAdminAuditRepository } from './audit/RemoteAdminAuditRepository';
import {
  FakeAdminAuthRepository,
  type FakeFailure,
} from './auth/FakeAdminAuthRepository';
import { RemoteAdminAuthRepository } from './auth/RemoteAdminAuthRepository';
import { pickRepository } from './fake';
import {
  FakeAdminOverviewRepository,
  type FakeOverviewWorld,
} from './overview/FakeAdminOverviewRepository';
import { RemoteAdminOverviewRepository } from './overview/RemoteAdminOverviewRepository';
import { RemoteAdminReportsRepository } from './reports/RemoteAdminReportsRepository';
import { RemoteAdminServersRepository } from './servers/RemoteAdminServersRepository';
import { RemoteAdminUsersRepository } from './users/RemoteAdminUsersRepository';

type SessionEndedListener = (reason: string | undefined) => void;
const sessionEndedListeners = new Set<SessionEndedListener>();

// The session state (features/session) listens; any 40100 from any call lands here.
export function onSessionEnded(listener: SessionEndedListener) {
  sessionEndedListeners.add(listener);
  return () => {
    sessionEndedListeners.delete(listener);
  };
}

const emitSessionEnded = (reason: string | undefined) => {
  for (const listener of sessionEndedListeners) listener(reason);
};

let serverOffsetMs = 0;
// Server time minus local time, from the last response's Date header (spec W4 B2).
export const serverClockOffset = () => serverOffsetMs;

export const api = createApiClient({
  onSessionEnded: emitSessionEnded,
  onServerDate: (date) => {
    serverOffsetMs = date.getTime() - Date.now();
  },
});

export const adminAuth = pickRepository<AdminAuthRepository>('admin-auth', {
  remote: () => new RemoteAdminAuthRepository(api),
  fake: () => new FakeAdminAuthRepository({ jar: localStorage }),
});

// Dev only, with VITE_FAKE=admin-auth: drive the fake from the browser console to see every
// sign-in state, e.g. `nezfocusFake.endSession('password_reset')`.
if (import.meta.env.DEV && adminAuth instanceof FakeAdminAuthRepository) {
  const fake = adminAuth;
  Object.assign(window, {
    nezfocusFake: {
      // As if the next API call answered 40100 with this reason.
      endSession(reason: AdminSessionEndReason) {
        fake.end(reason);
        emitSessionEnded(reason);
      },
      expireIn: (seconds: number) => fake.expireIn(seconds),
      failWith: (kind: FakeFailure) => fake.failWith(kind),
      blockIp: (seconds = 2280) => fake.blockIp(seconds),
    },
  });
}

export const adminReports: AdminReportsRepository =
  new RemoteAdminReportsRepository(api);

export const adminUsers: AdminUsersRepository = new RemoteAdminUsersRepository(
  api,
);

export const adminServers: AdminServersRepository =
  new RemoteAdminServersRepository(api);

export const adminOverview = pickRepository<AdminOverviewRepository>(
  'admin-overview',
  {
    remote: () => new RemoteAdminOverviewRepository(api),
    fake: () => new FakeAdminOverviewRepository(),
  },
);

// Dev only, with VITE_FAKE=admin-overview: `nezfocusOverview.fail(true)`, `.slow(5000)`,
// `.world('N')`, then "Làm mới" on the page.
if (
  import.meta.env.DEV &&
  adminOverview instanceof FakeAdminOverviewRepository
) {
  const fake = adminOverview;
  Object.assign(window, {
    nezfocusOverview: {
      fail: (on = true) => (fake.failing = on),
      slow: (ms = 5000) => (fake.delayMs = ms),
      world: (w: FakeOverviewWorld) => (fake.world = w),
    },
  });
}

export const adminAudit = pickRepository<AdminAuditRepository>('admin-audit', {
  remote: () => new RemoteAdminAuditRepository(api),
  fake: () => new FakeAdminAuditRepository(),
});

// Dev only, with VITE_FAKE=admin-audit: `nezfocusAudit.fail(true)`, `.slow(5000)`,
// `.world('K')` (K many admins, L automatic row, M renamed admin, H long names), then reload
// the list (change a filter).
if (import.meta.env.DEV && adminAudit instanceof FakeAdminAuditRepository) {
  const fake = adminAudit;
  Object.assign(window, {
    nezfocusAudit: {
      fail: (on = true) => (fake.failing = on),
      slow: (ms = 5000) => (fake.delayMs = ms),
      world: (w: AuditWorld) => (fake.world = w),
    },
  });
}
