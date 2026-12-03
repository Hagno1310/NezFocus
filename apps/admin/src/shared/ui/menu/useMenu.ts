import { useEffect, useId, useRef, useState } from 'react';

// A button that opens a menu: Esc closes it and gives focus back to the button, a click outside
// closes it (DESIGN.md › Web quản trị › Tương tác). Used by C-42 AccountMenu, C-44 PageSize,
// C-45 FilterSelect, C-50 SelectField.
export function useMenu(defaultOpen = false) {
  const [open, setOpen] = useState(defaultOpen);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const menuId = useId();

  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  const close = () => {
    setOpen(false);
    button.current?.focus();
  };

  return { open, setOpen, close, root, button, menuId };
}

// Arrow keys walk the menu's items (roving focus); Home / End jump to the ends.
export function moveFocus(
  event: React.KeyboardEvent<HTMLElement>,
  selector: string,
) {
  const keys = ['ArrowDown', 'ArrowUp', 'Home', 'End'];
  if (!keys.includes(event.key)) return;
  const items = [
    ...event.currentTarget.querySelectorAll<HTMLElement>(selector),
  ].filter((el) => !el.hasAttribute('disabled'));
  if (!items.length) return;
  event.preventDefault();
  const at = items.indexOf(document.activeElement as HTMLElement);
  const next =
    event.key === 'Home'
      ? 0
      : event.key === 'End'
        ? items.length - 1
        : event.key === 'ArrowDown'
          ? (at + 1) % items.length
          : (at - 1 + items.length) % items.length;
  items[next]!.focus();
}
