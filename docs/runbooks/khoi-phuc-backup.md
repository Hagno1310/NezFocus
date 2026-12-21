# Khôi phục từ backup

Runbook của SRS 9.6 ("diễn tập khôi phục backup"), NFR-BACKUP-03 và P4-B2.2 (#192). Backup do `infra/backup/backup.sh` tạo, mỗi ngày lúc 3:30. Cách chạy backup và chép về máy: `docs/van-hanh.md` mục 8.

Mỗi lần backup có 2 tệp trong `~/backups/` trên server:

| Tệp                   | Là gì                                                                           |
| --------------------- | ------------------------------------------------------------------------------- |
| `db-<ngày>.dump`      | `pg_dump -Fc` của Postgres, có cả bảng `drizzle.__drizzle_migrations`           |
| `files-<ngày>.tar.gz` | Toàn bộ volume `nezfocus_s3data` (SeaweedFS): avatar, icon server, tệp đính kèm |

Redis không được backup. Mất nó chỉ mất dữ liệu tạm: ai đang online, ghế trong phòng voice, giới hạn tần suất, job mail / push chưa gửi. Người dùng đăng nhập lại là đủ.

## A. Diễn tập trên laptop

Dữ liệu trên server không bị đụng tới. Cần Docker Desktop và repo đã `pnpm install`. Chạy trong Git Bash, đứng ở một thư mục tạm (vd `$TEMP/restore`).

1. Chép bản mới nhất về:

   ```sh
   ssh nezfocus-vps 'ls -lt ~/backups | head -3'
   scp nezfocus-vps:backups/db-<ngày>.dump nezfocus-vps:backups/files-<ngày>.tar.gz .
   ```

2. Postgres trống, khôi phục database:

   ```sh
   docker run -d --name drill-pg -e POSTGRES_USER=nezfocus -e POSTGRES_PASSWORD=drill \
     -e POSTGRES_DB=nezfocus -p 55432:5432 postgres:16-alpine
   MSYS_NO_PATHCONV=1 docker cp db-<ngày>.dump drill-pg:/tmp/db.dump
   MSYS_NO_PATHCONV=1 docker exec drill-pg pg_restore -U nezfocus -d nezfocus --no-owner --no-privileges /tmp/db.dump
   MSYS_NO_PATHCONV=1 docker exec drill-pg psql -U nezfocus -d nezfocus -c \
     "select (select count(*) from users) users, (select count(*) from messages) messages, (select count(*) from attachments) attachments"
   ```

3. SeaweedFS trống, khôi phục tệp. Khóa S3 ở đây là khóa tạm của buổi diễn tập, không phải khóa của server:

   ```sh
   docker volume create drill_s3
   MSYS_NO_PATHCONV=1 docker run --rm -v drill_s3:/data -v "$(cygpath -w "$PWD")":/backup:ro alpine \
     tar xzf /backup/files-<ngày>.tar.gz -C /data
   echo '{"identities":[{"name":"drill","credentials":[{"accessKey":"drillkey","secretKey":"drill-secret-0123456789"}],"actions":["Admin","Read","Write","List"]}]}' > s3.json
   MSYS_NO_PATHCONV=1 docker run -d --name drill-s3 -p 58333:8333 -v drill_s3:/data \
     -v "$(cygpath -w "$PWD")\\s3.json":/etc/seaweedfs/s3.json:ro \
     chrislusf/seaweedfs:latest server -s3 -s3.config=/etc/seaweedfs/s3.json -dir=/data
   echo 'fs.tree /buckets/nezfocus' | MSYS_NO_PATHCONV=1 docker exec -i drill-s3 weed shell
   ```

   Mỗi `storage_key` trong bảng `attachments` phải có trong cây. Tải thử một tệp và so số byte với cột `size_bytes`:

   ```sh
   curl -s -o x.jpg -w "%{http_code} %{size_download}\n" --aws-sigv4 "aws:amz:us-east-1:s3" \
     --user "drillkey:drill-secret-0123456789" "http://127.0.0.1:58333/nezfocus/<storage_key>"
   ```

4. Backend trên dữ liệu đã khôi phục: `pnpm --filter backend build`, rồi chạy từ `apps/backend` với biến môi trường đè lên `.env`:

   ```sh
   PORT=3100 DATABASE_URL=postgres://nezfocus:drill@localhost:55432/nezfocus \
     S3_ENDPOINT=http://localhost:58333 S3_PUBLIC_ENDPOINT=http://localhost:58333 \
     S3_ACCESS_KEY=drillkey S3_SECRET_KEY=drill-secret-0123456789 S3_BUCKET=nezfocus node dist/main
   ```

   Cần Redis của `pnpm dev:infra`. Đăng nhập bằng tài khoản demo (`docs/du-lieu-demo.md`) qua `POST http://127.0.0.1:3100/api/v1/auth/login`, rồi đọc `GET /users/@me`, `GET /users/@me/study-stats?view=week`, `GET /channels/<id>/messages`.

5. Dọn dẹp. Bản backup có email và dữ liệu người dùng, không để lại trên laptop:

   ```sh
   docker rm -f drill-pg drill-s3 && docker volume rm drill_s3 && rm -f db-*.dump files-*.tar.gz
   ```

## B. Khôi phục thật trên server

Làm khi database hoặc tệp trên server bị mất hay hỏng. Thao tác này **ghi đè toàn bộ dữ liệu hiện tại**, chỉ làm khi cả nhóm đồng ý (`docs/van-hanh.md` mục 7.3, 8). Chưa diễn tập trên server thật: các lệnh dưới đây giống mục A, chỉ đổi đích sang compose production.

Chạy trên server, trong `~/nezfocus/infra`. `dc` là alias của `docker compose -f docker-compose.prod.yml --env-file .env.prod`.

1. Còn gì thì giữ lại trước: `~/nezfocus/infra/backup/backup.sh`.
2. Dừng backend để không ai ghi vào trong lúc khôi phục: `dc stop backend`.
3. Database:

   ```sh
   dc exec -T postgres sh -c 'pg_restore -U "$POSTGRES_USER" -d "$POSTGRES_DB" --clean --if-exists --no-owner' \
     < ~/backups/db-<ngày>.dump
   ```

4. Tệp:

   ```sh
   dc stop s3
   docker run --rm -v nezfocus_s3data:/data -v ~/backups:/backup:ro alpine \
     sh -c 'rm -rf /data/* && tar xzf /backup/files-<ngày>.tar.gz -C /data'
   dc start s3
   ```

5. `dc up -d`: service `migrate` chạy thêm migration mới hơn bản backup (nếu có), rồi backend lên lại.
6. Kiểm tra theo `docs/van-hanh.md` mục 3 (health), đăng nhập app bằng tài khoản demo, mở một kênh có ảnh.

## Nhật ký diễn tập

| Ngày       | Người                | Bản backup                                                   | Kết quả                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| ---------- | -------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 22/12/2026 | Agent, trên máy Hiếu | `db-20261222-010549.dump` (134 KB), `files-…tar.gz` (1.7 MB) | Đạt, mục A trên laptop Windows, khoảng 1 phút 30 giây từ lúc chép về tới lúc đăng nhập được: chép 3 giây; `pg_restore` 4 giây, không lỗi; 17 user, 4 server, 101 tin nhắn, 3 tệp, 35 migration; SeaweedFS đủ 3 `storage_key` của `attachments`; ảnh đính kèm tải về đúng 1.607.708 byte, là JPEG 3072×4096; backend đăng nhập An được (200), đọc được hồ sơ, thống kê tuần và tin nhắn. Thống kê ra chuỗi ngày bằng 0, đúng với lúc backup (01:05, trước khi chạy lại seed bù ngày 21/12). |
