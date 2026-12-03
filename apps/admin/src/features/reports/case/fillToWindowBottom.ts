// C-50: the Decision column reaches the window's bottom from wherever it starts, so the confirm
// button shows before any scroll; a sticky box of fixed height only gets there once pinned.
export function fillToWindowBottom(el: HTMLElement | null) {
  if (!el) return;
  const fit = () => {
    const gap = parseFloat(getComputedStyle(el).top) || 0;
    const top = Math.max(el.getBoundingClientRect().top, gap);
    el.style.height = `${window.innerHeight - top - gap}px`;
  };
  fit();
  window.addEventListener('scroll', fit, { passive: true });
  window.addEventListener('resize', fit);
  return () => {
    window.removeEventListener('scroll', fit);
    window.removeEventListener('resize', fit);
  };
}
