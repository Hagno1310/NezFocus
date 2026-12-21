import type { SeedContext } from '../../db/seed.js';
import { PasswordHasher } from '../auth/password-hasher.js';
import { accountsOf, sampleEmail } from '../users/users.seed.js';
import { adminAccounts } from './admin.schema.js';

// SRS 4.11 demo admin; the specs' sample admin (00-components › Dữ liệu mẫu), not a sample user.
export const DEMO_ADMIN = {
  email: 'hieupt1003@gmail.com',
  displayName: 'Hiếu',
} as const;

// W1 / W3 › Thế giới mẫu: the second admin (email fixed in W3: tramnguyen.ops@gmail.com on dev).
export const secondAdmin = (ctx: SeedContext) => ({
  email: sampleEmail(ctx, 'tramnguyen.ops'),
  displayName: 'Trâm',
});

export async function seedAdmins(ctx: SeedContext) {
  const { db, ids, now } = ctx;
  const passwordHash = await new PasswordHasher().hash(
    accountsOf(ctx).password,
  );
  for (const admin of [DEMO_ADMIN, secondAdmin(ctx)]) {
    const created = await db
      .insert(adminAccounts)
      .values({ id: ids.next(), ...admin, passwordHash, createdAt: now })
      .onConflictDoNothing()
      .returning({ id: adminAccounts.id });
    console.log(
      `admins: ${admin.email} ${created.length ? 'created' : 'already there'}`,
    );
  }
}
