import {
  DEFAULT_EVERYONE_PERMISSIONS,
  ErrorCode,
  ROLE_COLORS,
} from '@nezfocus/shared';
import { describe, expect, it } from 'vitest';
import {
  createFakeServerRepository,
  FAKE_FULL_NAME,
  FAKE_NETWORK_NAME,
} from './FakeServerRepository';
import { FAKE_PASSWORD } from '../auth/FakeAuthRepository';

const repo = createFakeServerRepository(0);

describe('FakeServerRepository (EXPO_PUBLIC_FAKE=servers)', () => {
  it('builds the general template like SRV-01 AC1', async () => {
    const s = await repo.createServer({
      name: 'CLB Guitar PTIT',
      template: 'general',
    });
    expect(s.channels.map((c) => [c.type, c.name])).toEqual([
      ['category', 'Kênh chung'],
      ['text', 'general'],
      ['voice', 'Phòng thoại chung'],
    ]);
    expect(s.system_channel_id).toBe(s.channels[1]!.id);
    expect(s.roles[0]!.permissions).toBe(String(DEFAULT_EVERYONE_PERMISSIONS));
  });

  it('builds the Study Server template like STUDY-05 AC1', async () => {
    const s = await repo.createServer({
      name: 'Ôn thi Giải tích 2',
      template: 'study_server',
    });
    expect(s.channels.map((c) => c.name)).toEqual([
      'THÔNG TIN',
      'chao-mung',
      'thong-bao',
      'tai-lieu',
      'hoi-dap',
      'viec-nhom',
      'PHÒNG HỌC',
      'Phòng học im lặng',
      'Phòng thảo luận nhóm',
    ]);
    expect(s.system_channel_id).toBe(s.channels[1]!.id);
  });

  it('plays 40011, 40001 and a lost request', async () => {
    const code = (name: string, template = 'general' as const) =>
      repo
        .createServer({ name, template })
        .catch((e: { code?: number }) => e.code ?? e);
    expect(await code(FAKE_FULL_NAME)).toBe(ErrorCode.MaxServersReached);
    expect(await code('A')).toBe(ErrorCode.ValidationError);
    expect(await code(FAKE_NETWORK_NAME)).toBeInstanceOf(TypeError);
  });

  it('lists the three sample servers; "Ôn thi Giải tích 2" opens on #chao-mung (02 › Dữ liệu mẫu)', async () => {
    const repo = createFakeServerRepository(0);
    expect(repo.summaries().map((s) => s.name)).toEqual([
      'Ôn thi Giải tích 2',
      'Nhóm đồ án Mobile',
      'CLB Guitar PTIT',
    ]);
    const s = await repo.getServer('100');
    const info = s.channels.find((c) => c.name === 'THÔNG TIN')!;
    expect(
      s.channels.filter((c) => c.parent_id === info.id).map((c) => c.name),
    ).toEqual(['chao-mung', 'thong-bao', 'tai-lieu', 'hoi-dap', 'viec-nhom']);
    expect(s.system_channel_id).toBe(s.channels[1]!.id);
    expect(
      s.channels.filter((c) => c.type === 'voice').map((c) => c.focus_control),
    ).toEqual(['everyone', 'everyone']);
    await expect(repo.getServer('999')).rejects.toMatchObject({
      code: ErrorCode.NotFound,
    });
  });

  it('a created server can be read back', async () => {
    const created = await repo.createServer({
      name: 'CLB Guitar PTIT',
      template: 'general',
    });
    expect(await repo.getServer(created.id)).toEqual(created);
  });
});

