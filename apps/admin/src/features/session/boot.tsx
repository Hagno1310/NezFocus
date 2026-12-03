import { WifiOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Brand } from '../../shared/ui/Brand';
import { Logo } from '../../shared/ui/Logo';
import { PageMessage } from '../../shared/ui/PageMessage';
import styles from './boot.module.css';

const SHOW_BOOT_MS = 300; // spec W4 S-ADM-APP-01 `boot`: no flash for a quick answer
const GIVE_UP_MS = 10_000; // B4

export type BootPhase = 'quiet' | 'boot' | 'slow';

// While `waiting`: nothing for 300 ms, then `boot`, then after 10 s `slow` (→ `boot-error`).
// A new `attempt` ("Thử lại") starts the clock again.
export function useBootPhase(waiting: boolean, attempt = 0): BootPhase {
  const [phase, setPhase] = useState<BootPhase>('quiet');
  useEffect(() => {
    if (!waiting) return;
    const boot = setTimeout(() => setPhase('boot'), SHOW_BOOT_MS);
    const slow = setTimeout(() => setPhase('slow'), GIVE_UP_MS);
    return () => {
      clearTimeout(boot);
      clearTimeout(slow);
      setPhase('quiet');
    };
  }, [waiting, attempt]);
  return waiting ? phase : 'quiet';
}

// S-ADM-APP-01 `boot`: N `primary` 32 in the middle, no words, no spinner.
export function BootScreen() {
  return (
    <div className={styles.boot} aria-busy="true">
      <span className={styles.mark}>
        <Logo size={32} />
      </span>
    </div>
  );
}

// S-ADM-APP-01 `boot-error`: no sidebar (nobody is known to be signed in yet).
export function BootErrorScreen({ onRetry }: { onRetry: () => void }) {
  return (
    <div className={styles.error}>
      <div className={styles.column}>
        <Brand logoSize={28} />
        <div className={styles.rule} />
        <PageMessage
          icon={WifiOff}
          title="Không kết nối được máy chủ quản trị."
          action="Thử lại"
          onAction={onRetry}
        />
      </div>
    </div>
  );
}
