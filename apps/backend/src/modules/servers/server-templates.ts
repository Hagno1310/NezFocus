import {
  DEFAULT_EVERYONE_PERMISSIONS,
  permissionBits,
  type ChannelType,
  type FocusControl,
  type Locale,
  type PermissionName,
  type ServerTemplate,
} from '@nezfocus/shared';
import {
  ChannelTypeCode,
  OverwriteTargetCode,
  type OverwriteRow,
  type channels,
  type roles,
  type servers,
} from './servers.schema.js';

type Plan = {
  type: ChannelType;
  name: string;
  focusControl?: FocusControl;
  everyoneDeny?: PermissionName[]; // its own @everyone overwrite, so not synced
  taskBoard?: boolean;
  children?: Plan[];
};

type Template = {
  channels: Plan[];
  ownerRole?: { name: string; permissions: bigint };
};

// REQ-STUDY-05 / NFR-I18N-04: names follow the creator's UI language at creation, then stay as data.
const STUDY_NAMES: Record<
  Locale,
  {
    info: string;
    text: [string, string, string, string, string]; // chao-mung, thong-bao, tai-lieu, hoi-dap, viec-nhom
    rooms: string;
    voice: [string, string];
    lead: string;
  }
> = {
  vi: {
    info: 'THÔNG TIN',
    text: ['chao-mung', 'thong-bao', 'tai-lieu', 'hoi-dap', 'viec-nhom'],
    rooms: 'PHÒNG HỌC',
    voice: ['Phòng học im lặng', 'Phòng thảo luận nhóm'],
    lead: 'Trưởng nhóm',
  },
  en: {
    info: 'INFO',
    text: ['welcome', 'announcements', 'resources', 'q-and-a', 'group-tasks'],
    rooms: 'STUDY ROOMS',
    voice: ['Quiet study room', 'Group discussion room'],
    lead: 'Group Lead',
  },
};

// REQ-SRV-01 names the general template in Vietnamese only, whatever the creator's language.
const general = (): Template => ({
  channels: [
    {
      type: 'category',
      name: 'Kênh chung',
      children: [
        { type: 'text', name: 'general' },
        { type: 'voice', name: 'Phòng thoại chung', focusControl: 'off' },
      ],
    },
  ],
});

// REQ-STUDY-05. The first text channel welcomes.
const studyServer = (locale: Locale): Template => {
  const n = STUDY_NAMES[locale];
  const [, news, , , tasks] = n.text;
  return {
    channels: [
      {
        type: 'category',
        name: n.info,
        children: n.text.map((name) => ({
          type: 'text',
          name,
          // SRS 8.5.3: only the managers post announcements.
          everyoneDeny: name === news ? ['SEND_MESSAGES' as const] : undefined,
          taskBoard: name === tasks || undefined,
        })),
      },
      {
        type: 'category',
        name: n.rooms,
        children: n.voice.map((name) => ({
          type: 'voice',
          name,
          focusControl: 'everyone',
        })),
      },
    ],
    ownerRole: {
      name: n.lead, // SRS 8.5.3
      permissions: permissionBits(
        'MANAGE_STUDY_ROOMS',
        'MANAGE_TASKS',
        'MANAGE_EVENTS',
        'MANAGE_MESSAGES',
        'MODERATE_MEMBERS',
        'KICK_MEMBERS',
      ),
    },
  };
};

const TEMPLATES: Record<ServerTemplate, (locale: Locale) => Template> = {
  general,
  study_server: studyServer,
};

export type ServerRows = {
  server: typeof servers.$inferInsert;
  roles: (typeof roles.$inferInsert)[];
  channels: (typeof channels.$inferInsert)[];
  overwrites: OverwriteRow[];
  ownerRoleIds: bigint[]; // besides @everyone
};

// Every row a new server starts with; the repository writes them in one transaction.
export function buildServer(
  template: ServerTemplate,
  opts: {
    name: string;
    ownerId: bigint;
    now: Date;
    nextId: () => bigint;
    locale?: Locale;
  },
): ServerRows {
  const serverId = opts.nextId();
  const plan = TEMPLATES[template](opts.locale ?? 'vi');
  const rows: ServerRows['channels'] = [];
  const overwrites: OverwriteRow[] = [];
  const add = (p: Plan, position: number, parentId: bigint | null) => {
    const id = opts.nextId();
    rows.push({
      id,
      serverId,
      parentId,
      type: ChannelTypeCode[p.type],
      name: p.name,
      position,
      focusControl: p.focusControl ?? 'off',
      permissionsSynced: !p.everyoneDeny,
      taskBoardEnabled: p.taskBoard ?? false,
      createdAt: opts.now,
    });
    if (p.everyoneDeny)
      overwrites.push({
        channelId: id,
        targetId: serverId, // @everyone
        targetType: OverwriteTargetCode.role,
        allow: 0n,
        deny: permissionBits(...p.everyoneDeny),
      });
    p.children?.forEach((child, i) => add(child, i, id));
  };
  plan.channels.forEach((p, i) => add(p, i, null));

  const everyone = {
    id: serverId,
    serverId,
    name: '@everyone',
    permissions: DEFAULT_EVERYONE_PERMISSIONS,
    position: 0,
    createdAt: opts.now,
  };
  const ownerRole = plan.ownerRole && {
    ...plan.ownerRole,
    id: opts.nextId(),
    serverId,
    position: 1,
    createdAt: opts.now,
  };

  return {
    server: {
      id: serverId,
      name: opts.name,
      ownerId: opts.ownerId,
      template,
      systemChannelId:
        rows.find((c) => c.type === ChannelTypeCode.text)?.id ?? null,
      createdAt: opts.now,
    },
    roles: ownerRole ? [everyone, ownerRole] : [everyone],
    channels: rows,
    overwrites,
    ownerRoleIds: ownerRole ? [ownerRole.id] : [],
  };
}
