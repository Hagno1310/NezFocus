import { emptyKind, filterOf, QUEUE_DEFAULTS, tabOf } from './queue';

describe('tabOf', () => {
  it('reads ?tab=handled, anything else is Đang chờ', () => {
    expect(tabOf('handled')).toBe('handled');
    expect(tabOf(null)).toBe('open');
    expect(tabOf('x')).toBe('open');
  });
});

describe('filterOf (REQ-ADMIN-03 tab, Cần admin, lọc, tìm)', () => {
  const open = { ...QUEUE_DEFAULTS.open.filters, type: [], reason: [] };

  it('Đang chờ starts at Cần admin', () => {
    expect(filterOf('open', open, '')).toEqual({
      status: 'open',
      scope: 'needs_admin',
      type: [],
      reason: [],
    });
  });

  it('passes type, reason and the search through', () => {
    expect(
      filterOf(
        'open',
        { scope: 'all', type: ['message'], reason: ['scam', 'cheating'] },
        ' #57 ',
      ),
    ).toEqual({
      status: 'open',
      scope: 'all',
      type: ['message'],
      reason: ['scam', 'cheating'],
      q: '#57',
    });
  });

  it('Đã xử lý has no Cần admin and filters by handler', () => {
    expect(
      filterOf(
        'handled',
        { handled_by: 'moderator', scope: 'needs_admin', type: [], reason: [] },
        '',
      ),
    ).toEqual({
      status: 'handled',
      scope: 'all',
      type: [],
      reason: [],
      handled_by: 'moderator',
    });
  });

  it('drops values a hand-edited URL made up', () => {
    expect(
      filterOf(
        'handled',
        {
          handled_by: 'all',
          scope: 'weird',
          type: ['x'],
          reason: ['spam', 'y'],
        },
        '',
      ),
    ).toEqual({ status: 'handled', scope: 'all', type: [], reason: ['spam'] });
    expect(
      filterOf('open', { handled_by: 'admin:1', scope: 'admin_only' }, ''),
    ).toEqual({ status: 'open', scope: 'admin_only', type: [], reason: [] });
  });
});

describe('emptyKind (spec W1 › Trạng thái)', () => {
  it('"#999" + Enter that does not exist: case-not-found', () => {
    expect(emptyKind('open', '#999', false, 3, 999)).toEqual({
      kind: 'case-not-found',
      caseNo: 999,
    });
  });

  it('search-empty, then filtered', () => {
    expect(emptyKind('open', 'thảo', true, 3, null)).toEqual({
      kind: 'search',
      q: 'thảo',
    });
    expect(emptyKind('handled', '', true, null, null)).toEqual({
      kind: 'filtered',
    });
  });

  it('Cần admin clear shows the mascot with the hidden count', () => {
    expect(emptyKind('open', '', false, 3, null)).toEqual({
      kind: 'queue-clear',
      notDue: 3,
    });
    expect(emptyKind('handled', '', false, null, null)).toEqual({
      kind: 'none-handled',
    });
  });
});
