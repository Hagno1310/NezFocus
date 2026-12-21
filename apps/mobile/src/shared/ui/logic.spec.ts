import { describe, expect, it } from 'vitest';
import {
  fitTileWidth,
  statWords,
  arcDash,
  clockText,
  dialogLayout,
  nextCode,
  passwordRuleStates,
  typedNameMatches,
  CODE_LENGTH,
} from './logic';

describe('passwordRuleStates (C-02 › PasswordRules)', () => {
  it('marks each rule met or unmet while typing', () => {
    expect(
      passwordRuleStates(['MISSING_UPPERCASE', 'MISSING_SPECIAL'], false),
    ).toEqual([
      ['TOO_SHORT', 'met'],
      ['MISSING_UPPERCASE', 'unmet'],
      ['MISSING_LOWERCASE', 'met'],
      ['MISSING_DIGIT', 'met'],
      ['MISSING_SPECIAL', 'unmet'],
    ]);
  });

  it('turns unmet rules into errors after submit (S-ONB-01 field-error)', () => {
    const states = passwordRuleStates(['MISSING_UPPERCASE'], true);
    expect(states.find(([r]) => r === 'MISSING_UPPERCASE')?.[1]).toBe('error');
    expect(states.find(([r]) => r === 'TOO_SHORT')?.[1]).toBe('met');
  });

  it('ignores issues that are not in the grid (CR-16: same-as-email shows under the field)', () => {
    const states = passwordRuleStates(
      ['SAME_AS_PERSONAL_INFO', 'TOO_LONG'],
      true,
    );
    expect(states.every(([, s]) => s === 'met')).toBe(true);
  });
});

describe('nextCode (C-24 CodeInput)', () => {
  it('keeps digits only, up to 6', () => {
    expect(CODE_LENGTH).toBe(6);
    expect(nextCode('', '48 2-913 77', false)).toBe('482913');
  });

  it('accepts a pasted or OS-suggested full code in one go', () => {
    expect(nextCode('', '482913', false)).toBe('482913');
  });

  it('after an error, typing a new digit clears and starts again', () => {
    expect(nextCode('482913', '4829137', true)).toBe('7');
  });

  it('after an error, a pasted full code replaces the old one', () => {
    expect(nextCode('482913', '105264', true)).toBe('105264');
  });

  it('after an error, backspace clears everything', () => {
    expect(nextCode('482913', '48291', true)).toBe('');
  });
});

describe('dialogLayout (C-09 › Nút của Dialog)', () => {
  it('two short buttons sit side by side', () => {
    expect(dialogLayout(['Hủy', 'Vào phòng'])).toBe('row');
  });

  it('a label longer than 2 words stacks the buttons full width', () => {
    expect(dialogLayout(['Để sau', 'Dừng phiên cho cả phòng'])).toBe('column');
  });

  it('a single button stacks full width', () => {
    expect(dialogLayout(['Đã hiểu'])).toBe('column');
  });
});

describe('arcDash', () => {
  it('draws one solid span from `from` to `to`', () => {
    expect(arcDash(100, 30, 100)).toEqual([0, 30, 70, 100]);
  });
  it('draws nothing for an empty span', () => {
    expect(arcDash(100, 40, 40)).toEqual([0, 100]);
  });
});

describe('clockText', () => {
  it('is mm:ss, rounding a part second up', () => {
    expect(clockText(32 * 60_000 + 9_400)).toBe('32:10');
    expect(clockText(0)).toBe('00:00');
    expect(clockText(120 * 60_000)).toBe('120:00');
  });
});

describe('typedNameMatches (S-MOD-03 `type-name-match`)', () => {
  it('ignores case, accents and extra spaces', () => {
    expect(typedNameMatches(' phong hoc  im lang ', 'Phòng học im lặng')).toBe(
      true,
    );
    expect(typedNameMatches('Đề cương', 'de cuong')).toBe(true);
    expect(typedNameMatches('Phòng học', 'Phòng học im lặng')).toBe(false);
    expect(typedNameMatches('', '')).toBe(false);
  });
});

describe('fitTileWidth (S-ROOM-02 Lưới)', () => {
  it('a lone tile shrinks so its 3:4 height fits the box', () => {
    expect(fitTileWidth(328, 1, 240, 8)).toBe(180);
  });

  it('keeps the width when it already fits, or before the box is measured', () => {
    expect(fitTileWidth(160, 4, 600, 8)).toBe(160);
    expect(fitTileWidth(328, 1, 0, 8)).toBe(328);
  });

  it('two rows share the height; three rows and more scroll instead', () => {
    expect(fitTileWidth(160, 4, 408, 8)).toBe(150);
    expect(fitTileWidth(160, 6, 300, 8)).toBe(160);
  });
});

describe('statWords (04 › Số)', () => {
  it('keeps the unit words together, numbers alone', () => {
    expect(statWords('11 ngày liên tiếp')).toEqual(['11', 'ngày liên tiếp']);
    expect(statWords('1 giờ 3 phút tuần này')).toEqual([
      '1',
      'giờ',
      '3',
      'phút tuần này',
    ]);
  });
});
