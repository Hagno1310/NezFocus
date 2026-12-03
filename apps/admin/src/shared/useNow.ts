import { useEffect, useState } from 'react';

// The clock, ticking every `ms` (W1 C11: the expected unlock time follows the minute).
export function useNow(ms = 60_000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(timer);
  }, [ms]);
  return now;
}
