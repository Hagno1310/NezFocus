import { AdminPageQuery, adminSortQuery } from './pagination.contract.js';

describe('AdminPageQuery', () => {
  it('starts on page 1 with 50 a page', () => {
    expect(AdminPageQuery.parse({})).toEqual({ page: 1, page_size: 50 });
  });

  it('reads query-string numbers', () => {
    expect(AdminPageQuery.parse({ page: '3', page_size: '25' })).toEqual({
      page: 3,
      page_size: 25,
    });
  });

  it.each(['10', '0', '200', 'abc'])('rejects page_size %s', (size) => {
    expect(AdminPageQuery.safeParse({ page_size: size }).success).toBe(false);
  });

  it('rejects page 0', () => {
    expect(AdminPageQuery.safeParse({ page: '0' }).success).toBe(false);
  });
});

describe('adminSortQuery', () => {
  const Sort = adminSortQuery(['created_at', 'username'], 'created_at');

  it('sorts by the default column, descending, when nothing is asked', () => {
    expect(Sort.parse({})).toEqual({ sort: 'created_at', dir: 'desc' });
  });

  it('rejects a column the list does not offer', () => {
    expect(Sort.safeParse({ sort: 'password_hash' }).success).toBe(false);
  });
});
