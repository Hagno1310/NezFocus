# NezFocus

App mobile học nhóm cho sinh viên: server và kênh chat, phòng voice/video, và **phòng học** nơi cả nhóm chạy chung một đồng hồ Pomodoro (Room Session). Kèm web quản trị cho đội vận hành xử lý báo cáo vi phạm. Đồ án môn App, bản **MVP-Đồ án** chạy trên **Android**.

Đặc tả chức năng (nguồn sự thật duy nhất): [`docs/SRS_NezFocus.md`](docs/SRS_NezFocus.md). Giao diện: [`DESIGN.md`](DESIGN.md) và [`docs/design/screens/`](docs/design/screens/).

## Bản demo

| Thành phần   | Địa chỉ                                                                           |
| ------------ | --------------------------------------------------------------------------------- |
| API          | `https://api.nezfocus.campusgig.tech`                                             |
| Web quản trị | `https://admin.nezfocus.campusgig.tech`                                           |
| Link mời     | `https://nezfocus.campusgig.tech/invite/…`                                        |
| App Android  | [Tải APK](https://nezfocus.campusgig.tech/nezfocus.apk) (bản preview, Android 7+) |

Một VPS chạy toàn bộ backend, LiveKit (kèm TURN/TLS cổng 443), PostgreSQL, Redis, SeaweedFS và Caddy (SRS v1.15, CR-32). Dữ liệu mẫu (16 tài khoản, 3 server, tin nhắn, việc nhóm, lịch sử học, báo cáo): [`docs/du-lieu-demo.md`](docs/du-lieu-demo.md).

## Tính năng chính

| Nhóm               | Có gì                                                                                                    |
| ------------------ | -------------------------------------------------------------------------------------------------------- |
| Tài khoản          | Đăng ký bằng mã email, đăng nhập mật khẩu hoặc OTP, quản lý thiết bị, đổi / quên mật khẩu, xóa tài khoản |
| Server             | Tạo từ mẫu, link mời (App Link), kênh và danh mục, role và quyền theo bitmap, kiểm duyệt thành viên      |
| Nhắn tin           | Chat real-time, trả lời, sửa / xóa, ghim, reaction, mention, ảnh, hàng đợi gửi khi mất mạng              |
| Voice / video      | Phòng voice LiveKit, gọi 1-1 và nhóm trong DM, tắt mic theo quyền                                        |
| Học nhóm           | Room Session đồng bộ cả phòng, Học một mình, báo chuyển pha khi khóa máy, streak, thống kê, việc nhóm    |
| Bạn bè & thông báo | Lời mời kết bạn, DM, hộp thư thông báo, push FCM                                                         |
| An toàn            | Báo cáo tin / hồ sơ / server, tab Báo cáo cho moderator, khóa tài khoản                                  |
| Web quản trị       | Tổng quan số liệu, hàng đợi báo cáo, xử lý vụ việc, người dùng, gỡ server, nhật ký quản trị              |

Danh sách REQ và tiêu chí chấp nhận: SRS mục 4. Việc để sau MVP (v1.x): issue nhãn `de-xuat-hoan`.

## Cấu trúc repo

pnpm monorepo:

| Thư mục           | Nội dung                                                                     |
| ----------------- | ---------------------------------------------------------------------------- |
| `apps/mobile`     | React Native + Expo (dev build), TypeScript, chỉ Android                     |
| `apps/backend`    | NestJS modular monolith, Drizzle + PostgreSQL, Redis, WebSocket Gateway      |
| `apps/admin`      | Web quản trị, React + Vite, phiên bằng cookie HttpOnly                       |
| `packages/shared` | zod schema, mã lỗi, permission calculator, OpenAPI: dùng chung app ↔ backend |
| `packages/mascot` | Mascot Runtime (Rive) + `playground/` để thử trên web                        |
| `infra`           | Docker Compose cho dev và cho VPS demo, Caddy, LiveKit, nginx                |
| `docs`            | SRS, change notes, đặc tả màn hình, hướng dẫn vận hành                       |
| `Des`             | Bản vẽ `nezfocus.pen`, mascot, logo                                          |

Bản đồ chi tiết (luồng code, chỗ đặt file mới, tra SRS nhanh): [`OVERVIEW.md`](OVERVIEW.md).

## Chạy trên máy

Cần Node 22, pnpm 10, Docker. Hướng dẫn đầy đủ: [`docs/getting-started.md`](docs/getting-started.md).

```bash
pnpm install
cp apps/backend/.env.example apps/backend/.env
cp apps/mobile/.env.example apps/mobile/.env   # đặt IP Wi-Fi của máy
pnpm dev:infra && pnpm dev:backend             # API: http://localhost:3000/api/v1/health
pnpm dev:mobile
pnpm --filter admin dev                        # web quản trị
```

## Chất lượng

- Mỗi feature truy về một REQ-ID; mỗi AC (kể cả case âm) có test hoặc được kiểm tay. Độ phủ AC bằng test tự động: [`docs/do-phu-ac.md`](docs/do-phu-ac.md) (sinh bằng `pnpm ac-coverage`).
- CI (`.github/workflows/ci.yml`): lint, format, typecheck, unit test, e2e backend trên Postgres; merge vào `main` thì đẩy image backend lên GHCR.
- `mobile-build.yml`: build app qua EAS (chạy tay).

## Deploy và vận hành

- Dựng VPS từ đầu: [`docs/deploy.md`](docs/deploy.md).
- Hằng ngày (log, cập nhật bản mới bằng `infra/update.sh`, backup, DB): [`docs/van-hanh.md`](docs/van-hanh.md).
- Phát hành Android, quyền và foreground service: [`docs/phat-hanh-android.md`](docs/phat-hanh-android.md).

## Quy trình

- Quy tắc cho người và AI agent: [`AGENTS.md`](AGENTS.md). Từ ticket tới merge: [`docs/WORKFLOW.md`](docs/WORKFLOW.md). Tiến độ: [`docs/tien-do.md`](docs/tien-do.md).
- Task là GitHub Issues; branch `<loại>/<số issue>-<mô-tả>`; commit theo [Conventional Commits](https://www.conventionalcommits.org) (hook `commit-msg` kiểm tra).
