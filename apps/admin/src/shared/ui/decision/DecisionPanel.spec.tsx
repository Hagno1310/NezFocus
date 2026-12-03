import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { DecisionPanel } from './DecisionPanel';
import {
  initialDecision,
  type DecisionAction,
  type DecisionState,
  type DecisionValues,
} from './decisionState';
import type { ReceiptProps } from './Receipt';

const ACTIONS: DecisionAction[] = [
  { id: 'dismiss', label: 'Bỏ qua', fields: ['note'] },
  {
    id: 'delete_message',
    label: 'Xóa tin',
    fields: ['note'],
    disabledReason: 'Tin đã bị xóa',
  },
  {
    id: 'suspend',
    label: 'Khóa tài khoản',
    fields: ['duration', 'reason', 'deleteMessage', 'message', 'note'],
  },
];

const TEXT = {
  reason: 'Lý do khanh.le sẽ thấy',
  missingReason: 'Chọn lý do khanh.le sẽ thấy',
  message: 'Lời nhắn cho khanh.le (không bắt buộc)',
  messagePlaceholder: 'khanh.le sẽ thấy lời nhắn này dưới dòng lý do',
  deleteMessage: 'Xóa luôn tin bị báo cáo',
};

function Harness({
  start = initialDecision({ duration: '7d', deleteMessage: true }),
  onConfirm = () => {},
  submitting,
  error,
  receipt,
}: {
  start?: DecisionState;
  onConfirm?: (values: DecisionValues) => void;
  submitting?: boolean;
  error?: boolean;
  receipt?: ReceiptProps;
}) {
  const [state, setState] = useState(start);
  const label =
    state.action === 'suspend'
      ? `Khóa khanh.le 7 ngày${state.deleteMessage ? ' và xóa tin' : ''}`
      : 'Bỏ qua 2 báo cáo';
  return (
    <DecisionPanel
      actions={ACTIONS}
      state={state}
      onChange={setState}
      onConfirm={onConfirm}
      confirm={{
        label,
        tone: state.action === 'suspend' ? 'danger' : 'primary',
      }}
      text={TEXT}
      durations={[
        { value: '1d', label: '1 ngày' },
        { value: '7d', label: '7 ngày' },
      ]}
      reasons={[
        { value: 'spam', label: 'Spam' },
        { value: 'scam', label: 'Lừa đảo' },
      ]}
      submitting={submitting}
      error={error}
      receipt={receipt}
    />
  );
}

function show(ui: React.ReactElement) {
  const router = createMemoryRouter([{ path: '/', element: ui }]);
  return render(<RouterProvider router={router} />);
}

const option = (name: string) =>
  screen.getByRole('radio', { name: new RegExp(name) });

