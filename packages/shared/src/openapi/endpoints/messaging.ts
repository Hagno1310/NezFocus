import { z } from 'zod';
import {
  ATTACHMENT_VARIANTS,
  AttachmentResponse,
  AttachmentRoutes,
  AttachmentUploadResponse,
  CreateAttachmentRequest,
} from '../../attachments/attachment.contract.js';
import { ErrorCode as E } from '../../errors.js';
import {
  CreateMessageRequest,
  EditMessageRequest,
  MessageHistoryQuery,
  MessageListResponse,
  MessageResponse,
  MessageRoutes,
  ReactionEmoji,
  ReactionUsersResponse,
} from '../../messages/message.contract.js';
import { TypingRoutes } from '../../messages/typing.contract.js';
import {
  ListNotificationsQuery,
  MarkNotificationsReadRequest,
  NotificationPage,
  NotificationRoutes,
} from '../../notifications/notification.contract.js';
import { endpoints } from '../endpoint.js';

const emoji = { emoji: ReactionEmoji };

export const messageEndpoints = endpoints('Messages', [
  {
    method: 'get',
    path: MessageRoutes.list,
    summary:
      'Lịch sử tin nhắn của kênh (cũ trước), theo before / after / around',
    req: ['REQ-SEARCH-02'],
    query: MessageHistoryQuery,
    status: 200,
    response: MessageListResponse,
    errors: [E.NotFound],
  },
  {
    method: 'post',
    path: MessageRoutes.list,
    summary: 'Gửi tin nhắn',
    req: ['REQ-MSG-01', 'REQ-MSG-08', 'REQ-MSG-09'],
    body: CreateMessageRequest,
    status: 201,
    response: MessageResponse,
    errors: [
      E.RateLimited,
      E.Forbidden,
      E.CannotMessageUser,
      E.MemberTimedOut,
      E.NotFound,
      E.IdempotencyKeyReused,
    ],
  },
  {
    method: 'post',
    path: MessageRoutes.ack,
    summary: 'Đánh dấu đã đọc tới tin này',
    req: ['REQ-NOTIF-01'],
    status: 204,
    errors: [E.NotFound],
  },
  {
    method: 'patch',
    path: MessageRoutes.message,
    summary: 'Sửa tin nhắn của mình',
    req: ['REQ-MSG-05'],
    body: EditMessageRequest,
    status: 200,
    response: MessageResponse,
    errors: [E.Forbidden, E.NotFound],
  },
  {
    method: 'delete',
    path: MessageRoutes.message,
    summary: 'Xóa tin nhắn',
    req: ['REQ-MSG-05'],
    status: 204,
    errors: [E.Forbidden, E.NotFound],
  },
  {
    method: 'put',
    path: MessageRoutes.myReaction,
    summary: 'Thả reaction',
    req: ['REQ-MSG-05'],
    params: emoji,
    status: 204,
    errors: [
      E.RateLimited,
      E.Forbidden,
      E.CannotMessageUser,
      E.NotFound,
      E.MaxReactionsReached,
    ],
  },
  {
    method: 'delete',
    path: MessageRoutes.myReaction,
    summary: 'Gỡ reaction của mình',
    req: ['REQ-MSG-05'],
    params: emoji,
    status: 204,
    errors: [E.RateLimited, E.Forbidden, E.CannotMessageUser, E.NotFound],
  },
  {
    method: 'get',
    path: MessageRoutes.reaction,
    summary: 'Ai đã thả emoji này (cũ trước, tối đa 100)',
    params: emoji,
    status: 200,
    response: ReactionUsersResponse,
    errors: [E.NotFound],
  },
  {
    method: 'get',
    path: MessageRoutes.pins,
    summary: 'Tin đã ghim của kênh (ghim mới trước)',
    req: ['REQ-MSG-10'],
    status: 200,
    response: MessageListResponse,
    errors: [E.NotFound],
  },
  {
    method: 'put',
    path: MessageRoutes.pin,
    summary: 'Ghim tin nhắn',
    req: ['REQ-MSG-10'],
    status: 204,
    errors: [E.Forbidden, E.CannotMessageUser, E.NotFound, E.MaxPinsReached],
  },
  {
    method: 'delete',
    path: MessageRoutes.pin,
    summary: 'Bỏ ghim tin nhắn',
    req: ['REQ-MSG-10'],
    status: 204,
    errors: [E.Forbidden, E.CannotMessageUser, E.NotFound],
  },
  {
    method: 'post',
    path: TypingRoutes.start,
    summary: 'Báo đang gõ',
    req: ['REQ-MSG-06'],
    status: 204,
    errors: [E.Forbidden, E.CannotMessageUser, E.NotFound],
  },
]);

export const attachmentEndpoints = endpoints('Attachments', [
  {
    method: 'post',
    path: AttachmentRoutes.create,
    summary: 'Xin URL tải lên cho avatar, icon server hoặc ảnh tin nhắn',
    req: ['REQ-AUTH-06', 'REQ-SRV-01', 'REQ-MSG-04'],
    body: CreateAttachmentRequest,
    status: 201,
    response: AttachmentUploadResponse,
    errors: [
      E.FileTooLarge,
      E.UnsupportedFileType,
      E.Forbidden,
      E.CannotMessageUser,
      E.NotFound,
    ],
  },
  {
    method: 'post',
    path: AttachmentRoutes.complete,
    summary: 'Báo đã tải lên xong; backend kiểm bytes và làm ảnh thu nhỏ',
    req: ['REQ-MSG-04'],
    status: 200,
    response: AttachmentResponse,
    errors: [E.FileTooLarge, E.UnsupportedFileType, E.NotFound],
  },
  {
    method: 'get',
    path: AttachmentRoutes.file,
    summary:
      'Ảnh tin nhắn: chuyển hướng 302 tới URL ký có hạn (không có body JSON)',
    params: { variant: z.enum(ATTACHMENT_VARIANTS) },
    status: 302,
    errors: [E.NotFound],
  },
  {
    method: 'get',
    path: '/media/:folder/:id/:file',
    summary: 'Avatar / icon server công khai, trả bytes image/webp',
    req: ['REQ-AUTH-06', 'REQ-SRV-01'],
    auth: 'none',
    params: {
      folder: z.enum(['avatars', 'server-icons']),
      file: z.enum(['128.webp', '256.webp', '512.webp']),
    },
    status: 200,
    errors: [E.NotFound],
  },
]);

export const notificationEndpoints = endpoints('Notifications', [
  {
    method: 'get',
    path: NotificationRoutes.list,
    summary: 'Hộp thư thông báo, mới trước, phân trang bằng before',
    req: ['REQ-NOTIF-05'],
    query: ListNotificationsQuery,
    status: 200,
    response: NotificationPage,
    errors: [],
  },
  {
    method: 'post',
    path: NotificationRoutes.read,
    summary: 'Đánh dấu đã đọc theo danh sách id hoặc tất cả trước before_id',
    req: ['REQ-NOTIF-05'],
    body: MarkNotificationsReadRequest,
    status: 204,
    errors: [E.NotFound],
  },
]);
