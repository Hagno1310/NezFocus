import { z } from 'zod';

// REQ-ADMIN-01 "Danh sách (mọi trang)": 25 / 50 / 100 a page, 50 to begin with.
export const ADMIN_PAGE_SIZES = [25, 50, 100] as const;
export const ADMIN_DEFAULT_PAGE_SIZE = 50;

export const AdminPageQuery = z.object({
  page: z.coerce.number().int().min(1).default(1),
  page_size: z.coerce
    .number()
    .pipe(z.union(ADMIN_PAGE_SIZES.map((n) => z.literal(n))))
    .default(ADMIN_DEFAULT_PAGE_SIZE),
});
export type AdminPageQuery = z.infer<typeof AdminPageQuery>;

export const SortDir = z.enum(['asc', 'desc']);
export type SortDir = z.infer<typeof SortDir>;

// SRS 5.3: sort / dir only on the lists that offer them; another column → 40001. A first click
// sorts descending (REQ-ADMIN-01), so desc is the default.
export const adminSortQuery = <const C extends readonly [string, ...string[]]>(
  columns: C,
  defaultColumn: C[number],
) =>
  z.object({
    sort: z.enum(columns).default(defaultColumn),
    dir: SortDir.default('desc'),
  });

// A page past the end comes back with no items and the real total.
export const adminPage = <T extends z.ZodType>(item: T) =>
  z.object({
    items: z.array(item),
    total: z.number().int().min(0),
    page: z.number().int().min(1),
    page_size: z.number().int(),
  });
export type AdminPage<T> = {
  items: T[];
  total: number;
  page: number;
  page_size: number;
};
