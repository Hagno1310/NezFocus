import { describe, expect, it } from 'vitest';
import { parseDispatch } from '../gateway/events.contract.js';
import { MessageResponse } from '../messages/message.contract.js';
import { NotificationData } from '../notifications/notification.contract.js';
import { PushPayload } from '../notifications/push.contract.js';
import { ChannelResponse } from '../servers/channel.contract.js';
import {
  CreateTaskRequest,
  MyTasksQuery,
  SetTaskBoardRequest,
  Task,
  TaskHistoryEntry,
  TaskHistoryQuery,
  TaskListQuery,
  UpdateTaskRequest,
  taskLink,
} from './task.contract.js';

const person = {
  id: '200',
  username: 'binh.tran',
  display_name: 'Bình',
  avatar: null,
};
const sample: Task = {
  id: '9001',
  channel_id: '50',
  channel_name: 'viec-nhom',
  server_id: '40',
  server_name: 'Ôn thi Giải tích 2',
  title: 'Nộp báo cáo giữa kỳ',
  description: null,
  status: 'todo',
  due_at: '2026-10-23T16:59:00.000Z',
  completed_at: null,
  creator: { ...person, left_server: false },
  assignees: [
    {
      ...person,
      id: '100',
      can_view: true,
      added_at: '2026-10-17T14:40:00.000Z',
    },
  ],
  created_at: '2026-10-15T15:30:00.000Z',
  updated_at: '2026-10-18T13:05:00.000Z',
};

describe('CreateTaskRequest (REQ-STUDY-06)', () => {
  it('takes a title up to 200 and a description up to 2000', () => {
    const ok = CreateTaskRequest.safeParse({
      title: 'x'.repeat(200),
      description: 'y'.repeat(2000),
    });
    expect(ok.success).toBe(true);
    expect(ok.data?.assignee_ids).toEqual([]);
    expect(ok.data?.due_at).toBeNull();
    expect(
      CreateTaskRequest.safeParse({ title: 'x'.repeat(201) }).success,
    ).toBe(false);
    expect(
      CreateTaskRequest.safeParse({ title: 'a', description: 'y'.repeat(2001) })
        .success,
    ).toBe(false);
  });

  it('needs a title after trimming', () => {
    expect(CreateTaskRequest.safeParse({ title: '   ' }).success).toBe(false);
    expect(CreateTaskRequest.parse({ title: '  Đọc  ' }).title).toBe('Đọc');
  });

  it('turns an empty description into none', () => {
    expect(
      CreateTaskRequest.parse({ title: 'a', description: '  ' }).description,
    ).toBeNull();
  });

  it('counts the title in NFC, as it is saved', () => {
    const decomposed = 'é'.repeat(200); // 400 code units, 200 letters
    expect(CreateTaskRequest.safeParse({ title: decomposed }).success).toBe(
      true,
    );
  });

  it('refuses the same assignee twice', () => {
    expect(
      CreateTaskRequest.safeParse({ title: 'a', assignee_ids: ['1', '1'] })
        .success,
    ).toBe(false);
  });
});

describe('UpdateTaskRequest', () => {
  it('needs at least one field', () => {
    expect(UpdateTaskRequest.safeParse({}).success).toBe(false);
    expect(UpdateTaskRequest.safeParse({ status: 'done' }).success).toBe(true);
    expect(UpdateTaskRequest.safeParse({ due_at: null }).success).toBe(true);
  });

  it('knows only todo / doing / done', () => {
    expect(UpdateTaskRequest.safeParse({ status: 'archived' }).success).toBe(
      false,
    );
  });
});

