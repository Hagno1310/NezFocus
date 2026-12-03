// Page shortcuts ("/", J / K) stay out of text fields and dialogs.
export const typingIn = (target: EventTarget | null) =>
  target instanceof Element &&
  target.closest(
    'input, textarea, select, [contenteditable=true], [role=dialog], [role=alertdialog]',
  ) !== null;
