import { act, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { AdminDialog } from './AdminDialog';

function Harness({
  variant = 'confirm',
  onConfirm = () => {},
  submitting = false,
  error = false,
}: {
  variant?: 'confirm' | 'type-name' | 'discard';
  onConfirm?: () => void;
  submitting?: boolean;
  error?: boolean;
}) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Gỡ server
      </button>
      {open && (
        <AdminDialog
          variant={variant}
          name="Chợ tài liệu K22"
          title="Gỡ server Chợ tài liệu K22?"
          confirm={{ label: 'Gỡ server', tone: 'danger' }}
          onConfirm={onConfirm}
          onClose={() => setOpen(false)}
          submitting={submitting}
          error={error}
        >
          <p>41 thành viên mất server này ngay.</p>
        </AdminDialog>
      )}
    </>
  );
}

function show(ui: React.ReactElement) {
  const router = createMemoryRouter(
    [
      { path: '/', element: <p>Danh sách</p> },
      { path: '/server/9', element: ui },
    ],
    { initialEntries: ['/', '/server/9'], initialIndex: 1 },
  );
  render(<RouterProvider router={router} />);
  const opener = screen.getByRole('button', { name: 'Gỡ server' });
  opener.focus();
  fireEvent.click(opener);
  return { router, opener };
}

const dialog = () => screen.queryByRole('alertdialog');
const confirmButton = () =>
  screen
    .getAllByRole<HTMLButtonElement>('button', { name: 'Gỡ server' })
    .find((b) => dialog()?.contains(b))!;
const nameBox = () =>
  screen.getByLabelText('Gõ tên server để xác nhận') as HTMLInputElement;

describe('AdminDialog (C-53)', () => {
  it('is an alertdialog named by its title and described by its consequences', () => {
    show(<Harness />);
    const box = dialog()!;
    const title = document.getElementById(box.getAttribute('aria-labelledby')!);
    const body = document.getElementById(box.getAttribute('aria-describedby')!);
    expect(title?.textContent).toBe('Gỡ server Chợ tài liệu K22?');
    expect(body?.textContent).toBe('41 thành viên mất server này ngay.');
  });

  it('confirm: focus starts on "Hủy"; "Hủy" closes and gives the focus back to the opener', () => {
    const { opener } = show(<Harness />);
    const cancel = screen.getByRole('button', { name: 'Hủy' });
    expect(document.activeElement).toBe(cancel);
    fireEvent.click(cancel);
    expect(dialog()).toBeNull();
    expect(document.activeElement).toBe(opener);
  });

  it('makes the rest of the page inert while open, and gives it back after', () => {
    show(<Harness />);
    const page = [...document.body.children].filter(
      (el) => !el.contains(dialog()),
    );
    expect(page.length).toBeGreaterThan(0);
    expect(page.every((el) => el.hasAttribute('inert'))).toBe(true);
    fireEvent.click(screen.getByRole('button', { name: 'Hủy' }));
    expect(page.some((el) => el.hasAttribute('inert'))).toBe(false);
  });

  it('Esc and a click on the scrim close it', () => {
    show(<Harness />);
    fireEvent.keyDown(dialog()!, { key: 'Escape' });
    expect(dialog()).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Gỡ server' }));
    fireEvent.mouseDown(dialog()!.parentElement!);
    expect(dialog()).toBeNull();
  });

  it('keeps Tab inside the dialog', () => {
    show(<Harness variant="type-name" />);
    const first = nameBox();
    const cancel = screen.getByRole('button', { name: 'Hủy' });
    fireEvent.change(first, { target: { value: 'Chợ tài liệu K22' } });
    const last = confirmButton();

    last.focus();
    fireEvent.keyDown(last, { key: 'Tab' });
    expect(document.activeElement).toBe(first);
    fireEvent.keyDown(first, { key: 'Tab', shiftKey: true });
    expect(document.activeElement).toBe(last);
    expect(cancel).toBeTruthy();
  });

  it('type-name: focus in the field; the button opens only on the exact name', () => {
    const onConfirm = vi.fn();
    show(<Harness variant="type-name" onConfirm={onConfirm} />);
    expect(document.activeElement).toBe(nameBox());
    expect(nameBox().placeholder).toBe('Chợ tài liệu K22');
    expect(confirmButton().disabled).toBe(true);

    for (const wrong of [
      'chợ tài liệu k22',
      'Cho tai lieu K22',
      'Chợ tài liệu',
    ]) {
      fireEvent.change(nameBox(), { target: { value: wrong } });
      expect(confirmButton().disabled).toBe(true);
      fireEvent.keyDown(nameBox(), { key: 'Enter' });
    }
    expect(onConfirm).not.toHaveBeenCalled();

    fireEvent.change(nameBox(), { target: { value: '  Chợ tài liệu K22 ' } });
    expect(confirmButton().disabled).toBe(false);
    fireEvent.keyDown(nameBox(), { key: 'Enter' });
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('submitting: "Hủy" and Esc do nothing, the action spins', () => {
    show(<Harness submitting />);
    const cancel = screen.getByRole('button', {
      name: 'Hủy',
    }) as HTMLButtonElement;
    expect(cancel.disabled).toBe(true);
    fireEvent.keyDown(dialog()!, { key: 'Escape' });
    expect(dialog()).not.toBeNull();
    expect(confirmButton().getAttribute('aria-busy')).toBe('true');
  });

  it('error: the message sits above the buttons and the dialog stays', () => {
    show(<Harness error />);
    expect(screen.getByRole('alert').textContent).toBe(
      'Chưa xử lý được. Thử lại.',
    );
    expect(dialog()).not.toBeNull();
  });

  it("the browser's Back closes the dialog and stays on the page", async () => {
    const { router } = show(<Harness />);
    await act(() => router.navigate(-1));
    expect(dialog()).toBeNull();
    expect(router.state.location.pathname).toBe('/server/9');
  });
});