describe('queries', () => {
  it('trims q and drops it when empty', () => {
    expect(TaskListQuery.parse({ q: '  de cuong ' }).q).toBe('de cuong');
    expect(TaskListQuery.parse({ q: '   ' }).q).toBeUndefined();
  });

  it('filters my tasks by server', () => {
    expect(MyTasksQuery.parse({ server_id: '40' }).server_id).toBe('40');
  });

  it('pages history 50 at a time by default', () => {
    expect(TaskHistoryQuery.parse({}).limit).toBe(50);
    expect(TaskHistoryQuery.parse({ limit: '20', before: '9' })).toEqual({
      limit: 20,
      before: '9',
    });
  });

  it('switches the board with a boolean', () => {
    expect(SetTaskBoardRequest.safeParse({ enabled: 'yes' }).success).toBe(
      false,
    );
  });
});

describe('TaskHistoryEntry', () => {
  it('carries the values each action needs', () => {
    const entry = TaskHistoryEntry.parse({
      id: '1',
      actor: person,
      created_at: sample.created_at,
      action: 'status_changed',
      old: 'doing',
      new: 'done',
    });
    expect(entry.action).toBe('status_changed');
    expect(
      TaskHistoryEntry.safeParse({
        id: '2',
        actor: person,
        created_at: sample.created_at,
        action: 'assignee_removed',
        user: person,
        left_server: true,
      }).success,
    ).toBe(true);
  });
});

describe('events and links', () => {
  it('parses TASK_CREATE / UPDATE / DELETE', () => {
    expect(parseDispatch({ op: 0, t: 'TASK_CREATE', s: 1, d: sample })?.t).toBe(
      'TASK_CREATE',
    );
    expect(
      parseDispatch({
        op: 0,
        t: 'TASK_UPDATE',
        s: 2,
        d: { ...sample, updated_by: '200' },
      })?.d,
    ).toMatchObject({ updated_by: '200' });
    expect(
      parseDispatch({
        op: 0,
        t: 'TASK_DELETE',
        s: 3,
        d: { id: '9001', channel_id: '50', server_id: '40', deleted_by: '200' },
      })?.t,
    ).toBe('TASK_DELETE');
  });

  it('links a task on nezfocus.campusgig.tech', () => {
    expect(taskLink('9001')).toBe('https://nezfocus.campusgig.tech/tasks/9001');
  });

  it('says whether a channel has its Task Board on', () => {
    expect(ChannelResponse.shape.task_board_enabled.parse(true)).toBe(true);
  });
});

describe('inbox, push and the reminder line (CR-28 #50)', () => {
  it('describes task_assigned / task_reminder / task_unassigned', () => {
    const ids = { task_id: '9001', server_id: '40', channel_id: '50' };
    expect(
      NotificationData.task_assigned.parse({
        ...ids,
        actor_id: '200',
        title: 'Nộp báo cáo',
        due_at: null,
      }),
    ).toBeTruthy();
    expect(
      NotificationData.task_reminder.safeParse({
        ...ids,
        title: 'Nộp báo cáo',
        due_at: sample.due_at,
        window: '2h',
        unassigned: false,
      }).success,
    ).toBe(true);
    expect(
      NotificationData.task_unassigned.safeParse({
        ...ids,
        actor_id: '200',
        title: 'Nộp báo cáo',
        reason: 'quit',
      }).success,
    ).toBe(false);
  });

  it('lets a push carry the task it opens', () => {
    const p = PushPayload.parse({
      type: 'deadline',
      id: '1',
      task_id: '9001',
      title: 'Còn 2 giờ tới hạn: Nộp báo cáo',
      body: 'Hạn 23/10 · 23:59',
    });
    expect(p.task_id).toBe('9001');
  });

  it('reads the TASK_REMINDER system message', () => {
    const m = MessageResponse.parse({
      id: '7',
      channel_id: '50',
      author: person,
      content: '',
      nonce: null,
      mention_user_ids: [],
      mention_role_ids: [],
      mention_everyone: false,
      reply_to_id: null,
      edited_at: null,
      pinned_at: null,
      created_at: sample.created_at,
      type: 'task_reminder',
      system_data: {
        task_id: '9001',
        title: 'Đọc tài liệu chương 5',
        window: '2h',
        user_ids: ['100', '200'],
      },
    });
    expect(m.type).toBe('task_reminder');
  });
});
