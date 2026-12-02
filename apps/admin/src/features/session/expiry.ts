// Spec W4 Q4: the web goes to sign-in at expires_at by itself. B2: the time is the server's
// (offset from the Date header), not the machine clock. B1: a sleeping laptop does not run
// timers, so waking up / showing the tab checks again before old data is drawn.
export function watchExpiry(
  expiresAt: string,
  serverOffsetMs: () => number,
  onExpired: () => void,
): () => void {
  const deadline = Date.parse(expiresAt);
  let timer: ReturnType<typeof setTimeout> | undefined;
  let done = false;

  const stop = () => {
    clearTimeout(timer);
    document.removeEventListener('visibilitychange', check);
    window.removeEventListener('focus', check);
    window.removeEventListener('pageshow', check);
  };

  function check() {
    if (done) return;
    const left = deadline - (Date.now() + serverOffsetMs());
    if (left <= 0) {
      done = true;
      stop();
      onExpired();
      return;
    }
    clearTimeout(timer);
    timer = setTimeout(check, left);
  }

  document.addEventListener('visibilitychange', check);
  window.addEventListener('focus', check);
  window.addEventListener('pageshow', check);
  check();
  return stop;
}
