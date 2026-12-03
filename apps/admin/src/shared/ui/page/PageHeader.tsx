import { ChevronLeft, ChevronRight, type LucideIcon } from 'lucide-react';
import { useEffect, type ReactNode, type Ref } from 'react';
import { Link, NavLink } from 'react-router';
import { typingIn } from '../keys';
import styles from './PageHeader.module.css';

// C-46 `PageHeader · list`: `title-1` 700, no total (W2 Q9); actions on the right. `lead` sits
// 24 after the title (W3: the range picker says which days the page shows).
export function ListHeader({
  title,
  lead,
  actions,
}: {
  title: string;
  lead?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className={styles.list}>
      <div className={styles.lead}>
        <h1 className={styles.title}>{title}</h1>
        {lead}
      </div>
      {actions && <div className={styles.actions}>{actions}</div>}
    </header>
  );
}

// C-46 `PageHeader · detail`: BackLink (+ CasePager on the right), then the title with the case
// code, an avatar / server icon, and the status chip. Titles wrap to two lines, never cut.
export function DetailHeader({
  back,
  pager,
  code,
  leading,
  title,
  status,
  titleRef,
}: {
  back: { to: string; label: string };
  pager?: ReactNode;
  code?: string; // "#57"
  leading?: ReactNode; // avatar 40 / server icon 40 (W2)
  title: string;
  status?: ReactNode;
  // W1: the page puts the focus on the title when it opens (C-46 a11y).
  titleRef?: Ref<HTMLHeadingElement>;
}) {
  return (
    <header className={styles.detail}>
      <div className={styles.top}>
        <BackLink to={back.to}>{back.label}</BackLink>
        {pager}
      </div>
      <div className={styles.titleRow}>
        {leading}
        <h1
          ref={titleRef}
          tabIndex={titleRef ? -1 : undefined}
          className={styles.title}
        >
          {code && <span className={styles.code}>{code} </span>}
          {title}
        </h1>
        {status}
      </div>
    </header>
  );
}

export function BackLink({
  to,
  children,
}: {
  to: string;
  children: ReactNode;
}) {
  return (
    <Link to={to} className={styles.back}>
      <ChevronLeft size={18} aria-hidden />
      {children}
    </Link>
  );
}

// C-21 ChipStatus as the detail header uses it: outlined pill, icon 14 + `label` 500.
export function ChipStatus({
  icon: Icon,
  iconClass,
  children,
}: {
  icon?: LucideIcon;
  iconClass?: string;
  children: ReactNode;
}) {
  return (
    <span className={styles.chip}>
      {Icon && <Icon size={14} aria-hidden className={iconClass} />}
      {children}
    </span>
  );
}

// C-46 CasePager: "Việc {n} / {total}" between two 32 buttons; J / K do the same (outside
// text fields).
export function CasePager({
  index,
  total,
  onPrev,
  onNext,
  disabled = false,
}: {
  index: number; // 1-based
  total: number;
  onPrev: () => void;
  onNext: () => void;
  disabled?: boolean; // while a decision is being sent (W1 `submitting`)
}) {
  const first = disabled || index <= 1;
  const last = disabled || index >= total;

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey || typingIn(e.target)) return;
      if (e.key === 'j' && !last) onNext();
      if (e.key === 'k' && !first) onPrev();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [first, last, onNext, onPrev]);

  return (
    <div className={styles.pager}>
      <button
        type="button"
        className={styles.pagerButton}
        aria-label="Việc trước (K)"
        disabled={first}
        onClick={onPrev}
      >
        <ChevronLeft size={16} aria-hidden />
      </button>
      <span className={styles.pagerText}>
        Việc {index} / {total}
      </span>
      <button
        type="button"
        className={styles.pagerButton}
        aria-label="Việc sau (J)"
        disabled={last}
        onClick={onNext}
      >
        <ChevronRight size={16} aria-hidden />
      </button>
    </div>
  );
}

type PageTab = {
  to: string;
  label: string;
  end?: boolean;
  // Tabs kept in the query (W1 `?tab=handled`): the page says which one is chosen, since the
  // path alone matches both.
  active?: boolean;
};

const tabClass = (active: boolean) =>
  `${styles.tab} ${active ? styles.tabActive : ''}`;

// C-46 PageTabs (W1): tabs 40 high, the chosen one 600 + 2 `primary` underline; no counts.
export function PageTabs({ label, tabs }: { label: string; tabs: PageTab[] }) {
  return (
    <nav aria-label={label} className={styles.tabs}>
      {tabs.map((tab) =>
        tab.active === undefined ? (
          <NavLink
            key={tab.label}
            to={tab.to}
            end={tab.end}
            className={({ isActive }) => tabClass(isActive)}
          >
            {tab.label}
          </NavLink>
        ) : (
          <Link
            key={tab.label}
            to={tab.to}
            aria-current={tab.active ? 'page' : undefined}
            className={tabClass(tab.active)}
          >
            {tab.label}
          </Link>
        ),
      )}
    </nav>
  );
}
