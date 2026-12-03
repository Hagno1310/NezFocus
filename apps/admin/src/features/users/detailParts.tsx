import { ChevronDown } from 'lucide-react';
import { useState, type MouseEvent } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { AdminDialog } from '../../shared/ui/dialog/AdminDialog';
import styles from '../reports/case/CasePage.module.css';
import type { UserLinkState } from './userQueries';

// Spec W2: a block shows 5, then this opens the rest in place.
export function More({
  left,
  noun,
  onClick,
}: {
  left: number;
  noun: string;
  onClick: () => void;
}) {
  if (left <= 0) return null;
  return (
    <button type="button" className={styles.more} onClick={onClick}>
      Xem thêm {left} {noun}
      <ChevronDown size={14} aria-hidden />
    </button>
  );
}

// W2 Q13: with typed text, the BackLink and every link in the page ask first; the browser's own
// Back, reload and closing the tab do not. Put `guard` on the page root as onClickCapture.
export function useLeaveGuard(dirty: boolean, who: string) {
  const navigate = useNavigate();
  const location = useLocation();
  const [leaveTo, setLeaveTo] = useState<string | null>(null);
  const from = location.pathname + location.search;

  const guard = (e: MouseEvent) => {
    if (!dirty || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0)
      return;
    const href = (e.target as Element).closest('a[href]')?.getAttribute('href');
    if (!href?.startsWith('/')) return;
    e.preventDefault();
    setLeaveTo(href);
  };

  const dialog = leaveTo !== null && (
    <AdminDialog
      variant="discard"
      title="Bỏ lời nhắn đang viết?"
      confirm={{ label: 'Bỏ và rời trang', tone: 'primary' }}
      cancelLabel="Ở lại"
      onConfirm={() => {
        setLeaveTo(null);
        void navigate(leaveTo, {
          state: { from } satisfies UserLinkState,
        });
      }}
      onClose={() => setLeaveTo(null)}
    >
      <p>Lời nhắn và ghi chú bạn đã gõ cho {who} sẽ mất.</p>
    </AdminDialog>
  );

  return { guard, dialog, from };
}
