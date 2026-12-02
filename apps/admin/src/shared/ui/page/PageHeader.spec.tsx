import { fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import { SegmentFilter } from '../inputs/SegmentFilter';
import { CasePager } from './PageHeader';

function Pager({ start, total = 3 }: { start: number; total?: number }) {
  const [at, setAt] = useState(start);
  return (
    <>
      <CasePager
        index={at}
        total={total}
        onPrev={() => setAt((n) => n - 1)}
        onNext={() => setAt((n) => n + 1)}
      />
      <textarea aria-label="Lời nhắn" />
    </>
  );
}

describe('CasePager (C-46)', () => {
  it('J / K go to the next / previous case, not past the ends', () => {
    render(<Pager start={2} />);
    expect(screen.getByText('Việc 2 / 3')).toBeTruthy();
    fireEvent.keyDown(document.body, { key: 'j' });
    expect(screen.getByText('Việc 3 / 3')).toBeTruthy();
    fireEvent.keyDown(document.body, { key: 'j' });
    expect(screen.getByText('Việc 3 / 3')).toBeTruthy();
    expect(
      (
        screen.getByRole('button', {
          name: 'Việc sau (J)',
        }) as HTMLButtonElement
      ).disabled,
    ).toBe(true);
    fireEvent.keyDown(document.body, { key: 'k' });
    fireEvent.keyDown(document.body, { key: 'k' });
    expect(screen.getByText('Việc 1 / 3')).toBeTruthy();
    expect(
      (
        screen.getByRole('button', {
          name: 'Việc trước (K)',
        }) as HTMLButtonElement
      ).disabled,
    ).toBe(true);
  });

  it('ignores J / K typed into a text field', () => {
    render(<Pager start={2} />);
    fireEvent.keyDown(screen.getByLabelText('Lời nhắn'), { key: 'j' });
    expect(screen.getByText('Việc 2 / 3')).toBeTruthy();
  });
});

describe('SegmentFilter (C-45)', () => {
  function Segment() {
    const [value, setValue] = useState('all');
    return (
      <SegmentFilter
        label="Lọc theo trạng thái"
        options={[
          { value: 'all', label: 'Tất cả' },
          { value: 'active', label: 'Hoạt động' },
          { value: 'suspended', label: 'Bị khóa' },
        ]}
        value={value}
        onChange={setValue}
      />
    );
  }

  it('is one Tab stop; arrows move and choose, wrapping round', () => {
    render(<Segment />);
    const radios = screen.getAllByRole('radio');
    expect(radios.map((r) => r.tabIndex)).toEqual([0, -1, -1]);
    fireEvent.keyDown(radios[0]!, { key: 'ArrowRight' });
    expect(radios[1]!.getAttribute('aria-checked')).toBe('true');
    expect(document.activeElement).toBe(radios[1]);
    fireEvent.keyDown(radios[1]!, { key: 'ArrowLeft' });
    fireEvent.keyDown(radios[0]!, { key: 'ArrowLeft' });
    expect(radios[2]!.getAttribute('aria-checked')).toBe('true');
    expect(
      screen.getByRole('radiogroup', { name: 'Lọc theo trạng thái' }),
    ).toBeTruthy();
  });
});
