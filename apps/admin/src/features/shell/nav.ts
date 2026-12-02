import {
  Flag,
  LayoutDashboard,
  ScrollText,
  Server,
  Users,
  type LucideIcon,
} from 'lucide-react';

// C-42 AdminSidebar: the five pages, in order. Paths from the W1–W3 specs.
export type NavItem = { path: string; label: string; icon: LucideIcon };

export const NAV: NavItem[] = [
  { path: '/', label: 'Tổng quan', icon: LayoutDashboard },
  { path: '/reports', label: 'Báo cáo', icon: Flag },
  { path: '/users', label: 'Người dùng', icon: Users },
  { path: '/servers', label: 'Server', icon: Server },
  { path: '/audit-logs', label: 'Nhật ký', icon: ScrollText },
];

// Spec W4: "{tên trang} · NezFocus Quản trị".
export const tabTitle = (page: string) => `${page} · NezFocus Quản trị`;

// The nav item a path belongs to (a detail page lights up its list); none for unknown paths.
export function activeNav(pathname: string): NavItem | undefined {
  if (pathname === '/') return NAV[0];
  return NAV.find(
    (item) =>
      item.path !== '/' &&
      (pathname === item.path || pathname.startsWith(`${item.path}/`)),
  );
}

// C-42: more than 99 reads "99+"; 0 shows no badge.
export const badgeText = (count: number) =>
  count <= 0 ? null : count > 99 ? '99+' : String(count);
