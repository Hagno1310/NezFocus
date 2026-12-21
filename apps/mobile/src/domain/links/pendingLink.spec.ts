import { describe, expect, it } from 'vitest';
import { createPendingLink, type PendingLinkStorage } from './pendingLink';

const NOW = new Date('2026-12-22T01:00:00Z');
const HOUR = 3_600_000;

function memoryStorage(raw: string | null = null) {
  const box = { raw };
  const storage: PendingLinkStorage = {
    load: async () => box.raw,
    save: async (value) => {
      box.raw = value;
    },
    clear: async () => {
      box.raw = null;
    },
  };
  return { box, storage };
}

const channel = {
  route: 'ChannelLink',
  params: { serverId: '128522237920673792', channelId: '128522237920673800' },
} as const;

describe('link đang chờ khi chưa đăng nhập (SRS 7.3.5, 22/12/2026)', () => {
  it('is kept on the phone and still there after the app is killed', async () => {
    const { box, storage } = memoryStorage();
    await createPendingLink(storage, () => NOW).keep(channel);
    const again = createPendingLink(storage, () => NOW);
    await again.restore();
    expect(again.current()).toMatchObject(channel);
    expect(box.raw).not.toBeNull();
  });

  it('opens once: take() hands it over and forgets it', async () => {
    const { box, storage } = memoryStorage();
    const links = createPendingLink(storage, () => NOW);
    await links.keep(channel);
    expect(await links.take()).toMatchObject(channel);
    expect(await links.take()).toBeNull();
    expect(box.raw).toBeNull();
  });

  it('is dropped after 24 hours', async () => {
    const { box, storage } = memoryStorage();
    await createPendingLink(storage, () => NOW).keep(channel);
    const later = createPendingLink(
      storage,
      () => new Date(NOW.getTime() + 25 * HOUR),
    );
    await later.restore();
    expect(later.current()).toBeNull();
    expect(box.raw).toBeNull();
  });

  it('ignores what an older build or a hand wrote', async () => {
    const { storage } = memoryStorage(
      JSON.stringify({
        route: 'ChannelLink',
        params: { serverId: 'abc' },
        savedAt: NOW.toISOString(),
      }),
    );
    const links = createPendingLink(storage, () => NOW);
    await links.restore();
    expect(links.current()).toBeNull();
  });

  it('keeps DM and task links too', async () => {
    const { storage } = memoryStorage();
    const links = createPendingLink(storage, () => NOW);
    await links.keep({ route: 'TaskLink', params: { taskId: '900' } });
    expect(links.current()?.route).toBe('TaskLink');
    await links.keep({
      route: 'DmLink',
      params: { channelId: '901', messageId: '902' },
    });
    expect(links.current()).toMatchObject({ route: 'DmLink' });
  });
});
