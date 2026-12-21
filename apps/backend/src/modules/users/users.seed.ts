import { TERMS_VERSION } from '@nezfocus/shared';
import { and, inArray, isNotNull } from 'drizzle-orm';
import type { SeedContext } from '../../db/seed.js';
import { PasswordHasher } from '../auth/password-hasher.js';
import { users, userSettings } from './users.schema.js';

// Same password as the app's FakeAuthRepository (FAKE_PASSWORD), so Fake and seed sign in alike.
export const DEV_PASSWORD = 'NezFocus@2026';

// docs/design/screens/README.md › Bộ dữ liệu mẫu: the only usernames frames use.
export const SAMPLE_USERS = [
  ['an.nguyen', 'An'],
  ['binh.tran', 'Bình'],
  ['chi.le', 'Chi'],
  ['dung.pham', 'Dũng'],
  ['giang.vo', 'Giang'],
  ['ha.nguyen', 'Hà'],
  ['khanh.le', 'Khánh'],
  ['lan.vu', 'Lan'],
  ['mai.tran', 'Mai'],
  ['minh.do', 'Minh'],
  ['nam.ho', 'Nam'],
  ['quan.ng', 'Quân'],
  ['tuan.hoang', 'Tuấn'],
  ['phuc.le', 'Phúc'],
  ['vu.dang', 'Vũ'],
  ['phong.vu', 'Phong'],
].map(([username, displayName]) => ({ username, displayName }));

// Who the sample accounts are on this database: dev (seed.ts) or the demo server (seed-demo.ts).
export type SeedAccounts = {
  password: string;
  emailDomain: string;
  createdAt?: (username: string) => Date; // unset: the seed run
};

// an.nguyen@gmail.com is spec 01's address.
export const DEV_ACCOUNTS: SeedAccounts = {
  password: DEV_PASSWORD,
  emailDomain: 'gmail.com',
};

export const accountsOf = (ctx: SeedContext) => ctx.accounts ?? DEV_ACCOUNTS;
export const sampleEmail = (ctx: SeedContext, localPart: string) =>
  `${localPart}@${accountsOf(ctx).emailDomain}`;

// Completed accounts (P0-2.2); a taken email or username is skipped so reruns never touch people's own accounts.
export async function seedUsers(ctx: SeedContext) {
  const { db, ids, now } = ctx;
  const accounts = accountsOf(ctx);
  const passwordHash = await new PasswordHasher().hash(accounts.password);
  await db.transaction(async (tx) => {
    const created = await tx
      .insert(users)
      .values(
        SAMPLE_USERS.map((u) => {
          const at = accounts.createdAt?.(u.username) ?? now;
          return {
            id: ids.next(),
            ...u,
            email: sampleEmail(ctx, u.username),
            passwordHash,
            emailVerifiedAt: at,
            termsVersion: TERMS_VERSION,
            termsAcceptedAt: at,
            accountCompletedAt: at,
            createdAt: at,
          };
        }),
      )
      .onConflictDoNothing()
      .returning({ id: users.id });
    if (created.length)
      await tx
        .insert(userSettings)
        .values(created.map(({ id }) => ({ userId: id })));
    console.log(
      `users: ${created.length} created, ${SAMPLE_USERS.length - created.length} already there`,
    );
  });

  // A skipped sample may belong to someone's half-done sign-up: say so instead of failing at sign-in.
  const ready = await db
    .select({ username: users.username })
    .from(users)
    .where(
      and(
        inArray(
          users.email,
          SAMPLE_USERS.map((u) => sampleEmail(ctx, u.username)),
        ),
        isNotNull(users.accountCompletedAt),
      ),
    );
  const readyNames = new Set(ready.map((r) => r.username));
  const blocked = SAMPLE_USERS.filter((u) => !readyNames.has(u.username));
  if (blocked.length)
    console.warn(
      `users: cannot sign in as ${blocked.map((u) => u.username).join(', ')}: ` +
        'the email or username belongs to another account; delete it to reseed',
    );
}
