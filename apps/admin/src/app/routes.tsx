import type { ReactNode } from 'react';
import { Outlet, type RouteObject } from 'react-router';
import { TokenGallery } from '../features/dev/TokenGallery';
import { UiGallery } from '../features/dev/UiGallery';
import { LoginPage } from '../features/login/LoginPage';
import { OverviewPage } from '../features/overview/OverviewPage';
import { PlaceholderPage } from '../features/pages/PlaceholderPage';
import { ReportCasePage } from '../features/reports/case/ReportCasePage';
import { ReportsQueuePage } from '../features/reports/ReportsQueuePage';
import { RequireSession } from '../features/session/session';
import { AppShell } from '../features/shell/AppShell';
import { CrashPage, NotFoundPage } from '../features/shell/FramePages';
import { ServerPage } from '../features/servers/ServerPage';
import { ServersListPage } from '../features/servers/ServersListPage';
import { NAV } from '../features/shell/nav';
import { UserPage } from '../features/users/UserPage';
import { UsersListPage } from '../features/users/UsersListPage';
import { useTheme } from '../shared/theme/theme';

function Root() {
  useTheme(); // applies the theme before any page draws, the sign-in page included
  return <Outlet />;
}

// Every page of the frame shows `crash` in place when it fails to draw (spec W4 S-ADM-APP-01).
const PAGES: Partial<Record<string, ReactNode>> = {
  '/': <OverviewPage />,
  '/reports': <ReportsQueuePage />,
  '/users': <UsersListPage />,
  '/servers': <ServersListPage />,
};

const framePages: RouteObject[] = [
  ...NAV.map((item) => ({
    path: item.path,
    element: PAGES[item.path] ?? <PlaceholderPage title={item.label} />,
  })),
  { path: '/reports/:caseNo', element: <ReportCasePage /> },
  { path: '/users/:id', element: <UserPage /> },
  { path: '/servers/:id', element: <ServerPage /> },
  ...(import.meta.env.DEV
    ? [
        { path: '/dev/tokens', element: <TokenGallery /> },
        { path: '/dev/ui/*', element: <UiGallery /> },
      ]
    : []),
  { path: '*', element: <NotFoundPage /> },
].map((route) => ({ ...route, errorElement: <CrashPage /> }));

export const routes: RouteObject[] = [
  {
    element: <Root />,
    children: [
      { path: '/login', element: <LoginPage /> },
      {
        element: (
          <RequireSession>
            <AppShell />
          </RequireSession>
        ),
        children: framePages,
      },
    ],
  },
];