describe('FakeServerRepository channels (REQ-SRV-02)', () => {
  const fresh = () => createFakeServerRepository(0);
  const byName = async (r: ReturnType<typeof fresh>, name: string) =>
    (await r.getServer('100')).channels.find((c) => c.name === name)!;

  it('creates a text channel normalized, last in its category', async () => {
    const r = fresh();
    const info = await byName(r, 'THÔNG TIN');
    const c = await r.createChannel('100', {
      type: 'text',
      name: 'Tài liệu chương 5',
      parent_id: info.id,
    });
    expect(c).toMatchObject({
      name: 'tài-liệu-chương-5',
      parent_id: info.id,
      position: 5,
    });
  });

  it('a duplicate is 40001 on name; a voice channel follows the template', async () => {
    const r = fresh();
    const rooms = await byName(r, 'PHÒNG HỌC');
    await expect(
      r.createChannel('100', {
        type: 'voice',
        name: 'phòng học im lặng',
        parent_id: rooms.id,
      }),
    ).rejects.toMatchObject({
      code: ErrorCode.ValidationError,
      errors: { name: [{ code: 'DUPLICATE_NAME' }] },
    });
    const v = await r.createChannel('100', {
      type: 'voice',
      name: 'Phòng ôn đề',
      parent_id: rooms.id,
    });
    expect(v.focus_control).toBe('everyone');
  });

  it('moves, renames and deletes a category (children go to the top group)', async () => {
    const r = fresh();
    const rooms = await byName(r, 'PHÒNG HỌC');
    const quiet = await byName(r, 'Phòng học im lặng');
    await r.setChannelPositions('100', [
      { id: quiet.id, position: 0, parent_id: null },
    ]);
    expect((await byName(r, 'Phòng học im lặng')).parent_id).toBeNull();
    await r.updateChannel(rooms.id, { name: 'Phòng ôn' });
    await r.deleteChannel(rooms.id);
    const after = (await r.getServer('100')).channels;
    expect(after.some((c) => c.name === 'Phòng ôn')).toBe(false);
    expect(
      after.find((c) => c.name === 'Phòng thảo luận nhóm')!.parent_id,
    ).toBeNull();
  });

  it('deleting the welcome channel clears it (SRV-01 v1.9)', async () => {
    const r = fresh();
    const welcome = await byName(r, 'chao-mung');
    await r.deleteChannel(welcome.id);
    expect((await r.getServer('100')).system_channel_id).toBeNull();
  });

  it('S-SET-02: the sample roles with counts; create on top, duplicate / reserved / 40301 / 40302', async () => {
    const fresh = createFakeServerRepository(0);
    const roles = await fresh.listRoles('100');
    expect(roles.map((r) => [r.name, r.member_count])).toEqual([
      ['Quản trị', 1],
      ['Trưởng nhóm', 2],
      ['Điều phối phòng học', 1],
      ['@everyone', 24],
    ]);
    expect((await fresh.getServer('100')).me.role_ids).toEqual([roles[1]!.id]);
    const created = await fresh.createRole('100', {
      name: 'Thư ký',
      color: ROLE_COLORS[0],
    });
    expect(created).toMatchObject({ position: 4, color: ROLE_COLORS[0] });
    expect(created.permissions).not.toBe('0');
    const field = (p: Promise<unknown>) =>
      p.catch(
        (e: { code?: number; errors?: Record<string, { code: string }[]> }) =>
          e.errors ? Object.values(e.errors)[0]![0]!.code : e.code,
      );
    expect(await field(fresh.createRole('100', { name: 'trưởng nhóm' }))).toBe(
      'DUPLICATE_NAME',
    );
    expect(
      await field(fresh.updateRole('100', created.id, { name: 'everyone' })),
    ).toBe('RESERVED_NAME');
    expect(
      await field(fresh.updateRole('100', created.id, { name: 'Ngang bạn' })),
    ).toBe(ErrorCode.InsufficientRoleHierarchy);
    expect(
      await field(fresh.updateRole('100', created.id, { name: 'Hết quyền' })),
    ).toBe(ErrorCode.Forbidden);
  });
});

describe('FakeServerRepository leave / delete / transfer (SRV-05)', () => {
  const code = (p: Promise<unknown>) =>
    p.then(
      () => 0,
      (e: { code: number }) => e.code,
    );

  it('the Owner cannot leave (40012); delete → listed, restore → back', async () => {
    const r = createFakeServerRepository(0);
    expect(await code(r.leaveServer('100'))).toBe(ErrorCode.OwnerCannotLeave);
    const before = (await r.listDeletedServers()).length;
    await r.deleteServer('100');
    expect(await code(r.getServer('100'))).toBe(ErrorCode.NotFound);
    expect((await r.listDeletedServers()).map((s) => s.id)).toContain('100');
    expect((await r.restoreServer('100')).id).toBe('100');
    expect(await r.listDeletedServers()).toHaveLength(before);
  });

  it('transfer: wrong password 40102, the 5th 40029; a non-member 40401', async () => {
    const r = createFakeServerRepository(0);
    for (let i = 0; i < 4; i++)
      expect(await code(r.transferOwner('100', '1', 'sai'))).toBe(
        ErrorCode.InvalidCredentials,
      );
    expect(await code(r.transferOwner('100', '1', 'sai'))).toBe(
      ErrorCode.RateLimited,
    );
    const fresh = createFakeServerRepository(0);
    expect(await code(fresh.transferOwner('100', '99', FAKE_PASSWORD))).toBe(
      ErrorCode.NotFound,
    );
  });
});