describe('DecisionPanel (C-50)', () => {
  it('starts with no action: only the actions group and a disabled "Chọn một hành động"', () => {
    show(<Harness />);
    const button = screen.getByRole('button', { name: 'Chọn một hành động' });
    expect((button as HTMLButtonElement).disabled).toBe(true);
    expect(screen.queryByText('Thời hạn khóa')).toBeNull();
    expect(screen.getByRole('radiogroup', { name: 'Hành động' })).toBeTruthy();
  });

  it('shows only the groups of the chosen action and relabels the button', () => {
    show(<Harness />);
    fireEvent.click(option('Bỏ qua'));
    expect(
      screen.getByRole('button', { name: 'Bỏ qua 2 báo cáo' }),
    ).toBeTruthy();
    expect(screen.queryByText(TEXT.reason)).toBeNull();
    expect(
      screen.getByLabelText('Ghi chú nội bộ (chỉ admin thấy)'),
    ).toBeTruthy();

    fireEvent.click(option('Khóa tài khoản'));
    expect(
      screen.getByRole('button', { name: 'Khóa khanh.le 7 ngày và xóa tin' }),
    ).toBeTruthy();
    fireEvent.click(screen.getByLabelText(TEXT.deleteMessage));
    expect(
      screen.getByRole('button', { name: 'Khóa khanh.le 7 ngày' }),
    ).toBeTruthy();
  });

  it('keeps a disabled action out of reach, with its reason read', () => {
    show(<Harness />);
    const deleteOption = option('Xóa tin') as HTMLButtonElement;
    expect(deleteOption.disabled).toBe(true);
    expect(deleteOption.getAttribute('aria-describedby')).toBeTruthy();
    expect(screen.getByText('Tin đã bị xóa')).toBeTruthy();
  });

  it('moves the choice with the arrow keys, skipping disabled actions', () => {
    show(<Harness />);
    fireEvent.click(option('Bỏ qua'));
    fireEvent.keyDown(option('Bỏ qua'), { key: 'ArrowDown' });
    expect(option('Khóa tài khoản').getAttribute('aria-checked')).toBe('true');
    expect(document.activeElement).toBe(option('Khóa tài khoản'));
    fireEvent.keyDown(option('Khóa tài khoản'), { key: 'ArrowDown' });
    expect(option('Bỏ qua').getAttribute('aria-checked')).toBe('true');
  });

  it('missing-reason: confirming without a reason sends nothing, marks the field and focuses it', () => {
    const onConfirm = vi.fn();
    show(<Harness onConfirm={onConfirm} />);
    fireEvent.click(option('Khóa tài khoản'));
    fireEvent.click(screen.getByRole('button', { name: /^Khóa khanh.le/ }));

    expect(onConfirm).not.toHaveBeenCalled();
    expect(screen.getByText(TEXT.missingReason)).toBeTruthy();
    const field = screen.getByRole('button', { name: new RegExp(TEXT.reason) });
    expect(field.getAttribute('aria-invalid')).toBe('true');
    expect(document.activeElement).toBe(field);

    fireEvent.click(field);
    fireEvent.click(screen.getByRole('option', { name: 'Lừa đảo' }));
    expect(screen.queryByText(TEXT.missingReason)).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /^Khóa khanh.le/ }));
    expect(onConfirm).toHaveBeenCalledWith({
      action: 'suspend',
      duration: '7d',
      reason: 'scam',
      deleteMessage: true,
    });
  });

  it('counts the message and the note, and stops at 200 / 500', () => {
    show(
      <Harness
        start={{ ...initialDecision({ reason: 'scam' }), action: 'suspend' }}
      />,
    );
    const message = screen.getByLabelText(TEXT.message) as HTMLTextAreaElement;
    expect(screen.queryByText('0/200')).toBeNull();
    fireEvent.change(message, {
      target: { value: 'Lần sau sẽ khóa lâu hơn.' },
    });
    expect(screen.getByText('24/200')).toBeTruthy();
    fireEvent.change(message, { target: { value: 'x'.repeat(250) } });
    expect(message.value).toHaveLength(200);
    expect(screen.getByText('200/200')).toBeTruthy();

    const note = screen.getByLabelText(
      'Ghi chú nội bộ (chỉ admin thấy)',
    ) as HTMLTextAreaElement;
    fireEvent.change(note, { target: { value: 'y'.repeat(600) } });
    expect(note.value).toHaveLength(500);
  });

  it('counts an emoji as one character and never cuts one in half', () => {
    show(
      <Harness
        start={{ ...initialDecision({ reason: 'scam' }), action: 'suspend' }}
      />,
    );
    const message = screen.getByLabelText(TEXT.message) as HTMLTextAreaElement;
    fireEvent.change(message, { target: { value: 'Ok 👍' } });
    expect(screen.getByText('4/200')).toBeTruthy();
    fireEvent.change(message, { target: { value: '👍'.repeat(201) } });
    expect([...message.value]).toHaveLength(200);
    expect(message.value).toBe('👍'.repeat(200));
  });

  it('sends the trimmed text of the chosen action only', () => {
    const onConfirm = vi.fn();
    show(
      <Harness
        onConfirm={onConfirm}
        start={{
          ...initialDecision({ reason: 'scam', deleteMessage: true }),
          action: 'suspend',
          message: 'Bỏ đi',
        }}
      />,
    );
    fireEvent.click(option('Bỏ qua'));
    fireEvent.change(screen.getByLabelText('Ghi chú nội bộ (chỉ admin thấy)'), {
      target: { value: '  trùng #23  ' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Bỏ qua 2 báo cáo' }));
    expect(onConfirm).toHaveBeenCalledWith({
      action: 'dismiss',
      note: 'trùng #23',
    });
  });

  it('submitting: the button spins and ignores clicks, every field is locked', () => {
    const onConfirm = vi.fn();
    show(
      <Harness
        submitting
        onConfirm={onConfirm}
        start={{
          ...initialDecision({ reason: 'scam', duration: '7d' }),
          action: 'suspend',
        }}
      />,
    );
    const button = screen.getByRole('button', { name: /^Khóa khanh.le/ });
    expect(button.getAttribute('aria-busy')).toBe('true');
    fireEvent.click(button);
    expect(onConfirm).not.toHaveBeenCalled();
    expect((option('Bỏ qua') as HTMLButtonElement).disabled).toBe(true);
    expect(
      (screen.getByLabelText(TEXT.message) as HTMLTextAreaElement).disabled,
    ).toBe(true);
  });

  it('error: "Chưa xử lý được. Thử lại." above the button, choices kept', () => {
    show(
      <Harness
        error
        start={{ ...initialDecision({ reason: 'scam' }), action: 'suspend' }}
      />,
    );
    expect(screen.getByRole('alert').textContent).toBe(
      'Chưa xử lý được. Thử lại.',
    );
    expect(option('Khóa tài khoản').getAttribute('aria-checked')).toBe('true');
  });

  const RECEIPT: ReceiptProps = {
    sentence: 'Hiếu đã khóa khanh.le 7 ngày và xóa tin',
    facts: [
      { label: 'Lúc', value: '18/10/2026 20:12', mono: true },
      { label: 'Lý do', value: 'Lừa đảo' },
      { label: 'Lời nhắn' },
      { label: 'Ghi chú' },
    ],
    logHref: '/nhat-ky',
    next: <button type="button">Sang việc #58</button>,
  };

  function HandledHere() {
    const [done, setDone] = useState(false);
    return (
      <>
        <button type="button" onClick={() => setDone(true)}>
          Server trả lời
        </button>
        <Harness receipt={done ? RECEIPT : undefined} />
      </>
    );
  }

  it('receipt: replaces the choices in place, reads the sentence, focuses the next button', () => {
    show(<HandledHere />);
    const live = document.querySelector('[aria-live="polite"]');
    expect(live?.textContent).toBe('');

    fireEvent.click(screen.getByRole('button', { name: 'Server trả lời' }));
    expect(screen.queryByRole('radiogroup')).toBeNull();
    expect(
      screen.queryByRole('button', { name: 'Chọn một hành động' }),
    ).toBeNull();
    expect(live?.textContent).toBe('Hiếu đã khóa khanh.le 7 ngày và xóa tin');
    expect(screen.getAllByText('–')).toHaveLength(2);
    expect(
      screen
        .getByRole('link', { name: 'Xem trong Nhật ký' })
        .getAttribute('href'),
    ).toBe('/nhat-ky');
    expect(document.activeElement).toBe(
      screen.getByRole('button', { name: 'Sang việc #58' }),
    );
  });

  it('a case already handled when the page opens keeps the focus where it is', () => {
    show(<Harness receipt={RECEIPT} />);
    expect(screen.getByRole('button', { name: 'Sang việc #58' })).toBeTruthy();
    expect(document.activeElement).toBe(document.body);
  });
});
