import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createBrowserRouter, Outlet, RouterProvider } from 'react-router';
import { TokenGallery } from '../features/dev/TokenGallery';
import { PlaceholderPage } from '../features/pages/PlaceholderPage';
import { RequireSession } from '../features/session/session';
import { AppShell } from '../features/shell/AppShell';
import { NAV } from '../features/shell/nav';
import { useTheme } from '../shared/theme/theme';

const queryClient = new QueryClient({
  defaultOptions: { queries: { refetchOnWindowFocus: false } },
});

function Root() {
  useTheme(); // applies the theme before any page draws, the sign-in page included
  return <Outlet />;
}

const router = createBrowserRouter([
  {
    element: <Root />,
    children: [
      // ponytail: the sign-in form is P4-A3.4 (#172).
      { path: '/login', element: <PlaceholderPage title="Đăng nhập" /> },
      {
        element: (
          <RequireSession>
            <AppShell />
          </RequireSession>
        ),
        children: [
          ...NAV.map((item) => ({
            path: item.path,
            element: <PlaceholderPage title={item.label} />,
          })),
          ...(import.meta.env.DEV
            ? [{ path: '/dev/tokens', element: <TokenGallery /> }]
            : []),
          // ponytail: not-found and crash pages are P4-A3.4 (#172).
          {
            path: '*',
            element: <PlaceholderPage title="Không có trang này" />,
          },
        ],
      },
    ],
  },
]);

export function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}
