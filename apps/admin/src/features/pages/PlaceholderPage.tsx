import { usePageTitle } from '../shell/usePageTitle';

// ponytail: empty until each page's ticket fills it — Nhật ký P4-A4.10 (#175).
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
