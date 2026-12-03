import { reportQuery } from './RemoteAdminReportsRepository';

describe('reportQuery', () => {
  it('joins lists with commas and leaves empty filters out', () => {
    expect(
      reportQuery({
        status: 'open',
        scope: 'needs_admin',
        type: [],
        reason: ['scam', 'cheating'],
        q: '#57',
        page: 2,
        page_size: 50,
      }),
    ).toBe(
      'status=open&scope=needs_admin&reason=scam%2Ccheating&q=%2357&page=2&page_size=50',
    );
  });
});
