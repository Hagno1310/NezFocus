import {
  AdminReportFilter,
  AdminReportListQuery,
  adminReportFilePath,
  caseNoOf,
} from './reports.contract.js';

describe('AdminReportListQuery', () => {
  it('opens on the waiting tab, scope "Cần admin", 50 a page', () => {
    expect(AdminReportListQuery.parse({})).toEqual({
      page: 1,
      page_size: 50,
      status: 'open',
      scope: 'needs_admin',
    });
  });

  it('shows every scope on the handled tab by default', () => {
    expect(AdminReportListQuery.parse({ status: 'handled' }).scope).toBe('all');
  });

  it('reads several types and reasons from a comma list, each once', () => {
    const q = AdminReportListQuery.parse({
      type: 'message,user,message',
      reason: 'cheating,scam',
    });
    expect(q.type).toEqual(['message', 'user']);
    expect(q.reason).toEqual(['cheating', 'scam']);
  });

  it.each([
    [{ type: 'channel' }],
    [{ reason: 'rude' }],
    [{ status: 'handled', scope: 'needs_admin' }],
    [{ status: 'open', handled_by: 'moderator' }],
    [{ status: 'handled', handled_by: 'admin:abc' }],
  ])('rejects %j', (query) => {
    expect(AdminReportListQuery.safeParse(query).success).toBe(false);
  });

  it('filters the handled tab by one admin or by moderators', () => {
    expect(
      AdminReportFilter.parse({ status: 'handled', handled_by: 'admin:12' })
        .handled_by,
    ).toBe('admin:12');
    expect(
      AdminReportFilter.parse({ status: 'handled', handled_by: 'moderator' })
        .handled_by,
    ).toBe('moderator');
  });
});

describe('caseNoOf', () => {
  it.each([
    ['57', 57],
    ['#57', 57],
    [' #57 ', 57],
    ['khanh', null],
    ['#', null],
    ['57a', null],
    [undefined, null],
  ])('%j → %j', (q, expected) => {
    expect(caseNoOf(q)).toBe(expected);
  });
});

it('builds the admin image path of a case', () => {
  expect(adminReportFilePath(57, '9', 'thumbnail')).toBe(
    '/admin/reports/57/attachments/9/thumbnail',
  );
});
