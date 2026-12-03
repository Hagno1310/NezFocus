import type { SeedContext } from '../../db/seed.js';
import { PasswordHasher } from '../auth/password-hasher.js';
import { DEV_PASSWORD } from '../users/users.seed.js';
import { adminAccounts } from './admin.schema.js';

// SRS 4.11 demo admin; the specs' sample admin (00-components › Dữ liệu mẫu), not a sample user.
export const DEMO_ADMIN = {
  email: 'hieupt1003@gmail.com',
  displayName: 'Hiếu',
} as const;

// W1 / W3 › Thế giới mẫu: the second admin (email fixed in W3).
export const SECOND_ADMIN = {
  email: 'tramnguyen.ops@gmail.com',
  displayName: 'Trâm',
} as const;

export async function seedAdmins({ db, ids, now }: SeedContext) {
  const passwordHash = await new PasswordHasher().hash(DEV_PASSWORD);
  for (const admin of [DEMO_ADMIN, SECOND_ADMIN]) {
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
