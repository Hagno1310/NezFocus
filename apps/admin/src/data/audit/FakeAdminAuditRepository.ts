import { addDays, type AdminAuditItem } from '@nezfocus/shared';
import type { AdminAuditRepository } from '../../domain/audit/AdminAuditRepository';
import {
  AUDIT_TODAY,
  auditAdmins,
  auditRows,
  type AuditWorld,
} from '../../domain/audit/auditFixture';
import type { AuditListParams } from '../../domain/audit/auditText';

const RANGE_DAYS = { today: 1, '7d': 7, '30d': 30 } as const;
const dayStart = (day: string) => Date.parse(`${day}T00:00:00+07:00`);

// The API's filter, on the fixture (admin-audit.service on the backend).
function keeps(item: AdminAuditItem, p: AuditListParams): boolean {
  const a = item.actor;
  if (p.actor === 'cli' && a.kind !== 'cli') return false;
  if (p.actor === 'system' && a.kind !== 'system') return false;
  if (
    p.actor?.startsWith('admin:') &&
    !(a.kind === 'admin' && `admin:${a.id}` === p.actor)
  )
    return false;
  if (p.action) {
    const actions = p.action.split(',');
    const lockDeleting =
      item.action === 'USER_SUSPEND' &&
      item.message_deleted &&
      actions.includes('MESSAGE_DELETE');
    if (!actions.includes(item.action) && !lockDeleting) return false;
  }
  const at = Date.parse(item.at);
  if (
    p.range &&
    at < dayStart(addDays(AUDIT_TODAY, -(RANGE_DAYS[p.range] - 1)))
  )
    return false;
  if (
    p.from &&
    p.to &&
    (at < dayStart(p.from) || at >= dayStart(addDays(p.to, 1)))
  )
    return false;
  return true;
}

// VITE_FAKE=admin-audit: thế giới A of spec W3 (or K, L, M, H), to set beside the frames.
export class FakeAdminAuditRepository implements AdminAuditRepository {
  world: AuditWorld = 'A';
  failing = false;
  delayMs = 300;

  private async wait() {
    await new Promise((resolve) => setTimeout(resolve, this.delayMs));
    if (this.failing) throw new Error('fake audit failure');
  }

  async list(p: AuditListParams) {
    await this.wait();
    const rows = auditRows(this.world).filter((r) => keeps(r, p));
    const at = p.entry ? rows.findIndex((r) => r.id === p.entry) : -1;
    const page = at >= 0 ? Math.floor(at / p.page_size) + 1 : p.page;
    return {
      items: rows.slice((page - 1) * p.page_size, page * p.page_size),
      total: rows.length,
      page,
      page_size: p.page_size,
      entry: at >= 0 ? p.entry! : null,
    };
  }

  async admins() {
    await this.wait();
    return auditAdmins(this.world);
  }
}
