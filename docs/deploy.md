# Deploy server demo

Server demo của đồ án (CR-32, SRS v1.15): **một VPS** chạy cả `infra/docker-compose.prod.yml`, gồm backend, Postgres, Redis, SeaweedFS (S3), LiveKit (kèm TURN), Caddy và nginx `router`. Ticket: P4-B2.3 (#193). App Android không deploy lên đây: bản preview build trên EAS (`docs/getting-started.md` mục 9.6) và gọi API của server này.

```text
điện thoại / trình duyệt
        │ 443 (TCP)                      3478, 50000–50200 (UDP), 7881 (TCP)
        ▼                                          │
     router (nginx, chia theo SNI) ── turn.* ──► livekit ◄──┘
        │ còn lại
        ▼
      caddy ── api.*    → backend (+ /livekit → livekit)
            ── nezfocus.* → backend (link mời, assetlinks.json)
            ── admin.*  → apps/admin/dist + /api → backend
            ── files.*  → s3 (SeaweedFS)
```

| Tên (DEC-45)                    | Biến trong `.env.prod` | Dùng cho                                |
| ------------------------------- | ---------------------- | --------------------------------------- |
| `api.nezfocus.campusgig.tech`   | `API_DOMAIN`           | REST, Gateway, LiveKit (`/livekit`)     |
| `nezfocus.campusgig.tech`       | `APP_DOMAIN`           | Link mời, App Links (`assetlinks.json`) |
| `admin.nezfocus.campusgig.tech` | `ADMIN_DOMAIN`         | Web quản trị                            |
| `files.nezfocus.campusgig.tech` | `S3_DOMAIN`            | Tải tệp lên / về (presigned URL)        |
| `turn.nezfocus.campusgig.tech`  | `TURN_DOMAIN`          | TURN/TLS qua 443 khi mạng chặn UDP      |

## 1. Chuẩn bị (một lần)

- **DNS** của `campusgig.tech`: bản ghi A `nezfocus` và A `*.nezfocus` về IP VPS. Dùng Cloudflare thì để _DNS only_ (proxy cam làm hỏng TURN và voice).
- **Image backend** `ghcr.io/hagno1310/nezfocus-backend:latest` do CI đẩy lên khi merge `main`. Package phải để **Public** (chủ package: GitHub → Packages → `nezfocus-backend` → Package settings → Change visibility); không thì trên VPS `docker login ghcr.io` bằng token `read:packages`.
- **Email (Brevo):** gửi từ `no-reply@campusgig.tech`: tên miền gốc đã xác thực với Brevo (bản ghi `brevo-code`, `brevo1/2._domainkey`, `_dmarc` của `campusgig.tech`), nên không thêm bản ghi DNS nào. Trên Brevo: _Senders, domains, IPs_ › Domains thấy `campusgig.tech` Authenticated; Senders có `no-reply@campusgig.tech`; _SMTP & API_ › SMTP tạo SMTP key mới (giá trị chỉ hiện một lần) làm `SMTP_PASS`, Login làm `SMTP_USER`. Nên thêm IP VPS ở _Security_ › Authorized IPs rồi bật chặn IP lạ cho SMTP key.
- **FCM:** ba trường của service account Firebase (`FCM_PROJECT_ID`, `FCM_CLIENT_EMAIL`, `FCM_PRIVATE_KEY`), cùng project với `google-services.json` của app.
- **SSH key** trên máy đi deploy (Windows, Git Bash):

  ```sh
  ssh-keygen -t ed25519 -f ~/.ssh/nezfocus_vps -C nezfocus-vps-deploy
  # gắn vào VPS: nhập mật khẩu root ở panel một lần
  cat ~/.ssh/nezfocus_vps.pub | ssh root@<IP> "mkdir -p ~/.ssh && chmod 700 ~/.ssh && cat >> ~/.ssh/authorized_keys && chmod 600 ~/.ssh/authorized_keys"
  ```

  Thêm vào `~/.ssh/config` để gõ `ssh nezfocus-vps`:

  ```text
  Host nezfocus-vps
    HostName <IP>
    User deploy
    IdentityFile ~/.ssh/nezfocus_vps
    IdentitiesOnly yes
  ```

## 2. Dựng VPS (Ubuntu 24.04, một lần, chạy bằng root)

Lỡ tự khóa mình ngoài SSH thì vào bằng nút **Console** (noVNC) trên panel nhà cung cấp, đăng nhập root bằng mật khẩu.

1. Cập nhật, múi giờ, swap khoảng 2GB (RAM 4GB; migration hay lúc khởi động có thể vọt). Ảnh Ubuntu của thuevpsgiare.com đã có sẵn `/swap.img` 1,9GB và múi giờ Việt Nam: `swapon --show` có dòng thì bỏ qua hai lệnh swap.

   ```sh
   apt-get update && apt-get -y full-upgrade
   timedatectl set-timezone Asia/Ho_Chi_Minh
   fallocate -l 2G /swapfile && chmod 600 /swapfile && mkswap /swapfile && swapon /swapfile
   echo '/swapfile none swap sw 0 0' >> /etc/fstab
   ```

   Có `/var/run/reboot-required` (kernel mới) thì `reboot` sau khi làm xong mục 2.

2. Tự cài bản vá bảo mật: `apt-get install -y unattended-upgrades && dpkg-reconfigure -f noninteractive unattended-upgrades`.
3. User `deploy` (dùng hằng ngày thay root), mang theo key của root:

   ```sh
   adduser --disabled-password --gecos "" deploy
   install -d -m 700 -o deploy -g deploy /home/deploy/.ssh
   install -m 600 -o deploy -g deploy /root/.ssh/authorized_keys /home/deploy/.ssh/authorized_keys
   echo 'deploy ALL=(ALL) NOPASSWD:ALL' > /etc/sudoers.d/deploy && chmod 440 /etc/sudoers.d/deploy
   ```

   `deploy` không có mật khẩu, chỉ vào được bằng key, nên sudo không hỏi mật khẩu.

4. **Thử `ssh nezfocus-vps` (user `deploy`) ở một cửa sổ khác và `sudo true` được** rồi mới khóa SSH. File `10-…` đứng trước `50-cloud-init.conf` nên thắng (sshd lấy giá trị gặp đầu tiên):

   ```sh
   printf 'PermitRootLogin no\nPasswordAuthentication no\nKbdInteractiveAuthentication no\n' > /etc/ssh/sshd_config.d/10-nezfocus.conf
   sshd -t && systemctl reload ssh
   ```

5. Firewall. Docker tự mở cổng nó publish, đi vòng qua ufw, nên compose chỉ publish đúng các cổng dưới đây; Postgres, Redis, backend không publish:

   ```sh
   ufw default deny incoming && ufw default allow outgoing
   ufw allow OpenSSH
   ufw allow 80,443,7881/tcp
   ufw allow 3478/udp && ufw allow 50000:50200/udp
   ufw --force enable
   ```

6. fail2ban (chặn IP dò mật khẩu SSH, jail `sshd` bật sẵn): `apt-get install -y fail2ban`. Xem: `fail2ban-client status sshd`.
7. Docker từ repo chính thức:

   ```sh
   install -m 0755 -d /etc/apt/keyrings
   curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
   chmod a+r /etc/apt/keyrings/docker.asc
   echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" > /etc/apt/sources.list.d/docker.list
   apt-get update && apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
   usermod -aG docker deploy
   ```

## 3. Chạy NezFocus (user `deploy`)

1. Lấy repo (public) và tạo file cấu hình:

   ```sh
   git clone https://github.com/Hagno1310/NezFocus.git ~/nezfocus && cd ~/nezfocus/infra
   cp .env.prod.example .env.prod
   cp seaweedfs/s3.prod.example.json seaweedfs/s3.prod.json
   chmod 600 .env.prod seaweedfs/s3.prod.json
   echo "alias dc='docker compose -f ~/nezfocus/infra/docker-compose.prod.yml --env-file ~/nezfocus/infra/.env.prod'" >> ~/.bashrc
   echo "alias admin-cli='dc exec backend node dist/modules/admin/cli/admin-cli.js'" >> ~/.bashrc
   ```

   Điền `.env.prod`: `BACKEND_IMAGE=ghcr.io/hagno1310/nezfocus-backend:latest`; các secret (`POSTGRES_PASSWORD`, `S3_SECRET_KEY`, `JWT_SECRET`, `LIVEKIT_API_SECRET`) sinh bằng `openssl rand -hex 32` (không dùng base64: `/` và `+` làm hỏng `DATABASE_URL`); SMTP, FCM. `S3_ACCESS_KEY` / `S3_SECRET_KEY` chép y hệt vào `s3.prod.json`. Không dán secret vào chat hay issue.

2. Web quản trị: build ở máy mình (VPS 4GB không nên chạy `pnpm install` cả monorepo), rồi chép lên:

   ```sh
   pnpm --filter admin build
   scp -r apps/admin/dist/. nezfocus-vps:~/nezfocus/infra/admin-dist/
   ```

   Tạo sẵn thư mục cho APK của nút tải ở trang mời (`ssh nezfocus-vps mkdir -p nezfocus/infra/download`; để Docker tự tạo thì thư mục thuộc root, `scp` sau đó bị từ chối), rồi chép APK theo `docs/van-hanh.md` mục 5.3.

3. Chạy: `docker compose -f docker-compose.prod.yml --env-file .env.prod up -d`. Lần đầu Caddy xin chứng chỉ cho từng tên; LiveKit có thể khởi động lại vài lần tới khi có chứng chỉ của `TURN_DOMAIN`.
4. Tài khoản admin web: `admin-cli` (mở lại shell sau bước 1 để có lệnh tắt; `docs/van-hanh.md` mục 6).
5. Backup hằng ngày lúc 3:30 (`crontab -e` của `deploy`):

   ```text
   30 3 * * * $HOME/nezfocus/infra/backup/backup.sh >> $HOME/backups/backup.log 2>&1
   ```

   Bản backup ở `~/backups`, giữ 7 ngày. Khôi phục: runbook của P4-B2.2 (#192).

## 4. Kiểm sau deploy

- `docker compose … ps`: mọi service `running` (riêng `migrate` đã `exited (0)`).
- `curl https://api.nezfocus.campusgig.tech/api/v1/health` trả 200.
- `https://admin.nezfocus.campusgig.tech` mở được trang đăng nhập, đăng nhập được.
- `https://nezfocus.campusgig.tech/.well-known/assetlinks.json` trả JSON (có `ANDROID_CERT_SHA256` sau khi điền).
- Trên bản preview: đăng ký (nhận email mã), gửi ảnh, vào phòng voice; chặn UDP vẫn vào được qua `turn.…:443` (`docs/getting-started.md` mục 9.4).

## 5. Vận hành hằng ngày

Cập nhật bản mới (`infra/update.sh`), xem log, quản lý DB bằng DBeaver, cấp quyền SSH cho thành viên, xử lý sự cố: [`docs/van-hanh.md`](van-hanh.md).

## 6. Sự cố hay gặp

| Hiện tượng                            | Làm gì                                                                                         |
| ------------------------------------- | ---------------------------------------------------------------------------------------------- |
| Voice hỏng sau khoảng 60 ngày         | Caddy đã gia hạn chứng chỉ TURN: `docker compose … restart livekit`                            |
| Backend không lên, log báo thiếu biến | Thiếu `SMTP_HOST` / `MAIL_FROM` / `FCM_*` trong `.env.prod` (`apps/backend/src/config/env.ts`) |
| Caddy không xin được chứng chỉ        | DNS chưa trỏ về VPS (`nslookup <tên>`), hoặc cổng 80 bị chặn                                   |
| Xem log                               | `docker compose … logs -f --tail=100 backend` (mỗi service giữ tối đa 3 × 10MB log)            |
| Ổ đầy                                 | `df -h`, `docker system df`; `docker image prune -f`; xem `~/backups`                          |
