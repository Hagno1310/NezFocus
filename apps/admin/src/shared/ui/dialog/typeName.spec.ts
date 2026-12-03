import { typedNameMatches } from './typeName';

describe('typedNameMatches (C-53 type-name, REQ-ADMIN-05 AC2)', () => {
  const NAME = 'Chợ tài liệu K22';

  it('matches the exact name, spaces at both ends ignored', () => {
    expect(typedNameMatches('Chợ tài liệu K22', NAME)).toBe(true);
    expect(typedNameMatches('  Chợ tài liệu K22 ', NAME)).toBe(true);
  });

  it('is case and accent sensitive', () => {
    expect(typedNameMatches('chợ tài liệu k22', NAME)).toBe(false);
    expect(typedNameMatches('Cho tai lieu K22', NAME)).toBe(false);
  });

  it('never matches an empty box', () => {
    expect(typedNameMatches('', NAME)).toBe(false);
    expect(typedNameMatches('   ', '')).toBe(false);
  });
});
