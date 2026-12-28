# Vận hành server demo

Dành cho cả nhóm, kể cả người không tham gia deploy: vào server, xem log, tạo tài khoản admin, đưa bản mới lên, xem dữ liệu bằng DBeaver, xử lý sự cố. Cách dựng server từ đầu nằm ở [`deploy.md`](deploy.md); chỉ cần khi dựng lại máy.

> **Ba điều không bao giờ làm trên server**
>
> 1. `docker compose down -v`, `docker volume rm`, `docker system prune --volumes`: **xóa sạch database và tệp đã tải lên**. Muốn dừng thì dùng `dc stop`, muốn chạy lại thì `dc restart`.
> 2. Dán nội dung `.env.prod` (mật khẩu DB, khóa JWT, SMTP, FCM) vào chat, issue, PR hay ảnh chụp màn hình.
> 3. Sửa dữ liệu bằng tay trong DB khi chưa báo nhóm và chưa có backup mới (mục 8).

## Mục lục

- [1. Bức tranh chung](#vh-1)
- [2. Vào server](#vh-2)
  - [2.1. Lần đầu: xin quyền SSH](#vh-2-1)
  - [2.2. Hằng ngày](#vh-2-2)
- [3. Xem tình trạng](#vh-3)
- [4. Xem log](#vh-4)
- [5. Đưa bản mới lên](#vh-5)
  - [5.1. Code backend, migration, cấu hình `infra/`](#vh-5-1)
  - [5.2. Web quản trị](#vh-5-2)
  - [5.3. App Android](#vh-5-3)
  - [5.4. Đổi cấu hình trong `.env.prod`](#vh-5-4)
  - [5.5. Quay về bản trước](#vh-5-5)
  - [5.6. Trang giới thiệu](#vh-5-6)
- [6. Tài khoản](#vh-6)
- [7. Database](#vh-7)
  - [7.1. DBeaver (khuyên dùng)](#vh-7-1)
  - [7.2. Không có DBeaver: `psql` trên server](#vh-7-2)
  - [7.3. Sửa dữ liệu bằng tay](#vh-7-3)
  - [7.4. Xem file tải lên (S3)](#vh-7-4)
- [8. Backup](#vh-8)
- [9. Xử lý sự cố](#vh-9)
- [10. Hạn và giới hạn cần nhớ](#vh-10)

## <a id="vh-1"></a>1. Bức tranh chung

Một VPS (thuevpsgiare.com, gói VPS NVME R2: 2 vCPU, 4GB RAM, 35GB, Ubuntu 24.04, IP `103.14.49.34`) chạy toàn bộ phía server bằng Docker Compose. App Android không nằm ở đây: bản preview build trên EAS rồi cài vào máy.

| Tên miền                        | Dùng cho                                     |
| ------------------------------- | -------------------------------------------- |
| `api.nezfocus.campusgig.tech`   | API và Gateway của app, LiveKit (`/livekit`) |
| `admin.nezfocus.campusgig.tech` | Web quản trị                                 |
| `nezfocus.campusgig.tech`       | Link mời (`/invite/<mã>`), App Links         |
| `files.nezfocus.campusgig.tech` | Ảnh và tệp đính kèm (SeaweedFS)              |
| `turn.nezfocus.campusgig.tech`  | TURN cho voice khi mạng chặn UDP             |

| Service    | Là gì                                                          |
| ---------- | -------------------------------------------------------------- |
| `router`   | nginx giữ cổng 443, chia TURN sang LiveKit, còn lại sang Caddy |
| `caddy`    | HTTPS (tự xin và gia hạn chứng chỉ), chia theo tên miền        |
| `backend`  | NestJS, image `ghcr.io/hagno1310/nezfocus-backend` do CI build |
| `migrate`  | Chạy migration rồi tự thoát (`Exited (0)` là bình thường)      |
| `postgres` | Database                                                       |
| `redis`    | Hàng đợi email, presence, giới hạn tần suất                    |
| `s3`       | SeaweedFS, kho tệp kiểu S3                                     |
| `livekit`  | Máy chủ voice / gọi                                            |

Trên server, mọi thứ nằm ở `/home/deploy/nezfocus` (bản clone của repo):

| Đường dẫn                      | Là gì                                            |
| ------------------------------ | ------------------------------------------------ |
| `infra/.env.prod`              | Mọi cấu hình và mật khẩu (không có trong git)    |
| `infra/seaweedfs/s3.prod.json` | Khóa của kho tệp (không có trong git)            |
| `infra/admin-dist/`            | Web quản trị đã build (không có trong git)       |
| `infra/download/nezfocus.apk`  | APK cho nút tải ở trang mời (không có trong git) |
| `infra/landing/`               | Trang giới thiệu (không có trong git, mục 5.6)   |
| `infra/update.sh`              | Đưa bản `main` mới nhất lên (mục 5)              |
| `infra/backup/backup.sh`       | Backup, cron chạy 3:30 sáng mỗi ngày             |
| `/home/deploy/backups/`        | Bản backup, giữ 7 ngày                           |

Bản gốc của `.env.prod` do Hiếu giữ (máy Hiếu và trình quản lý mật khẩu). Cần một giá trị trong đó thì hỏi trực tiếp, không gửi qua nhóm chat.

## <a id="vh-2"></a>2. Vào server

### <a id="vh-2-1"></a>2.1. Lần đầu: xin quyền SSH

Server chỉ cho đăng nhập bằng SSH key, không có mật khẩu. Mỗi người một key riêng.

1. Tạo key trên máy mình (Git Bash hoặc PowerShell), Enter qua các câu hỏi:

   ```sh
   ssh-keygen -t ed25519 -f ~/.ssh/nezfocus_vps -C "<tên bạn>"
   ```

2. Gửi **file `~/.ssh/nezfocus_vps.pub`** (public key, gửi công khai được) cho người đã có quyền. **Không gửi file không có đuôi `.pub`**: đó là private key.
3. Người có quyền thêm key vào server:

   ```sh
   ssh nezfocus-vps "echo '<nội dung file .pub>' >> ~/.ssh/authorized_keys"
   ```

   Thu hồi quyền: xóa dòng có tên người đó trong `~/.ssh/authorized_keys` trên server.

4. Thêm vào file `~/.ssh/config` trên máy mình (tạo file nếu chưa có):

   ```text
   Host nezfocus-vps
     HostName 103.14.49.34
     User deploy
     IdentityFile ~/.ssh/nezfocus_vps
     IdentitiesOnly yes
   ```

### <a id="vh-2-2"></a>2.2. Hằng ngày

```sh
ssh nezfocus-vps          # vào server
exit                      # ra
```

Mọi lệnh ở các mục sau gõ **trong server** (sau `ssh nezfocus-vps`), trừ khi ghi "trên máy mình". `dc` là lệnh tắt đã cài sẵn cho `docker compose -f ~/nezfocus/infra/docker-compose.prod.yml --env-file ~/nezfocus/infra/.env.prod`, gõ ở thư mục nào cũng được. `admin-cli` mở menu tài khoản admin (mục 6).

Chạy một lệnh mà không ở lại server: `ssh nezfocus-vps "bash -ic 'dc ps'"`.

**Bị khóa ngoài SSH** (mất key, sửa nhầm cấu hình SSH): vào panel thuevpsgiare.com → VPS → nút **Console**, đăng nhập `root` bằng mật khẩu trên panel. Console là cửa dự phòng duy nhất, đừng đổi mật khẩu root khi chưa báo nhóm.

## <a id="vh-3"></a>3. Xem tình trạng

```sh
dc ps                                   # các service; mọi dòng "Up", backend "(healthy)"
curl -s https://api.nezfocus.campusgig.tech/api/v1/health   # {"status":"ok","db":"up"}
docker stats --no-stream                # RAM / CPU từng container
free -h                                 # RAM cả máy
df -h /                                 # ổ đĩa (35GB)
```

Server khởi động lại (reboot, mất điện) thì Docker tự bật lại mọi service (`restart: unless-stopped`), không cần làm gì.

## <a id="vh-4"></a>4. Xem log

```sh
dc logs -f backend                      # theo dõi trực tiếp, Ctrl+C để thoát
dc logs --tail=200 backend              # 200 dòng cuối
dc logs --since=30m backend             # 30 phút gần nhất
dc logs --since=1h backend | grep -i error
dc logs --tail=100 caddy                # chứng chỉ, request lỗi ở tầng HTTPS
dc logs --tail=100 livekit              # voice
dc logs migrate                         # migration của lần deploy gần nhất
```

Mỗi service giữ tối đa 3 × 10MB log; log cũ hơn tự mất. Cần giữ lại thì chép ra: `dc logs --since=2h backend > ~/loi-$(date +%F).log`, rồi trên máy mình `scp nezfocus-vps:loi-*.log .`.

## <a id="vh-5"></a>5. Đưa bản mới lên

### <a id="vh-5-1"></a>5.1. Code backend, migration, cấu hình `infra/`

1. PR merge vào `main`.
2. Chờ CI của commit merge xanh: GitHub → tab **Actions** → workflow **CI** trên `main`. Bước `backend-image` đẩy image mới lên GHCR; chưa xanh mà deploy thì server vẫn lấy image cũ.
3. Trên server:

   ```sh
   ~/nezfocus/infra/update.sh
   ```

   Script lấy code mới (`git pull`), tải image backend mới, chạy migration, khởi động lại những service có thay đổi, chờ backend healthy rồi xóa image cũ. Báo `backend not healthy` thì xem `dc logs --tail=100 backend migrate`.

4. Đổi `infra/Caddyfile` thì thêm `dc restart caddy` (Caddy không tự đọc lại file).

### <a id="vh-5-2"></a>5.2. Web quản trị

Server không build được web (VPS 4GB). **Trên máy mình**, ở thư mục repo, trên `main` mới nhất:

```sh
pnpm --filter admin build
scp -r apps/admin/dist/. nezfocus-vps:nezfocus/infra/admin-dist/
```

Không cần khởi động lại gì; tải lại trang (Ctrl+F5).

### <a id="vh-5-3"></a>5.3. App Android

App không nằm trên server. Có thay đổi ở `apps/mobile` hay `packages/shared` thì build bản preview mới (trên máy mình): `pnpm --filter mobile build:preview`, rồi gửi link APK. Chi tiết: [`getting-started.md`](getting-started.md) mục 9.6. Đổi API theo kiểu app cũ không gọi được thì nhắc mọi người cài bản mới.

Nút "Tải NezFocus cho Android" ở trang mời (người chưa cài app bấm link mời) tải `https://nezfocus.campusgig.tech/nezfocus.apk`, là file APK chép lên server. Mỗi lần có bản preview mới: mở trang build trên expo.dev, bấm **Download** để tải file `.apk` về máy, rồi ở thư mục chứa file đó:

```sh
scp <tên-file>.apk nezfocus-vps:nezfocus/infra/download/nezfocus.apk
```

Không cần khởi động lại gì. Kiểm: `curl -sI https://nezfocus.campusgig.tech/nezfocus.apk` ra `200` và `content-type: application/vnd.android.package-archive`. Chưa chép file nào thì nút tải ra trang lỗi 404.

### <a id="vh-5-4"></a>5.4. Đổi cấu hình trong `.env.prod`

```sh
nano ~/nezfocus/infra/.env.prod         # sửa, Ctrl+O Enter để lưu, Ctrl+X để thoát
dc up -d                                # chỉ tạo lại service có biến bị đổi
```

Đổi trong `.env.prod` trên server thì báo người giữ bản gốc (mục 1) để sửa theo.

### <a id="vh-5-5"></a>5.5. Quay về bản trước

Mỗi commit trên `main` có image riêng, tag `sha-<7 ký tự đầu của commit>` (xem ở GitHub → Packages → `nezfocus-backend`). Bản mới lỗi:

```sh
nano ~/nezfocus/infra/.env.prod         # BACKEND_IMAGE=ghcr.io/hagno1310/nezfocus-backend:sha-abc1234
dc up -d backend
```

Migration không chạy ngược: bản mới đã đổi bảng (xóa / đổi tên cột) thì bản cũ có thể lỗi theo. Khi đó sửa tiến (PR sửa lỗi) thay vì quay lui. Sửa xong nhớ đặt lại `BACKEND_IMAGE=…:latest`.

### <a id="vh-5-6"></a>5.6. Trang giới thiệu

Trang giới thiệu (`apps/landing/prototype/`) nằm ở gốc domain app: `https://nezfocus.campusgig.tech/`. Đây là file tĩnh đã đóng gói sẵn, không cần build. Caddy chỉ trả file ở `/`, `/img/`, `/fonts/`, `/shots/`, `/scene.bundle.js`, `robots.txt` và `sitemap.xml`; các đường dẫn khác (`/invite/...`, `/terms`, `/privacy`, `/nezfocus.apk`) vẫn như cũ. Mỗi lần trang đổi, **trên máy mình**, ở thư mục repo, trên `main` mới nhất:

```sh
scp -r apps/landing/prototype/. nezfocus-vps:nezfocus/infra/landing/
```

Không cần khởi động lại gì. Nút tải trên trang trỏ tới `/nezfocus.apk`, nên có bản app mới chỉ cần chép APK như mục 5.3. Lần đầu: chép file trước rồi mới chạy `update.sh` (nếu chưa có `infra/landing/` thì Docker tạo một thư mục rỗng do root sở hữu).

## <a id="vh-6"></a>6. Tài khoản

- **Người dùng app** tự đăng ký trong app (mã gửi qua email). Khóa / mở tài khoản, xử lý báo cáo: trên web quản trị.
- **Admin web quản trị** chỉ tạo, đặt lại mật khẩu, đổi tên, vô hiệu hóa được bằng menu trên server (DEC-44):

  ```sh
  ssh nezfocus-vps
  admin-cli
  ```

  `admin-cli` là lệnh tắt cho `dc exec backend node dist/modules/admin/cli/admin-cli.js`. Ở máy dev dùng `pnpm --filter backend admin`, nhưng script đó biên dịch TypeScript rồi chạy với `.env` của máy dev; image production chỉ có code đã build, không có pnpm và mã nguồn, nên trên server gọi thẳng file JS trong container backend.

  Quên mật khẩu admin: cũng menu này, mục đặt lại mật khẩu.

## <a id="vh-7"></a>7. Database

### <a id="vh-7-1"></a>7.1. DBeaver (khuyên dùng)

DBeaver đủ dùng, không cần cài thêm. Postgres chỉ mở cho chính server (`127.0.0.1:5432`), nên DBeaver vào qua SSH bằng đúng key ở mục 2.

1. **Database → New Database Connection → PostgreSQL → Next.**
2. Tab **Main**:
   - Host `localhost`, Port `5432`, Database `nezfocus`.
   - Username `nezfocus`, Password: `POSTGRES_PASSWORD` trong `.env.prod` (hỏi người giữ).
3. Tab **SSH**: tick **Use SSH Tunnel**.
   - Host `103.14.49.34`, Port `22`, User name `deploy`.
   - Authentication **Public Key**, Private key: `C:\Users\<bạn>\.ssh\nezfocus_vps`. Passphrase để trống nếu lúc tạo key không đặt.
4. **Connection details (name, type, …)**:
   - Connection name `NezFocus PROD`.
   - Connection type **Production**: DBeaver tô đỏ, hỏi lại trước khi chạy lệnh sửa dữ liệu và tắt auto-commit.
   - Tick **Read-only connection**. Chỉ bỏ tick khi thật sự cần sửa (mục 7.3).
5. **Test Connection** → Finish. Lần đầu DBeaver có thể đòi tải driver PostgreSQL: đồng ý.

   Báo `EOFException` / `The connection attempt failed`: SSH vào được nhưng Postgres không nghe trên VPS. Trên server `ss -ltn | grep 5432` phải có `127.0.0.1:5432`; không có thì server chưa chạy bản compose mới nhất (`~/nezfocus/infra/update.sh`). Báo lỗi SSH (`Auth fail`) thì key chưa được thêm (mục 2.1).

Bảng nằm ở `nezfocus` → `Schemas` → `public`; lịch sử migration ở schema `drizzle`. Id (Snowflake) là số rất lớn: copy dưới dạng chữ, đừng để Excel đổi thành số mũ.

### <a id="vh-7-2"></a>7.2. Không có DBeaver: `psql` trên server

```sh
dc exec postgres sh -c 'psql -U "$POSTGRES_USER" "$POSTGRES_DB"'
```

Trong `psql`: `\dt` liệt kê bảng, `\d users` xem cột, `\q` thoát. Câu SQL kết thúc bằng `;`.

### <a id="vh-7-3"></a>7.3. Sửa dữ liệu bằng tay

Hầu hết việc quản lý (khóa người dùng, xóa server, xử lý báo cáo) có trên web quản trị và được ghi Nhật ký; ưu tiên làm ở đó. Bắt buộc phải sửa trong DB thì:

1. Báo nhóm.
2. Backup ngay: `~/nezfocus/infra/backup/backup.sh`.
3. Viết `SELECT` với đúng điều kiện trước, xem đúng các dòng cần sửa, rồi mới đổi thành `UPDATE` / `DELETE` cùng điều kiện đó.
4. Bỏ Read-only của kết nối, chạy, **Commit**, rồi bật lại Read-only.

Không sửa bảng `drizzle.__drizzle_migrations` và không đổi cấu trúc bảng bằng tay: đổi cấu trúc phải qua migration trong code (PR).

### <a id="vh-7-4"></a>7.4. Xem file tải lên (S3)

Ảnh đại diện, icon server và tệp trong tin nhắn nằm ở SeaweedFS (container `s3`), bucket `nezfocus`. Trong DB chỉ lưu đường dẫn tới file.

- `public/avatars/<id tệp>/`: `128.webp`, `256.webp`, `512.webp`. Đây là ID của tệp, không phải ID người dùng; avatar mỗi lần đổi là một thư mục mới.
- `public/server-icons/<id tệp>/`: tương tự, cho icon server.
- `attachments/<id tệp>/`: ảnh trong tin nhắn, gồm `original.*` và `thumbnail.webp`. Riêng tư, chỉ xem được qua app.
- `uploads/`: tệp vừa tải lên, chưa xử lý xong.

Mở `https://files.nezfocus.campusgig.tech` bằng trình duyệt sẽ thấy `AccessDenied`. Như vậy là đúng: app chỉ đọc / ghi qua link có chữ ký do backend cấp, còn ai không có key thì không xem được danh sách file.

**WinSCP (có giao diện):**

1. New Site:
   - File protocol: **Amazon S3**
   - Encryption: TLS/SSL Implicit
   - Host: `files.nezfocus.campusgig.tech`, port `443`
2. Access key ID và Secret access key: giá trị của `S3_ACCESS_KEY` và `S3_SECRET_KEY` trong `infra/.env.prod`. Xin người giữ file này, như mật khẩu DB.
   - Secret có thể bắt đầu bằng `-`. Đừng nhấp đúp để chọn, vì cách đó dừng ở dấu `-` hoặc `_` và chép thiếu. Bôi đen cả phần sau dấu `=`.
   - Chép thiếu thì WinSCP báo `The request signature we calculated does not match`.
3. Advanced → Environment → S3:
   - Default region: `us-east-1`
   - URL style: **Path**
4. Save, Login.

Xem file: chuột phải → **Open**, hoặc tải về (F5) rồi mở. Đừng nhấp đúp: WinSCP mở bằng trình sửa văn bản nên ảnh hiện thành ký tự lạ.

**Không xóa, không đổi tên file ở đây.** DB vẫn trỏ tới đường dẫn cũ, nên app sẽ hiện ảnh vỡ. Muốn gỡ ảnh vi phạm thì dùng "Đặt lại hồ sơ" trên web quản trị.

**Không có WinSCP, xem nhanh qua SSH:**

```bash
echo "fs.ls -l /buckets/nezfocus/public/avatars" | dc exec -T s3 weed shell
```

## <a id="vh-8"></a>8. Backup

- Tự chạy 3:30 sáng mỗi ngày, giữ 7 ngày, ở `~/backups/` trên server: `db-<ngày>.dump` (database) và `files-<ngày>.tar.gz` (ảnh, tệp). Nhật ký: `tail ~/backups/backup.log`.
- Chạy ngay (trước khi sửa tay, trước buổi demo): `~/nezfocus/infra/backup/backup.sh`.
- Chép về máy mình (**trên máy mình**): `scp "nezfocus-vps:backups/db-*.dump" .`. Nên giữ một bản ngoài server trước buổi bảo vệ.
- Nhà cung cấp VPS cũng backup hằng ngày nhưng không cam kết gì (điều khoản của họ), nên không dựa vào đó.
- Khôi phục: `docs/runbooks/khoi-phuc-backup.md` (diễn tập trên laptop và khôi phục thật). Khôi phục ghi đè toàn bộ dữ liệu hiện tại, chỉ làm khi cả nhóm đồng ý.

## <a id="vh-9"></a>9. Xử lý sự cố

Bắt đầu từ `dc ps` và `dc logs --tail=100 <service>`.

| Hiện tượng                                             | Xem gì / làm gì                                                                                                                                                                                          |
| ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| App báo không kết nối được, mọi màn đều lỗi            | `curl` health (mục 3). Không trả lời: `dc ps`, backend có `Up` không; `dc logs --tail=100 backend`.                                                                                                      |
| Trình duyệt báo 502 ở `api.` / `admin.`                | Backend đang chết hoặc đang khởi động: `dc logs --tail=100 backend`. Vừa deploy thì chờ 30 giây.                                                                                                         |
| Backend khởi động lại liên tục                         | `dc logs --tail=100 backend`: thường là thiếu / sai biến trong `.env.prod` (dòng đầu lỗi ghi tên biến), hoặc migration lỗi (`dc logs migrate`).                                                          |
| Lỗi `column ... does not exist`                        | Migration chưa chạy: `dc up -d` (chạy lại `migrate`), xem `dc logs migrate`.                                                                                                                             |
| Không nhận được email mã                               | `dc logs --since=30m backend \| grep -i mail` (lỗi sau 3 lần thử ghi "failed (try 3/3)"); Brevo → **Transactional** → **Logs** xem mail có đi không, có vào thư rác không; Brevo giới hạn 300 mail/ngày. |
| Không có push                                          | `dc logs --since=30m backend \| grep -i -E "fcm\|push"`; biến `FCM_*` trong `.env.prod`; trên máy: quyền thông báo của app.                                                                              |
| Không vào được phòng voice                             | `dc logs --tail=100 livekit`; ufw còn mở cổng không (`sudo ufw status`: TCP 80, 443, 7881; UDP 3478, 50000–50200).                                                                                       |
| Voice hỏng sau khoảng 2 tháng chạy                     | Caddy đã gia hạn chứng chỉ TURN mà LiveKit chưa đọc lại: `dc restart livekit`.                                                                                                                           |
| Ảnh không tải lên / không hiện                         | `dc logs --tail=100 s3`; mở `https://files.nezfocus.campusgig.tech` thấy lỗi XML `AccessDenied` là S3 vẫn sống.                                                                                          |
| Chứng chỉ HTTPS lỗi / hết hạn                          | `dc logs caddy \| grep -i -E "error\|obtain"`. Thường do DNS của tên miền không còn trỏ về VPS.                                                                                                          |
| Link mời không mở thẳng vào app                        | `https://nezfocus.campusgig.tech/.well-known/assetlinks.json` phải có `ANDROID_CERT_SHA256` của bản đang cài (mục 5.4).                                                                                  |
| Ổ gần đầy (`df -h /` trên 85%)                         | `docker system df`; `docker image prune -f`; xem `du -sh ~/backups`. Không dùng lệnh `prune` có `--volumes`.                                                                                             |
| Máy chậm, hết RAM                                      | `docker stats --no-stream`, `free -h`. Tạm thời `dc restart <service>` nặng nhất, rồi báo nhóm.                                                                                                          |
| SSH báo `Connection refused` / treo sau vài lần gõ sai | fail2ban chặn IP của bạn 10 phút. Chờ, hoặc người khác gỡ: `sudo fail2ban-client set sshd unbanip <IP của bạn>`.                                                                                         |

LiveKit hoặc email lỗi thì phần còn lại vẫn chạy (NFR-AVAIL-05; test `apps/backend/test/degraded.e2e-spec.ts`, `mail.e2e-spec.ts`):

- **LiveKit chết:**
  - chat, Học một mình, đồng hồ và pha của phiên phòng vẫn chạy (đồng hồ do backend giữ);
  - người đang ở phòng giữ ghế, app hiện "Đang kết nối lại…" và tự nối lại khi LiveKit sống;
  - người mới bấm vào phòng nhận Toast "Chưa vào được phòng" kèm nút thử lại;
  - tắt mic, mời ra, xoá phòng vẫn trả 204, lỗi gọi LiveKit chỉ ghi `warn` trong log backend.
- **Email chết:**
  - request gửi mã vẫn trả 200, vì job nằm trong hàng đợi, thử 3 lần rồi ghi `error` (dòng "Không nhận được email mã" ở trên);
  - người dùng không nhận được mã thì dùng "Gửi lại mã" hoặc "Đăng nhập bằng mật khẩu", lối vào luôn có (spec 01 S-AUTH-03).

Lỗi mới, không nằm trong bảng: chép log (mục 4), mở issue bằng `/triage`, ghi giờ xảy ra và thao tác trước đó.

## <a id="vh-10"></a>10. Hạn và giới hạn cần nhớ

| Thứ                       | Hạn / giới hạn                                                            |
| ------------------------- | ------------------------------------------------------------------------- |
| VPS (thuevpsgiare.com)    | Thuê từ 21/12/2026, kỳ 3 tháng: gia hạn trước **21/03/2027**              |
| Tên miền `campusgig.tech` | Xem ngày hết hạn ở nơi đăng ký; hết hạn là mọi tên `*.nezfocus` chết theo |
| Brevo (email)             | 300 email / ngày (gói miễn phí)                                           |
| Chứng chỉ HTTPS           | Caddy tự gia hạn; sau đó cần `dc restart livekit` (mục 9)                 |
| Ổ đĩa                     | 35GB; log tự giới hạn, backup giữ 7 ngày                                  |
