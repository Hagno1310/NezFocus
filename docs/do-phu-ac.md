# Độ phủ AC bằng test tự động

Sinh bằng `node scripts/ac-coverage.mjs` (#186, SRS 9.6), đừng sửa tay. Phạm vi: mọi REQ có Release `MVP-Đồ án` trong `docs/SRS_NezFocus.md`.

**Quy ước đối chiếu.** Một AC được tính là "có" khi tiêu đề một `it` / `test` trong `apps/` hoặc `packages/` ghi `AC<n>`, và REQ của nó là REQ ghi trong chính tiêu đề đó, hoặc REQ đầu tiên ghi ở `describe` bao quanh (tiêu đề hoặc comment ngay trên), hoặc ở comment đầu file. Một `describe` ghi `AC<n>` thì các test bên trong tính cho AC đó. REQ được viết đầy đủ (`REQ-STUDY-10`) hay rút gọn (`STUDY-10`). "Thiếu" nghĩa là không tìm thấy test tự động ghi đúng AC đó: AC có thể đã được kiểm tay trên máy thật (ghi trong issue / PR) hoặc test có mà không ghi số AC.

## Tổng hợp

| Nhóm | Số REQ | Số AC | Có test | Tỉ lệ |
| ---- | ------ | ----- | ------- | ----- |
| AUTH | 10 | 58 | 53 | 91% |
| SRV | 6 | 37 | 35 | 95% |
| ROLE | 8 | 29 | 24 | 83% |
| MSG | 11 | 52 | 35 | 67% |
| VC | 5 | 17 | 9 | 53% |
| SEARCH | 1 | 2 | 2 | 100% |
| NOTIF | 4 | 23 | 16 | 70% |
| FRIEND | 4 | 20 | 15 | 75% |
| DM | 3 | 5 | 5 | 100% |
| DMVC | 2 | 11 | 10 | 91% |
| STUDY | 11 | 87 | 77 | 89% |
| SAFE | 2 | 16 | 16 | 100% |
| ADMIN | 6 | 33 | 32 | 97% |
| **Tổng** | **73** | **390** | **329** | **84%** |

## Từng AC

| REQ | AC | Test | File |
| --- | -- | ---- | ---- |
| REQ-AUTH-01 | AC1 | có | `apps/admin/src/app/session.flow.spec.tsx`, `apps/backend/src/modules/auth/auth.service.spec.ts` +3 |
| REQ-AUTH-01 | AC2 | có | `apps/admin/src/app/session.flow.spec.tsx`, `apps/backend/src/modules/auth/auth.service.spec.ts` +2 |
| REQ-AUTH-01 | AC3 | có | `apps/backend/test/auth-signup.e2e-spec.ts`, `packages/shared/src/auth/auth.contract.spec.ts` +1 |
| REQ-AUTH-01 | AC4 | có | `apps/backend/test/auth-password.e2e-spec.ts`, `apps/backend/test/auth-signup.e2e-spec.ts` +1 |
| REQ-AUTH-01 | AC5 | có | `apps/backend/test/auth-signup.e2e-spec.ts`, `apps/mobile/src/data/api/client.spec.ts` |
| REQ-AUTH-01 | AC6 | có | `apps/backend/src/modules/auth/auth.service.spec.ts`, `apps/backend/test/auth-signup.e2e-spec.ts` +2 |
| REQ-AUTH-01 | AC7 | có | `apps/admin/src/app/session.flow.spec.tsx`, `apps/backend/test/auth-signup.e2e-spec.ts` |
| REQ-AUTH-02 | AC1 | có | `apps/backend/src/modules/auth/auth.service.spec.ts`, `apps/backend/src/modules/auth/session.service.spec.ts` +1 |
| REQ-AUTH-02 | AC2 | có | `apps/backend/src/modules/auth/auth.service.spec.ts`, `apps/backend/test/auth-login.e2e-spec.ts` |
| REQ-AUTH-02 | AC3 | có | `apps/backend/src/modules/auth/auth.service.spec.ts`, `apps/backend/test/auth-login.e2e-spec.ts` +1 |
| REQ-AUTH-02 | AC4 | **thiếu** |  |
| REQ-AUTH-02 | AC5 | **thiếu** |  |
| REQ-AUTH-02 | AC6 | **thiếu** |  |
| REQ-AUTH-02 | AC7 | có | `apps/backend/src/modules/auth/email-code.service.spec.ts`, `apps/backend/test/auth-password.e2e-spec.ts` |
| REQ-AUTH-04 | AC1 | có | `apps/backend/src/modules/auth/session.service.spec.ts` |
| REQ-AUTH-04 | AC2 | có | `apps/backend/src/modules/auth/session.service.spec.ts`, `apps/backend/test/gateway.e2e-spec.ts` |
| REQ-AUTH-04 | AC3 | có | `apps/backend/src/modules/auth/session.service.spec.ts`, `apps/mobile/src/data/api/client.spec.ts` +1 |
| REQ-AUTH-04 | AC4 | có | `apps/mobile/src/data/api/client.spec.ts` |
| REQ-AUTH-04 | AC5 | có | `apps/mobile/src/data/api/client.spec.ts`, `apps/mobile/src/domain/session/sessionStore.spec.ts` |
| REQ-AUTH-05 | AC1 | có | `apps/backend/src/modules/gateway/presence.service.spec.ts`, `apps/backend/src/modules/gateway/presence.spec.ts` +3 |
| REQ-AUTH-05 | AC2 | có | `apps/backend/src/modules/gateway/presence.service.spec.ts`, `apps/backend/src/modules/gateway/presence.spec.ts` +2 |
| REQ-AUTH-05 | AC3 | có | `apps/backend/src/modules/gateway/presence.service.spec.ts`, `apps/backend/src/modules/gateway/presence.spec.ts` +1 |
| REQ-AUTH-05 | AC4 | **thiếu** |  |
| REQ-AUTH-05 | AC5 | có | `apps/backend/src/modules/gateway/presence.service.spec.ts`, `apps/backend/src/modules/gateway/presence.spec.ts` +2 |
| REQ-AUTH-06 | AC1 | có | `apps/backend/src/modules/attachments/avatar-image.spec.ts`, `apps/backend/test/account.e2e-spec.ts` +2 |
| REQ-AUTH-06 | AC2 | có | `apps/backend/test/account.e2e-spec.ts`, `apps/mobile/src/domain/attachments/upload.spec.ts` |
| REQ-AUTH-06 | AC3 | có | `apps/backend/test/account.e2e-spec.ts`, `apps/mobile/src/domain/attachments/upload.spec.ts` |
| REQ-AUTH-06 | AC4 | có | `apps/backend/src/modules/attachments/avatar-image.spec.ts`, `apps/backend/test/account.e2e-spec.ts` +1 |
| REQ-AUTH-06 | AC5 | có | `apps/backend/test/dm.e2e-spec.ts`, `apps/mobile/src/domain/friends/profileView.spec.ts` |
| REQ-AUTH-06 | AC6 | có | `apps/backend/test/account.e2e-spec.ts`, `apps/mobile/src/domain/account/profile.spec.ts` |
| REQ-AUTH-07 | AC1 | có | `apps/backend/test/account.e2e-spec.ts`, `apps/backend/test/push.e2e-spec.ts` |
| REQ-AUTH-07 | AC2 | có | `apps/backend/test/account.e2e-spec.ts` |
| REQ-AUTH-07 | AC3 | **thiếu** |  |
| REQ-AUTH-08 | AC1 | có | `apps/backend/src/modules/auth/email-code.service.spec.ts`, `apps/backend/test/auth-password.e2e-spec.ts` |
| REQ-AUTH-08 | AC2 | có | `apps/backend/src/modules/auth/email-code.service.spec.ts`, `apps/backend/test/auth-password.e2e-spec.ts` |
| REQ-AUTH-08 | AC3 | có | `apps/backend/test/auth-password.e2e-spec.ts`, `apps/mobile/src/data/auth/FakeAuthRepository.spec.ts` +1 |
| REQ-AUTH-08 | AC4 | có | `apps/backend/test/auth-password.e2e-spec.ts`, `apps/mobile/src/data/auth/FakeAuthRepository.spec.ts` +1 |
| REQ-AUTH-08 | AC5 | có | `apps/backend/src/modules/auth/email-code.service.spec.ts`, `apps/backend/test/auth-password.e2e-spec.ts` +1 |
| REQ-AUTH-08 | AC6 | có | `apps/backend/test/auth-password.e2e-spec.ts`, `apps/mobile/src/data/auth/FakeAuthRepository.spec.ts` +1 |
| REQ-AUTH-10 | AC1 | có | `apps/backend/test/account-deletion.e2e-spec.ts`, `apps/mobile/src/domain/session/sessionStore.spec.ts` |
| REQ-AUTH-10 | AC2 | có | `apps/backend/test/account-deletion.e2e-spec.ts` |
| REQ-AUTH-10 | AC3 | có | `apps/backend/test/account-deletion.e2e-spec.ts` |
| REQ-AUTH-10 | AC4 | có | `apps/backend/test/account-deletion.e2e-spec.ts` |
| REQ-AUTH-10 | AC5 | có | `apps/backend/test/account-deletion.e2e-spec.ts` |
| REQ-AUTH-10 | AC6 | có | `apps/backend/test/account-deletion.e2e-spec.ts` |
| REQ-AUTH-10 | AC7 | có | `apps/backend/test/account-deletion.e2e-spec.ts` |
| REQ-AUTH-10 | AC8 | có | `apps/backend/test/account-deletion.e2e-spec.ts` |
| REQ-AUTH-13 | AC1 | có | `apps/backend/src/modules/auth/email-code.service.spec.ts` |
| REQ-AUTH-13 | AC2 | có | `apps/backend/src/modules/auth/email-code.service.spec.ts`, `apps/backend/test/auth-signup.e2e-spec.ts` |
| REQ-AUTH-13 | AC3 | có | `apps/backend/src/modules/auth/email-code.service.spec.ts` |
| REQ-AUTH-13 | AC4 | có | `apps/backend/src/modules/auth/email-code.service.spec.ts` |
| REQ-AUTH-13 | AC5 | có | `apps/backend/src/modules/auth/email-code.service.spec.ts`, `apps/backend/test/auth-signup.e2e-spec.ts` |
| REQ-AUTH-13 | AC6 | có | `apps/backend/src/modules/auth/email-code.service.spec.ts` |
| REQ-AUTH-14 | AC1 | có | `apps/backend/test/auth-password.e2e-spec.ts` |
| REQ-AUTH-14 | AC2 | có | `apps/backend/test/auth-password.e2e-spec.ts`, `apps/mobile/src/domain/account/account.spec.ts` |
| REQ-AUTH-14 | AC3 | có | `apps/backend/test/auth-password.e2e-spec.ts`, `apps/mobile/src/domain/account/account.spec.ts` |
| REQ-AUTH-14 | AC4 | có | `apps/mobile/src/domain/account/account.spec.ts` |
| REQ-AUTH-14 | AC5 | có | `apps/backend/test/auth-password.e2e-spec.ts` |
| REQ-SRV-01 | AC1 | có | `apps/backend/src/modules/servers/server-templates.spec.ts`, `apps/backend/test/servers.e2e-spec.ts` +1 |
| REQ-SRV-01 | AC2 | có | `apps/backend/test/servers.e2e-spec.ts`, `apps/mobile/src/domain/servers/createServer.spec.ts` +1 |
| REQ-SRV-01 | AC3 | có | `apps/backend/src/modules/servers/servers.service.spec.ts`, `apps/backend/test/servers.e2e-spec.ts` |
| REQ-SRV-01 | AC4 | có | `apps/backend/src/modules/servers/server-templates.spec.ts`, `apps/backend/test/servers.e2e-spec.ts` |
| REQ-SRV-01 | AC5 | có | `apps/backend/src/modules/servers/servers.service.spec.ts`, `apps/backend/test/servers.e2e-spec.ts` |
| REQ-SRV-02 | AC1 | có | `apps/backend/test/channels.e2e-spec.ts`, `apps/mobile/src/domain/servers/channels.spec.ts` +1 |
| REQ-SRV-02 | AC2 | có | `apps/admin/src/features/servers/ServerPage.spec.tsx`, `apps/backend/test/channels.e2e-spec.ts` +3 |
| REQ-SRV-02 | AC3 | có | `apps/backend/test/channels.e2e-spec.ts`, `apps/mobile/src/domain/servers/channels.spec.ts` +1 |
| REQ-SRV-02 | AC4 | có | `apps/backend/test/channels.e2e-spec.ts`, `apps/backend/test/permissions.e2e-spec.ts` |
| REQ-SRV-02 | AC5 | có | `apps/backend/test/channels.e2e-spec.ts`, `apps/backend/test/permissions.e2e-spec.ts` +1 |
| REQ-SRV-02 | AC6 | có | `apps/backend/test/channels.e2e-spec.ts` |
| REQ-SRV-02 | AC7 | có | `apps/backend/test/channels.e2e-spec.ts`, `apps/mobile/src/domain/servers/channels.spec.ts` +1 |
| REQ-SRV-02 | AC8 | có | `apps/backend/test/channels.e2e-spec.ts`, `packages/shared/src/servers/channel-names.spec.ts` |
| REQ-SRV-02 | AC9 | có | `apps/backend/test/channels.e2e-spec.ts`, `apps/mobile/src/domain/servers/channels.spec.ts` +1 |
| REQ-SRV-02 | AC10 | có | `apps/backend/test/channel-permissions.e2e-spec.ts` |
| REQ-SRV-03 | AC1 | có | `apps/backend/test/invites.e2e-spec.ts` |
| REQ-SRV-03 | AC2 | có | `apps/backend/src/modules/servers/invites.service.spec.ts` |
| REQ-SRV-03 | AC3 | có | `apps/backend/src/modules/servers/invites.service.spec.ts`, `apps/backend/test/invites.e2e-spec.ts` |
| REQ-SRV-03 | AC4 | có | `apps/backend/src/modules/servers/invites.service.spec.ts`, `apps/backend/test/invites.e2e-spec.ts` +1 |
| REQ-SRV-03 | AC5 | có | `apps/backend/src/modules/servers/invites.service.spec.ts`, `apps/backend/test/invites.e2e-spec.ts` |
| REQ-SRV-03 | AC6 | có | `apps/mobile/src/domain/invites/inviteSheet.spec.ts` |
| REQ-SRV-04 | AC1 | có | `apps/backend/src/modules/servers/invites.service.spec.ts`, `apps/backend/test/invites.e2e-spec.ts` +2 |
| REQ-SRV-04 | AC2 | có | `apps/backend/test/invites.e2e-spec.ts` |
| REQ-SRV-04 | AC3 | có | `apps/backend/src/modules/servers/invites.service.spec.ts`, `apps/mobile/src/domain/invites/joinInvite.spec.ts` |
| REQ-SRV-04 | AC4 | có | `apps/backend/src/modules/servers/invites.service.spec.ts` |
| REQ-SRV-05 | AC1 | có | `apps/backend/test/server-lifecycle.e2e-spec.ts` |
| REQ-SRV-05 | AC2 | có | `apps/backend/test/server-lifecycle.e2e-spec.ts` |
| REQ-SRV-05 | AC3 | có | `apps/backend/test/server-lifecycle.e2e-spec.ts` |
| REQ-SRV-05 | AC4 | có | `apps/backend/test/server-lifecycle.e2e-spec.ts`, `apps/mobile/src/domain/servers/removal.spec.ts` |
| REQ-SRV-05 | AC5 | có | `apps/backend/test/server-lifecycle.e2e-spec.ts`, `apps/mobile/src/domain/servers/removal.spec.ts` |
| REQ-SRV-07 | AC1 | **thiếu** |  |
| REQ-SRV-07 | AC2 | có | `apps/backend/src/modules/servers/invite-page.spec.ts`, `apps/backend/test/invites.e2e-spec.ts` |
| REQ-SRV-07 | AC3 | **thiếu** |  |
| REQ-SRV-07 | AC4 | có | `apps/mobile/src/domain/invites/pendingInvite.spec.ts` |
| REQ-SRV-07 | AC5 | có | `apps/mobile/src/domain/invites/pendingInvite.spec.ts` |
| REQ-SRV-07 | AC6 | có | `apps/backend/src/modules/servers/invite-page.spec.ts`, `apps/backend/test/invites.e2e-spec.ts` |
| REQ-SRV-07 | AC7 | có | `apps/backend/src/modules/servers/invite-page.spec.ts`, `apps/backend/test/invites.e2e-spec.ts` |
| REQ-ROLE-01 | AC1 | có | `apps/backend/test/roles.e2e-spec.ts` |
| REQ-ROLE-01 | AC2 | có | `apps/backend/test/roles.e2e-spec.ts` |
| REQ-ROLE-01 | AC3 | có | `apps/backend/test/roles.e2e-spec.ts` |
| REQ-ROLE-01 | AC4 | có | `apps/backend/test/roles.e2e-spec.ts`, `apps/mobile/src/domain/servers/roles.spec.ts` |
| REQ-ROLE-01 | AC5 | có | `apps/backend/test/roles.e2e-spec.ts`, `apps/mobile/src/domain/servers/roles.spec.ts` |
| REQ-ROLE-01 | AC6 | **thiếu** |  |
| REQ-ROLE-01 | AC7 | **thiếu** |  |
| REQ-ROLE-02 | AC1 | có | `apps/backend/src/modules/permissions/db-permission.service.spec.ts` |
| REQ-ROLE-02 | AC2 | có | `apps/backend/src/modules/permissions/db-permission.service.spec.ts` |
| REQ-ROLE-03 | AC1 | có | `apps/backend/test/channel-permissions.e2e-spec.ts`, `apps/backend/test/messages.e2e-spec.ts` |
| REQ-ROLE-03 | AC2 | có | `apps/backend/test/channel-permissions.e2e-spec.ts` |
| REQ-ROLE-03 | AC3 | có | `apps/backend/test/channel-permissions.e2e-spec.ts`, `apps/backend/test/permissions.e2e-spec.ts` |
| REQ-ROLE-04 | AC1 | có | `apps/backend/test/members.e2e-spec.ts`, `apps/mobile/src/domain/servers/members.spec.ts` |
| REQ-ROLE-04 | AC2 | có | `apps/backend/test/members.e2e-spec.ts`, `apps/mobile/src/domain/servers/drawer.spec.ts` |
| REQ-ROLE-05 | AC1 | có | `apps/backend/test/moderation.e2e-spec.ts` |
| REQ-ROLE-05 | AC2 | có | `apps/backend/test/message-actions.e2e-spec.ts`, `apps/backend/test/moderation.e2e-spec.ts` |
| REQ-ROLE-05 | AC3 | có | `apps/backend/test/moderation.e2e-spec.ts` |
| REQ-ROLE-05 | AC4 | có | `apps/backend/test/voice.e2e-spec.ts` |
| REQ-ROLE-05 | AC5 | có | `apps/backend/test/moderation.e2e-spec.ts`, `apps/backend/test/voice.e2e-spec.ts` |
| REQ-ROLE-05 | AC6 | có | `apps/mobile/src/domain/servers/removal.spec.ts` |
| REQ-ROLE-05 | AC7 | **thiếu** |  |
| REQ-ROLE-07 | AC1 | có | `apps/backend/test/moderation.e2e-spec.ts` |
| REQ-ROLE-07 | AC2 | có | `apps/backend/test/moderation.e2e-spec.ts` |
| REQ-ROLE-08 | AC1 | có | `apps/backend/test/permissions.e2e-spec.ts`, `packages/shared/src/permissions/compute-permissions.spec.ts` |
| REQ-ROLE-08 | AC2 | có | `apps/backend/test/message-actions.e2e-spec.ts` |
| REQ-ROLE-08 | AC3 | có | `apps/backend/src/modules/gateway/fanout.spec.ts`, `apps/backend/src/modules/permissions/db-permission.service.spec.ts` +4 |
| REQ-ROLE-09 | AC1 | **thiếu** |  |
| REQ-ROLE-09 | AC2 | có | `apps/backend/test/moderation.e2e-spec.ts` |
| REQ-ROLE-09 | AC3 | **thiếu** |  |
| REQ-MSG-01 | AC1 | có | `apps/backend/test/messages.e2e-spec.ts` |
| REQ-MSG-01 | AC2 | có | `apps/backend/test/messages.e2e-spec.ts`, `packages/shared/src/messages/message.contract.spec.ts` |
| REQ-MSG-01 | AC3 | có | `apps/backend/test/messages.e2e-spec.ts`, `packages/shared/src/messages/message.contract.spec.ts` |
| REQ-MSG-01 | AC4 | **thiếu** |  |
| REQ-MSG-01 | AC5 | có | `apps/mobile/src/domain/messages/chatRows.spec.ts`, `apps/mobile/src/domain/messages/messageStore.spec.ts` |
| REQ-MSG-02 | AC1 | có | `apps/mobile/src/domain/messages/markdown.spec.ts` |
| REQ-MSG-02 | AC2 | **thiếu** |  |
| REQ-MSG-02 | AC3 | **thiếu** |  |
| REQ-MSG-02 | AC4 | có | `apps/mobile/src/domain/messages/markdown.spec.ts` |
| REQ-MSG-02 | AC5 | **thiếu** |  |
| REQ-MSG-02 | AC6 | **thiếu** |  |
| REQ-MSG-02 | AC7 | **thiếu** |  |
| REQ-MSG-02 | AC8 | **thiếu** |  |
| REQ-MSG-02 | AC9 | **thiếu** |  |
| REQ-MSG-03 | AC1 | có | `apps/backend/src/modules/messaging/mentions.spec.ts`, `apps/backend/test/mentions.e2e-spec.ts` |
| REQ-MSG-03 | AC2 | có | `apps/backend/test/mentions.e2e-spec.ts` |
| REQ-MSG-03 | AC3 | có | `apps/backend/test/message-actions.e2e-spec.ts` |
| REQ-MSG-03 | AC4 | có | `apps/backend/test/message-actions.e2e-spec.ts` |
| REQ-MSG-03 | AC5 | có | `apps/backend/test/message-actions.e2e-spec.ts` |
| REQ-MSG-03 | AC6 | có | `apps/backend/test/message-actions.e2e-spec.ts`, `apps/mobile/src/domain/messages/mentions.spec.ts` |
| REQ-MSG-04 | AC1 | có | `apps/backend/test/message-attachments.e2e-spec.ts`, `apps/mobile/src/domain/attachments/tray.spec.ts` |
| REQ-MSG-04 | AC2 | có | `apps/backend/test/message-attachments.e2e-spec.ts` |
| REQ-MSG-04 | AC3 | **thiếu** |  |
| REQ-MSG-04 | AC4 | có | `apps/backend/test/message-attachments.e2e-spec.ts`, `apps/mobile/src/domain/messages/messageStore.spec.ts` |
| REQ-MSG-04 | AC5 | có | `apps/backend/test/message-attachments.e2e-spec.ts` |
| REQ-MSG-04 | AC6 | **thiếu** |  |
| REQ-MSG-04 | AC7 | **thiếu** |  |
| REQ-MSG-04 | AC8 | **thiếu** |  |
| REQ-MSG-05 | AC1 | có | `apps/mobile/src/domain/messages/messageStore.spec.ts` |
| REQ-MSG-05 | AC2 | **thiếu** |  |
| REQ-MSG-05 | AC3 | có | `apps/mobile/src/domain/messages/messageStore.spec.ts` |
| REQ-MSG-05 | AC4 | có | `apps/backend/test/message-actions.e2e-spec.ts` |
| REQ-MSG-05 | AC5 | có | `apps/backend/test/message-actions.e2e-spec.ts`, `apps/mobile/src/domain/messages/messageStore.spec.ts` +1 |
| REQ-MSG-05 | AC6 | có | `apps/mobile/src/domain/messages/messageStore.spec.ts` |
| REQ-MSG-05 | AC7 | **thiếu** |  |
| REQ-MSG-05 | AC8 | **thiếu** |  |
| REQ-MSG-05 | AC9 | **thiếu** |  |
| REQ-MSG-06 | AC1 | có | `apps/backend/test/typing.e2e-spec.ts`, `apps/mobile/src/domain/typing/typing.spec.ts` |
| REQ-MSG-07 | AC1 | có | `apps/backend/src/modules/gateway/fanout.spec.ts`, `apps/backend/test/fanout.e2e-spec.ts` |
| REQ-MSG-07 | AC2 | **thiếu** |  |
| REQ-MSG-08 | AC1 | có | `apps/backend/test/mentions.e2e-spec.ts`, `apps/mobile/src/domain/messages/messageStore.spec.ts` |
| REQ-MSG-09 | AC1 | có | `apps/backend/test/messages.e2e-spec.ts`, `apps/mobile/src/domain/messages/messageStore.spec.ts` +1 |
| REQ-MSG-09 | AC2 | có | `apps/backend/src/common/idempotency.spec.ts`, `apps/backend/test/messages.e2e-spec.ts` |
| REQ-MSG-09 | AC3 | có | `apps/mobile/src/data/messages/localMessages.spec.ts`, `apps/mobile/src/domain/messages/chatRows.spec.ts` +1 |
| REQ-MSG-10 | AC1 | có | `apps/backend/test/pins.e2e-spec.ts` |
| REQ-MSG-10 | AC2 | có | `apps/backend/test/pins.e2e-spec.ts` |
| REQ-MSG-10 | AC3 | có | `apps/backend/test/pins.e2e-spec.ts`, `apps/mobile/src/domain/messages/messageActions.spec.ts` |
| REQ-MSG-10 | AC4 | có | `apps/backend/test/pins.e2e-spec.ts`, `apps/mobile/src/domain/messages/messageActions.spec.ts` |
| REQ-MSG-11 | AC1 | có | `apps/backend/test/message-actions.e2e-spec.ts` |
| REQ-MSG-11 | AC2 | có | `apps/backend/test/message-actions.e2e-spec.ts` |
| REQ-MSG-11 | AC3 | có | `apps/backend/test/message-actions.e2e-spec.ts` |
| REQ-MSG-11 | AC4 | có | `apps/backend/test/mentions.e2e-spec.ts` |
| REQ-VC-01 | AC1 | **thiếu** |  |
| REQ-VC-01 | AC2 | có | `apps/backend/test/voice.e2e-spec.ts` |
| REQ-VC-01 | AC3 | có | `apps/mobile/src/domain/voice/voiceSession.spec.ts` |
| REQ-VC-01 | AC4 | có | `apps/mobile/src/data/gateway/RemoteGatewayClient.spec.ts` |
| REQ-VC-01 | AC5 | **thiếu** |  |
| REQ-VC-01 | AC6 | có | `apps/mobile/src/domain/voice/rejoin.spec.ts` |
| REQ-VC-01 | AC7 | có | `apps/mobile/src/domain/voice/voiceSession.spec.ts` |
| REQ-VC-02 | AC1 | **thiếu** |  |
| REQ-VC-04 | AC1 | có | `apps/backend/test/voice.e2e-spec.ts`, `apps/mobile/src/domain/voice/voiceSession.spec.ts` |
| REQ-VC-04 | AC2 | có | `apps/backend/test/voice.e2e-spec.ts` |
| REQ-VC-04 | AC3 | **thiếu** |  |
| REQ-VC-04 | AC4 | có | `apps/mobile/src/domain/voice/moderation.spec.ts` |
| REQ-VC-04 | AC5 | có | `apps/backend/test/voice.e2e-spec.ts`, `apps/mobile/src/domain/voice/voiceSession.spec.ts` |
| REQ-VC-05 | AC1 | **thiếu** |  |
| REQ-VC-05 | AC2 | **thiếu** |  |
| REQ-VC-08 | AC1 | **thiếu** |  |
| REQ-VC-08 | AC2 | **thiếu** |  |
| REQ-SEARCH-02 | AC1 | có | `apps/backend/test/messages.e2e-spec.ts` |
| REQ-SEARCH-02 | AC2 | có | `apps/backend/test/messages.e2e-spec.ts`, `packages/shared/src/messages/message.contract.spec.ts` |
| REQ-NOTIF-01 | AC1 | có | `apps/backend/test/read-states.e2e-spec.ts`, `apps/mobile/src/domain/messages/unread.spec.ts` |
| REQ-NOTIF-01 | AC2 | có | `apps/backend/test/read-states.e2e-spec.ts`, `apps/mobile/src/domain/messages/unread.spec.ts` |
| REQ-NOTIF-01 | AC3 | có | `apps/mobile/src/domain/messages/ackBatcher.spec.ts` |
| REQ-NOTIF-01 | AC4 | **thiếu** |  |
| REQ-NOTIF-02 | AC1 | có | `apps/backend/src/modules/notifications/push-service.spec.ts`, `apps/backend/test/push.e2e-spec.ts` |
| REQ-NOTIF-02 | AC2 | có | `apps/backend/src/modules/notifications/push-service.spec.ts`, `apps/backend/test/push.e2e-spec.ts` +1 |
| REQ-NOTIF-02 | AC3 | có | `apps/mobile/src/domain/push/pushTarget.spec.ts` |
| REQ-NOTIF-02 | AC4 | có | `apps/backend/src/modules/notifications/push-service.spec.ts`, `apps/backend/test/push.e2e-spec.ts` |
| REQ-NOTIF-04 | AC1 | **thiếu** |  |
| REQ-NOTIF-04 | AC2 | **thiếu** |  |
| REQ-NOTIF-04 | AC3 | có | `apps/backend/src/modules/notifications/push-sender.spec.ts`, `apps/backend/test/push.e2e-spec.ts` |
| REQ-NOTIF-05 | AC1 | có | `apps/backend/test/inbox.e2e-spec.ts`, `apps/mobile/src/domain/inbox/inboxCache.spec.ts` |
| REQ-NOTIF-05 | AC2 | có | `apps/backend/src/modules/notifications/inbox.spec.ts`, `apps/backend/test/inbox.e2e-spec.ts` +2 |
| REQ-NOTIF-05 | AC3 | có | `apps/backend/test/inbox.e2e-spec.ts`, `apps/mobile/src/domain/inbox/inboxCache.spec.ts` |
| REQ-NOTIF-05 | AC4 | có | `apps/backend/src/modules/notifications/inbox.spec.ts`, `apps/backend/test/inbox.e2e-spec.ts` |
| REQ-NOTIF-05 | AC5 | có | `apps/backend/src/modules/notifications/notification-service.spec.ts`, `apps/backend/test/inbox.e2e-spec.ts` |
| REQ-NOTIF-05 | AC6 | có | `apps/backend/test/inbox.e2e-spec.ts` |
| REQ-NOTIF-05 | AC7 | có | `apps/backend/test/inbox.e2e-spec.ts`, `apps/mobile/src/domain/inbox/inboxCache.spec.ts` |
| REQ-NOTIF-05 | AC8 | có | `apps/backend/test/inbox.e2e-spec.ts` |
| REQ-NOTIF-05 | AC9 | **thiếu** |  |
| REQ-NOTIF-05 | AC10 | **thiếu** |  |
| REQ-NOTIF-05 | AC11 | **thiếu** |  |
| REQ-NOTIF-05 | AC12 | **thiếu** |  |
| REQ-FRIEND-01 | AC1 | có | `apps/backend/src/modules/friends/friends.service.spec.ts`, `apps/backend/test/friends.e2e-spec.ts` |
| REQ-FRIEND-01 | AC2 | có | `apps/backend/src/modules/friends/friends.service.spec.ts` |
| REQ-FRIEND-01 | AC3 | có | `apps/backend/src/modules/friends/friends.service.spec.ts` |
| REQ-FRIEND-01 | AC4 | có | `apps/backend/src/modules/friends/friends.service.spec.ts`, `apps/backend/test/friends.e2e-spec.ts` |
| REQ-FRIEND-01 | AC5 | có | `apps/backend/src/modules/friends/friends.service.spec.ts` |
| REQ-FRIEND-01 | AC6 | **thiếu** |  |
| REQ-FRIEND-01 | AC7 | có | `apps/backend/src/modules/friends/friends.service.spec.ts`, `apps/backend/test/friends.e2e-spec.ts` |
| REQ-FRIEND-01 | AC8 | có | `apps/backend/test/friends.e2e-spec.ts`, `packages/shared/src/friends/relationship.contract.spec.ts` |
| REQ-FRIEND-01 | AC9 | có | `apps/backend/src/modules/friends/friends.service.spec.ts`, `apps/backend/test/friends.e2e-spec.ts` +1 |
| REQ-FRIEND-02 | AC1 | có | `apps/backend/src/modules/friends/friends.service.spec.ts` |
| REQ-FRIEND-02 | AC2 | có | `apps/backend/src/modules/friends/friends.service.spec.ts` |
| REQ-FRIEND-02 | AC3 | có | `apps/backend/src/modules/friends/friends.service.spec.ts` |
| REQ-FRIEND-03 | AC1 | có | `apps/backend/src/modules/channels/dm-access-policy.spec.ts`, `apps/backend/test/dm.e2e-spec.ts` |
| REQ-FRIEND-03 | AC2 | có | `apps/mobile/src/domain/messages/chatRows.spec.ts` |
| REQ-FRIEND-03 | AC3 | có | `apps/backend/test/dm.e2e-spec.ts` |
| REQ-FRIEND-03 | AC4 | **thiếu** |  |
| REQ-FRIEND-03 | AC5 | **thiếu** |  |
| REQ-FRIEND-03 | AC6 | **thiếu** |  |
| REQ-FRIEND-04 | AC1 | có | `apps/mobile/src/data/friends/localRelationships.spec.ts` |
| REQ-FRIEND-04 | AC2 | **thiếu** |  |
| REQ-DM-01 | AC1 | có | `apps/backend/test/dm.e2e-spec.ts` |
| REQ-DM-02 | AC1 | có | `apps/backend/src/modules/channels/dm-access-policy.spec.ts`, `apps/backend/test/dm.e2e-spec.ts` |
| REQ-DM-02 | AC2 | có | `apps/backend/src/modules/channels/dm-access-policy.spec.ts`, `apps/backend/src/modules/users/settings.rules.spec.ts` +1 |
| REQ-DM-03 | AC1 | có | `apps/backend/test/dm.e2e-spec.ts` |
| REQ-DM-03 | AC2 | có | `apps/backend/test/dm.e2e-spec.ts` |
| REQ-DMVC-01 | AC1 | có | `apps/backend/src/modules/calls/calls.service.spec.ts`, `apps/mobile/src/domain/calls/callSession.spec.ts` +1 |
| REQ-DMVC-01 | AC2 | có | `apps/backend/src/modules/calls/calls.service.spec.ts`, `apps/backend/src/modules/notifications/push-service.spec.ts` +1 |
| REQ-DMVC-01 | AC3 | có | `apps/mobile/src/domain/calls/callSession.spec.ts` |
| REQ-DMVC-01 | AC4 | có | `apps/backend/src/modules/calls/calls.service.spec.ts`, `apps/backend/test/calls.e2e-spec.ts` +1 |
| REQ-DMVC-01 | AC5 | có | `apps/backend/test/calls.e2e-spec.ts` |
| REQ-DMVC-01 | AC6 | có | `apps/backend/src/modules/calls/calls.service.spec.ts` |
| REQ-DMVC-01 | AC7 | **thiếu** |  |
| REQ-DMVC-01 | AC8 | có | `apps/mobile/src/domain/calls/callLeave.spec.ts`, `apps/mobile/src/domain/calls/callView.spec.ts` |
| REQ-DMVC-03 | AC1 | có | `apps/backend/src/modules/calls/calls.service.spec.ts` |
| REQ-DMVC-03 | AC2 | có | `apps/backend/src/modules/calls/calls.service.spec.ts`, `apps/backend/test/calls.e2e-spec.ts` +1 |
| REQ-DMVC-03 | AC3 | có | `apps/backend/src/modules/calls/calls.service.spec.ts`, `apps/backend/test/calls.e2e-spec.ts` |
| REQ-STUDY-01 | AC1 | có | `apps/backend/test/room-session.e2e-spec.ts`, `packages/shared/src/study/room-timer.spec.ts` |
| REQ-STUDY-01 | AC2 | có | `apps/backend/test/room-session.e2e-spec.ts` |
| REQ-STUDY-01 | AC3 | có | `packages/shared/src/study/room-timer.spec.ts` |
| REQ-STUDY-01 | AC4 | có | `apps/mobile/src/domain/study/roomAlerts.spec.ts` |
| REQ-STUDY-01 | AC5 | có | `apps/backend/src/modules/study/room-machine.spec.ts`, `apps/backend/test/room-session.e2e-spec.ts` +1 |
| REQ-STUDY-01 | AC6 | có | `apps/backend/test/room-session.e2e-spec.ts`, `apps/backend/test/study-room-settings.e2e-spec.ts` +3 |
| REQ-STUDY-01 | AC7 | có | `apps/backend/test/room-session.e2e-spec.ts` |
| REQ-STUDY-01 | AC8 | có | `apps/backend/test/room-session.e2e-spec.ts`, `apps/backend/test/study-room-settings.e2e-spec.ts` |
| REQ-STUDY-01 | AC9 | có | `apps/backend/test/room-session.e2e-spec.ts` |
| REQ-STUDY-01 | AC10 | có | `apps/backend/test/room-session.e2e-spec.ts`, `apps/mobile/src/domain/study/roomView.spec.ts` |
| REQ-STUDY-02 | AC1 | **thiếu** |  |
| REQ-STUDY-02 | AC2 | có | `apps/mobile/src/domain/voice/voiceSession.spec.ts` |
| REQ-STUDY-02 | AC3 | **thiếu** |  |
| REQ-STUDY-02 | AC4 | có | `apps/mobile/src/domain/voice/voiceSession.spec.ts` |
| REQ-STUDY-03 | AC1 | có | `apps/backend/src/modules/study/streak.spec.ts`, `apps/backend/test/streak.e2e-spec.ts` |
| REQ-STUDY-03 | AC2 | có | `apps/backend/src/modules/study/streak.spec.ts`, `apps/backend/test/streak.e2e-spec.ts` |
| REQ-STUDY-03 | AC3 | có | `apps/backend/test/streak.e2e-spec.ts`, `apps/mobile/src/domain/study/stats.spec.ts` |
| REQ-STUDY-03 | AC4 | có | `apps/backend/test/settings.e2e-spec.ts`, `apps/mobile/src/domain/settings/timezone.spec.ts` +1 |
| REQ-STUDY-03 | AC5 | có | `apps/backend/test/solo-session.e2e-spec.ts` |
| REQ-STUDY-03 | AC6 | có | `apps/mobile/src/domain/study/stats.spec.ts` |
| REQ-STUDY-03 | AC7 | có | `apps/backend/test/settings.e2e-spec.ts`, `packages/shared/src/account/settings-rules.spec.ts` |
| REQ-STUDY-05 | AC1 | có | `apps/backend/src/modules/servers/server-templates.spec.ts`, `apps/backend/src/modules/servers/servers.service.spec.ts` +2 |
| REQ-STUDY-05 | AC2 | có | `apps/backend/test/study-server.e2e-spec.ts` |
| REQ-STUDY-05 | AC3 | có | `apps/backend/test/study-server.e2e-spec.ts` |
| REQ-STUDY-05 | AC4 | có | `apps/backend/src/modules/servers/server-templates.spec.ts`, `apps/backend/src/modules/servers/servers.service.spec.ts` +1 |
| REQ-STUDY-06 | AC1 | có | `apps/backend/src/modules/study/tasks/task-reminders.spec.ts`, `apps/backend/test/tasks.e2e-spec.ts` |
| REQ-STUDY-06 | AC2 | có | `apps/backend/test/tasks.e2e-spec.ts` |
| REQ-STUDY-06 | AC3 | có | `apps/backend/test/tasks.e2e-spec.ts` |
| REQ-STUDY-06 | AC4 | có | `apps/backend/test/tasks.e2e-spec.ts`, `packages/shared/src/study/task-rules.spec.ts` |
| REQ-STUDY-06 | AC5 | có | `apps/backend/test/tasks.e2e-spec.ts` |
| REQ-STUDY-06 | AC6 | có | `apps/backend/test/tasks.e2e-spec.ts` |
| REQ-STUDY-06 | AC7 | có | `apps/backend/test/tasks.e2e-spec.ts` |
| REQ-STUDY-06 | AC8 | có | `apps/backend/test/tasks.e2e-spec.ts` |
| REQ-STUDY-06 | AC9 | có | `apps/backend/test/tasks.e2e-spec.ts`, `apps/mobile/src/domain/tasks/taskPeople.spec.ts` +1 |
| REQ-STUDY-06 | AC10 | có | `apps/backend/test/tasks.e2e-spec.ts`, `apps/mobile/src/domain/tasks/taskPeople.spec.ts` +1 |
| REQ-STUDY-06 | AC11 | có | `apps/backend/test/tasks.e2e-spec.ts` |
| REQ-STUDY-06 | AC12 | có | `apps/backend/test/tasks.e2e-spec.ts` |
| REQ-STUDY-06 | AC13 | có | `apps/backend/test/tasks.e2e-spec.ts` |
| REQ-STUDY-06 | AC14 | có | `apps/backend/test/tasks.e2e-spec.ts` |
| REQ-STUDY-06 | AC15 | có | `apps/backend/src/modules/notifications/push-service.spec.ts`, `apps/backend/src/modules/notifications/push-text.spec.ts` +1 |
| REQ-STUDY-08 | AC1 | có | `apps/backend/test/tasks.e2e-spec.ts` |
| REQ-STUDY-08 | AC2 | có | `apps/backend/test/tasks.e2e-spec.ts` |
| REQ-STUDY-08 | AC3 | **thiếu** |  |
| REQ-STUDY-08 | AC4 | có | `apps/backend/test/tasks.e2e-spec.ts` |
| REQ-STUDY-08 | AC5 | có | `apps/backend/test/tasks.e2e-spec.ts`, `packages/shared/src/study/task-search.spec.ts` |
| REQ-STUDY-08 | AC6 | có | `apps/backend/test/tasks.e2e-spec.ts` |
| REQ-STUDY-10 | AC1 | có | `apps/backend/test/solo-session.e2e-spec.ts`, `apps/mobile/src/domain/study/soloAlerts.spec.ts` |
| REQ-STUDY-10 | AC2 | có | `apps/backend/test/room-session.e2e-spec.ts` |
| REQ-STUDY-10 | AC3 | có | `apps/backend/test/solo-session.e2e-spec.ts`, `apps/mobile/src/domain/study/solo.spec.ts` |
| REQ-STUDY-10 | AC4 | **thiếu** |  |
| REQ-STUDY-10 | AC5 | có | `apps/backend/test/solo-session.e2e-spec.ts` |
| REQ-STUDY-10 | AC6 | có | `apps/backend/test/solo-session.e2e-spec.ts` |
| REQ-STUDY-10 | AC7 | có | `apps/backend/test/room-session.e2e-spec.ts` |
| REQ-STUDY-10 | AC8 | có | `apps/backend/test/room-session.e2e-spec.ts`, `packages/shared/src/study/room-session.contract.spec.ts` |
| REQ-STUDY-10 | AC9 | có | `apps/backend/test/room-session.e2e-spec.ts` |
| REQ-STUDY-11 | AC1 | có | `apps/backend/test/room-session.e2e-spec.ts` |
| REQ-STUDY-11 | AC2 | có | `apps/backend/test/room-session.e2e-spec.ts` |
| REQ-STUDY-11 | AC3 | có | `apps/backend/test/room-session.e2e-spec.ts` |
| REQ-STUDY-11 | AC4 | có | `apps/backend/test/room-session.e2e-spec.ts` |
| REQ-STUDY-11 | AC5 | có | `apps/backend/test/room-session.e2e-spec.ts` |
| REQ-STUDY-11 | AC6 | có | `apps/backend/src/modules/study/room-machine.spec.ts`, `apps/backend/src/modules/study/solo-machine.spec.ts` +5 |
| REQ-STUDY-11 | AC7 | có | `apps/backend/test/room-session.e2e-spec.ts` |
| REQ-STUDY-11 | AC8 | có | `apps/backend/test/study-room-settings.e2e-spec.ts`, `packages/shared/src/study/study-room.spec.ts` |
| REQ-STUDY-11 | AC9 | **thiếu** |  |
| REQ-STUDY-11 | AC10 | có | `apps/backend/test/room-session.e2e-spec.ts` |
| REQ-STUDY-11 | AC11 | có | `apps/backend/src/modules/study/room-machine.spec.ts`, `apps/backend/test/room-session.e2e-spec.ts` |
| REQ-STUDY-11 | AC12 | có | `apps/backend/test/room-session.e2e-spec.ts` |
| REQ-STUDY-15 | AC1 | có | `apps/backend/test/room-session.e2e-spec.ts` |
| REQ-STUDY-15 | AC2 | có | `apps/backend/test/room-session.e2e-spec.ts` |
| REQ-STUDY-15 | AC3 | có | `apps/backend/src/modules/study/solo-machine.spec.ts` |
| REQ-STUDY-15 | AC4 | **thiếu** |  |
| REQ-STUDY-15 | AC5 | có | `apps/backend/test/room-session.e2e-spec.ts`, `packages/shared/src/study/focused-time.spec.ts` |
| REQ-STUDY-15 | AC6 | có | `apps/backend/test/room-session.e2e-spec.ts`, `packages/shared/src/study/focused-time.spec.ts` |
| REQ-STUDY-15 | AC7 | có | `apps/backend/test/room-session.e2e-spec.ts` |
| REQ-STUDY-15 | AC8 | có | `apps/backend/test/room-session.e2e-spec.ts` |
| REQ-STUDY-16 | AC1 | có | `apps/mobile/src/domain/invites/roomInvite.spec.ts` |
| REQ-STUDY-16 | AC2 | **thiếu** |  |
| REQ-STUDY-16 | AC3 | **thiếu** |  |
| REQ-STUDY-16 | AC4 | có | `apps/mobile/src/domain/invites/roomInvite.spec.ts` |
| REQ-STUDY-16 | AC5 | **thiếu** |  |
| REQ-STUDY-17 | AC1 | có | `apps/backend/test/study-history.e2e-spec.ts`, `apps/mobile/src/domain/study/stats.spec.ts` +1 |
| REQ-STUDY-17 | AC2 | có | `apps/backend/test/study-history.e2e-spec.ts`, `packages/shared/src/study/stats.contract.spec.ts` |
| REQ-STUDY-17 | AC3 | có | `apps/backend/test/study-history.e2e-spec.ts`, `apps/mobile/src/domain/study/stats.spec.ts` |
| REQ-STUDY-17 | AC4 | có | `apps/backend/test/study-history.e2e-spec.ts`, `apps/mobile/src/domain/study/stats.spec.ts` |
| REQ-STUDY-17 | AC5 | có | `apps/backend/test/study-history.e2e-spec.ts` |
| REQ-STUDY-17 | AC6 | có | `apps/backend/test/study-history.e2e-spec.ts`, `packages/shared/src/study/stats.contract.spec.ts` |
| REQ-STUDY-17 | AC7 | **thiếu** |  |
| REQ-SAFE-01 | AC1 | có | `apps/backend/test/reports.e2e-spec.ts` |
| REQ-SAFE-01 | AC2 | có | `apps/backend/test/reports.e2e-spec.ts`, `apps/mobile/src/data/safety/FakeReportRepository.spec.ts` |
| REQ-SAFE-01 | AC3 | có | `apps/backend/test/reports.e2e-spec.ts` |
| REQ-SAFE-01 | AC4 | có | `apps/backend/src/modules/permissions/db-permission.service.spec.ts`, `apps/backend/test/reports.e2e-spec.ts` |
| REQ-SAFE-01 | AC5 | có | `apps/backend/test/reports.e2e-spec.ts` |
| REQ-SAFE-01 | AC6 | có | `apps/backend/test/reports.e2e-spec.ts` |
| REQ-SAFE-01 | AC7 | có | `apps/backend/src/modules/safety/reports.service.spec.ts`, `apps/backend/test/reports.e2e-spec.ts` |
| REQ-SAFE-01 | AC8 | có | `apps/backend/test/reports.e2e-spec.ts` |
| REQ-SAFE-01 | AC9 | có | `apps/backend/test/reports.e2e-spec.ts` |
| REQ-SAFE-01 | AC10 | có | `apps/backend/test/reports.e2e-spec.ts`, `apps/mobile/src/data/safety/FakeReportRepository.spec.ts` |
| REQ-SAFE-01 | AC11 | có | `apps/backend/test/reports.e2e-spec.ts` |
| REQ-SAFE-02 | AC1 | có | `apps/backend/test/admin-report-actions.e2e-spec.ts` |
| REQ-SAFE-02 | AC2 | có | `apps/backend/test/admin-auth.e2e-spec.ts` |
| REQ-SAFE-02 | AC3 | có | `apps/backend/src/modules/notifications/push-text.spec.ts`, `apps/backend/test/admin-report-actions.e2e-spec.ts` |
| REQ-SAFE-02 | AC4 | có | `apps/backend/test/admin-report-actions.e2e-spec.ts` |
| REQ-SAFE-02 | AC5 | có | `apps/backend/test/admin-auth.e2e-spec.ts`, `apps/backend/test/admin-report-actions.e2e-spec.ts` +2 |
| REQ-ADMIN-01 | AC1 | có | `apps/backend/src/modules/admin/admin.service.spec.ts`, `apps/backend/test/admin-auth.e2e-spec.ts` |
| REQ-ADMIN-01 | AC2 | có | `apps/admin/src/features/login/loginForm.spec.ts`, `apps/backend/src/modules/admin/admin.service.spec.ts` +1 |
| REQ-ADMIN-01 | AC3 | có | `apps/admin/src/features/session/expiry.spec.ts`, `apps/backend/src/modules/admin/admin.service.spec.ts` +1 |
| REQ-ADMIN-01 | AC4 | có | `apps/backend/src/modules/admin/admin.service.spec.ts`, `apps/backend/test/admin-auth.e2e-spec.ts` |
| REQ-ADMIN-01 | AC5 | **thiếu** |  |
| REQ-ADMIN-01 | AC6 | có | `apps/backend/src/modules/admin/admin.service.spec.ts`, `apps/backend/test/admin-auth.e2e-spec.ts` |
| REQ-ADMIN-01 | AC7 | có | `apps/admin/src/features/session/next.spec.ts` |
| REQ-ADMIN-02 | AC1 | có | `apps/backend/test/admin-overview.e2e-spec.ts` |
| REQ-ADMIN-02 | AC2 | có | `apps/backend/test/admin-overview.e2e-spec.ts` |
| REQ-ADMIN-02 | AC3 | có | `apps/backend/test/admin-overview.e2e-spec.ts` |
| REQ-ADMIN-02 | AC4 | có | `apps/backend/test/admin-overview.e2e-spec.ts` |
| REQ-ADMIN-02 | AC5 | có | `apps/backend/src/modules/admin/overview/overview-window.spec.ts`, `apps/backend/test/admin-overview.e2e-spec.ts` |
| REQ-ADMIN-03 | AC1 | có | `apps/backend/test/admin-report-actions.e2e-spec.ts` |
| REQ-ADMIN-03 | AC2 | có | `apps/admin/src/features/reports/case/ReportCasePage.spec.tsx`, `apps/backend/test/admin-report-actions.e2e-spec.ts` |
| REQ-ADMIN-03 | AC3 | có | `apps/backend/test/admin-report-actions.e2e-spec.ts` |
| REQ-ADMIN-03 | AC4 | có | `apps/admin/src/features/reports/case/ReportCasePage.spec.tsx`, `apps/backend/test/admin-report-actions.e2e-spec.ts` |
| REQ-ADMIN-03 | AC5 | có | `apps/backend/test/admin-reports.e2e-spec.ts` |
| REQ-ADMIN-03 | AC8 | có | `apps/backend/src/modules/admin/reports/admin-reports.service.spec.ts`, `apps/backend/test/admin-reports.e2e-spec.ts` |
| REQ-ADMIN-03 | AC6 | có | `apps/backend/test/admin-reports.e2e-spec.ts` |
| REQ-ADMIN-03 | AC7 | có | `apps/backend/test/admin-reports.e2e-spec.ts` |
| REQ-ADMIN-03 | AC9 | có | `apps/admin/src/domain/reports/caseText.spec.ts`, `apps/admin/src/features/reports/case/ReportCasePage.spec.tsx` +1 |
| REQ-ADMIN-04 | AC1 | có | `apps/admin/src/features/users/UserPage.spec.tsx`, `apps/backend/test/admin-users.e2e-spec.ts` |
| REQ-ADMIN-04 | AC2 | có | `apps/admin/src/features/users/UsersListPage.spec.tsx`, `apps/backend/test/admin-users.e2e-spec.ts` |
| REQ-ADMIN-04 | AC3 | có | `apps/admin/src/features/users/UserPage.spec.tsx`, `apps/backend/test/admin-users.e2e-spec.ts` |
| REQ-ADMIN-04 | AC4 | có | `apps/admin/src/features/users/UserPage.spec.tsx`, `apps/backend/test/admin-users.e2e-spec.ts` |
| REQ-ADMIN-04 | AC5 | có | `apps/admin/src/features/users/UserPage.spec.tsx`, `apps/backend/test/admin-users.e2e-spec.ts` |
| REQ-ADMIN-05 | AC1 | có | `apps/backend/test/admin-report-actions.e2e-spec.ts`, `apps/backend/test/admin-servers.e2e-spec.ts` |
| REQ-ADMIN-05 | AC2 | có | `apps/admin/src/features/reports/case/ReportCasePage.spec.tsx`, `apps/admin/src/shared/ui/dialog/typeName.spec.ts` |
| REQ-ADMIN-05 | AC3 | có | `apps/backend/test/admin-report-actions.e2e-spec.ts`, `apps/backend/test/admin-servers.e2e-spec.ts` |
| REQ-ADMIN-06 | AC1 | có | `apps/backend/test/admin-audit.e2e-spec.ts` |
| REQ-ADMIN-06 | AC2 | có | `apps/backend/src/modules/admin/admin.service.spec.ts`, `apps/backend/test/admin-audit.e2e-spec.ts` |
| REQ-ADMIN-06 | AC3 | có | `apps/backend/test/admin-audit.e2e-spec.ts`, `apps/backend/test/admin-auth.e2e-spec.ts` |
| REQ-ADMIN-06 | AC4 | có | `apps/backend/test/admin-audit.e2e-spec.ts` |
