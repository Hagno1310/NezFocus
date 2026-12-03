import { AdminAuditLogQuery } from './audit.contract.js';

describe('AdminAuditLogQuery', () => {
  it('opens on every row, 50 a page', () => {
    expect(AdminAuditLogQuery.parse({})).toEqual({ page: 1, page_size: 50 });
  });

  it('reads an admin, the CLI or the system as the actor', () => {
    for (const actor of ['admin:42', 'cli', 'system'])
      expect(AdminAuditLogQuery.parse({ actor }).actor).toBe(actor);
    expect(AdminAuditLogQuery.safeParse({ actor: 'moderator' }).success).toBe(
      false,
    );
  });

  it('reads several actions from a comma list and refuses an unknown one', () => {
    expect(
      AdminAuditLogQuery.parse({ action: 'MESSAGE_DELETE,USER_SUSPEND' })
        .action,
    ).toEqual(['MESSAGE_DELETE', 'USER_SUSPEND']);
    expect(AdminAuditLogQuery.safeParse({ action: 'VIEW' }).success).toBe(
      false,
    );
  });

  it('takes one day as both ends (SRS from ≤ to)', () => {
    expect(
      AdminAuditLogQuery.safeParse({ from: '2026-09-01', to: '2026-09-01' })
        .success,
    ).toBe(true);
  });

  // CR-29 B7: each of these is 40001.
  it.each([
    [{ range: '7d', from: '2026-09-01', to: '2026-09-30' }],
    [{ from: '2026-09-01' }],
    [{ to: '2026-09-30' }],
    [{ from: '2026-09-30', to: '2026-09-01' }],
    [{ from: '30/09/2026', to: '2026-10-01' }],
    [{ range: '1y' }],
    [{ entry: 'abc' }],
  ])('refuses %j', (query) => {
    expect(AdminAuditLogQuery.safeParse(query).success).toBe(false);
  });
});
