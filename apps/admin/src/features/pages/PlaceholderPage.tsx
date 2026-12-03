import { usePageTitle } from '../shell/usePageTitle';

// ponytail: empty until each page's ticket fills it — Tổng quan P4-A4.9 (#183), Nhật ký
// P4-A4.10 (#175).
export function PlaceholderPage({ title }: { title: string }) {
  usePageTitle(title);
  return (
    <h1
      style={{
        margin: 0,
        color: 'var(--color-text-primary)',
        font: 'var(--font-title-1)',
      }}
    >
      {title}
    </h1>
  );
}
