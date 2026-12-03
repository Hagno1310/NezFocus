import type { AdminOverview, AdminOverviewRange } from '@nezfocus/shared';
import type { AdminOverviewRepository } from '../../domain/overview/AdminOverviewRepository';
import {
  earlyDays,
  worldOverview,
} from '../../domain/overview/overviewFixture';

export type FakeOverviewWorld = 'A' | 'N';

// VITE_FAKE=admin-overview: thế giới A of spec W3 (or N, `early-days`), to set beside the frames.
// ponytail: thế giới K and P (big-numbers, spike-and-gap) are not built; add them to the fixture.
export class FakeAdminOverviewRepository implements AdminOverviewRepository {
  world: FakeOverviewWorld = 'A';
  failing = false;
  delayMs = 300;

  async overview(range: AdminOverviewRange): Promise<AdminOverview> {
    await new Promise((resolve) => setTimeout(resolve, this.delayMs));
    if (this.failing) throw new Error('fake overview failure');
    return this.world === 'N' ? earlyDays(range) : worldOverview(range);
  }
}
