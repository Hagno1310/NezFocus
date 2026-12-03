import { Outlet, type RouteObject } from 'react-router';
import { TokenGallery } from '../features/dev/TokenGallery';
import { UiGallery } from '../features/dev/UiGallery';
import { LoginPage } from '../features/login/LoginPage';
import { PlaceholderPage } from '../features/pages/PlaceholderPage';
import { RequireSession } from '../features/session/session';
import { AppShell } from '../features/shell/AppShell';
import { CrashPage, NotFoundPage } from '../features/shell/FramePages';
import { NAV } from '../features/shell/nav';
import { useTheme } from '../shared/theme/theme';

function Root() {
  useTheme(); // applies the theme before any page draws, the sign-in page included
  return <Outlet />;
}

// Every page of the frame shows `crash` in place when it fails to draw (spec W4 S-ADM-APP-01).
const framePages: RouteObject[] = [
  ...NAV.map((item) => ({
    path: item.path,
    element: <PlaceholderPage title={item.label} />,
  })),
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
