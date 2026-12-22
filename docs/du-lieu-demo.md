# Dữ liệu demo trên server

Một lệnh đổ đủ dữ liệu mẫu lên server demo (#194, SRS 9.6): 16 tài khoản, 3 server có kênh, role, tin nhắn, task, bạn bè, DM, 69 báo cáo cho web quản trị, hộp thư Thông báo của An. Mọi ngày đều tính từ hôm chạy lệnh (#305), nên Streak, Thống kê và Overview trên web quản trị đều có số, và không có gì xảy ra trước ngày tạo tài khoản. Cách vào server: [`van-hanh.md`](van-hanh.md) mục 2.

## Chạy

Trước khi chạy lần đầu, tạo một bản backup (`van-hanh.md` mục 8). Dữ liệu demo không có lệnh gỡ, muốn bỏ thì khôi phục từ bản backup đó.

Dán **từng dòng một**, Enter, chờ xong mới dán dòng sau. Dán cả khối một lần thì dòng `dc exec` bị dòng `read` nuốt làm mật khẩu, nên lệnh seed không chạy và không in gì.

1. `ssh nezfocus-vps`: chờ thấy dấu nhắc `deploy@…:~$`.
2. Dán dòng dưới, Enter. Khi hiện `Mật khẩu demo:`, gõ mật khẩu rồi Enter. Ký tự gõ không hiện ra là bình thường; mật khẩu cũng không vào lịch sử lệnh.

   ```bash
   read -rsp "Mật khẩu demo: " DEMO_PASSWORD && export DEMO_PASSWORD && echo
   ```

3. Chạy seed. Mất vài giây, in ra các dòng kết quả bên dưới.

   ```bash
   dc exec -e DEMO_PASSWORD backend node dist/db/seed-demo.js
   ```

4. Xóa mật khẩu khỏi phiên: `unset DEMO_PASSWORD`.

Báo `seed-demo needs DEMO_PASSWORD` là bước 2 chưa chạy (hoặc đã thoát SSH). Báo `breaks the sign-up password rules` là mật khẩu chưa đúng luật đăng ký.

Mật khẩu demo do nhóm tự chọn, dùng chung cho mọi tài khoản demo. Nó phải theo luật mật khẩu lúc đăng ký và khác `NezFocus@2026` (mật khẩu dev, ai đọc repo cũng biết). Lưu nó ở chỗ nhóm cất mật khẩu, **không** ghi vào repo, issue hay PR.

Kết quả đúng in ra từng dòng `users: 16 created`, `servers: 3 created`, `study: … demo days added`, …, `mentions: 2 for an.nguyen in #viec-nhom`, `notifications: … for an.nguyen (3 unread)`. Chạy lại không sao:

- Mục nào có rồi thì bỏ qua, không ghi đè.
- Riêng lịch sử học: lần chạy sau thêm những ngày còn thiếu tới hôm qua. Ngày của An, Bình, Chi trong 7 ngày gần nhất mà đã có dưới 15 phút (vd một phiên thử ngắn) được bù cho đủ, thành thêm một phiên Học một mình đã kết thúc; ngày khác đã có thì giữ nguyên. Dòng kết quả ghi `study: … demo days added, … topped up to 15 min`.
- Không ai học thật thì streak đứt sau một ngày (21/12 chạy seed, sáng 22/12 An còn 0). **Chạy lại sáng hôm bảo vệ** (trước giờ demo) để An, Bình, Chi có streak và biểu đồ tuần có số; phần học hôm đó để làm trực tiếp.

Lệnh chạy được khi image backend đã có `dist/db/seed-demo.js`, tức là sau khi PR #194 vào `main` và server đã cập nhật (`van-hanh.md` mục 5.1).

## Tài khoản

App đăng nhập bằng email. Mọi tài khoản dùng đuôi `@example.com`: tên miền này không nhận thư (RFC 2606), nên ai bấm "Quên mật khẩu" cho tài khoản demo thì mã không tới tay người lạ. Vì vậy tài khoản demo **không lấy lại được mật khẩu qua app**: quên thì hỏi người giữ mật khẩu. Chạy lại lệnh cũng không đổi mật khẩu của tài khoản đã có.

| Email                    | Vai trong dữ liệu mẫu                                                                                                                                   |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `an.nguyen@example.com`  | Nhân vật chính. Chủ 3 server, Trưởng nhóm; 6 bạn, 4 DM, 2 lời mời kết bạn; chặn Phong. Streak dài nhất                                                  |
| `binh.tran@example.com`  | Trưởng nhóm ở "Ôn thi Giải tích 2", có streak. Dùng làm máy thứ hai khi demo phòng học / gọi                                                            |
| `chi.le@example.com`     | Điều phối phòng học (MANAGE_STUDY_ROOMS), có streak; DM chưa đọc với An                                                                                 |
| `tuan.hoang@example.com` | Role Quản trị ở "Ôn thi Giải tích 2"                                                                                                                    |
| `khanh.le@example.com`   | Chủ "Chợ tài liệu K22", bị báo cáo bán đề                                                                                                               |
| `giang.vo@example.com`   | Gửi lời mời kết bạn cho An                                                                                                                              |
| 10 tài khoản còn lại     | `dung.pham`, `ha.nguyen`, `lan.vu`, `mai.tran`, `minh.do`, `nam.ho`, `quan.ng`, `phuc.le`, `vu.dang`, `phong.vu` (vài người có bio vi phạm, bị báo cáo) |

Web quản trị:

| Email                        | Ghi chú                                                                                                |
| ---------------------------- | ------------------------------------------------------------------------------------------------------ |
| `hieupt1003@gmail.com`       | Admin Hiếu. Đã tạo bằng `admin-cli` thì giữ nguyên mật khẩu cũ; chưa có thì lệnh tạo với mật khẩu demo |
| `tramnguyen.ops@example.com` | Admin Trâm, người xử lý một phần báo cáo mẫu                                                           |

## Ngày tháng

Bộ mẫu thiết kế lấy "hôm nay" là 19/10/2026. Lệnh dời cả bộ sao cho ngày đó thành **hôm qua** của hôm chạy lệnh (giữ nguyên giờ), nên tin nhắn, DM, lời mời kết bạn, báo cáo và nhật ký quản trị đều là của mấy tuần gần đây:

- 16 tài khoản cùng tạo buổi sáng 28 ngày trước hôm chạy (An trước, cách nhau 10 phút), trước báo cáo cũ nhất (22/09 của bộ mẫu).
- Overview tính KPI (SRS 2.7) trên tài khoản tạo trong 30 ngày, nên **bảng KPI chỉ có số tới hết ngày hôm sau hôm chạy**. Sau đó cả 16 tài khoản ra khỏi cửa sổ và bảng KPI trống: muốn bảng KPI có số khi demo thì làm mới dữ liệu (mục dưới) 0–1 ngày trước buổi demo.
- Hộp thư của An: Chi và Dũng nhắc tới An trong `#viec-nhom` của Nhóm đồ án Mobile vài phút trước lúc chạy lệnh (chưa đọc), lời mời kết bạn của Giang (chưa đọc), cuộc gọi nhỡ của Bình, việc được giao, nhắc hạn trong 3 ngày gần nhất, báo cáo chờ xử lý. Mỗi mục mang đúng giờ của tin, việc hay báo cáo nó trỏ tới.
- Việc và hạn của việc tính theo hôm chạy như trước. Lời mời vào server của An hết hạn sau 7 ngày, của Bình sau 1 ngày.

Chạy lại lệnh trên dữ liệu đã có **không** dời lại những gì đã có: chỉ lịch sử học được thêm tới hôm qua. Muốn cả bộ mới lại thì làm mục dưới.

## Làm mới toàn bộ (xóa rồi seed lại)

Xóa sạch database của server demo rồi chạy lại lệnh, để ngày tháng tính lại từ hôm nay. Mọi tài khoản thật, tin nhắn và báo cáo làm thêm trên server đều mất; tệp đã tải lên còn trong S3 nhưng không còn tin nào trỏ tới. Chỉ làm khi cả nhóm đồng ý. Chạy trên server, trong `~/nezfocus/infra`.

1. Báo nhóm. Backup: `~/nezfocus/infra/backup/backup.sh`, rồi chép bản backup về máy mình (`van-hanh.md` mục 8).
2. Dừng backend: `dc stop backend`.
3. Xóa mọi bảng (cả bảng ghi migration):

   ```bash
   dc exec postgres sh -c 'psql -U "$POSTGRES_USER" "$POSTGRES_DB" -c "DROP SCHEMA public CASCADE; CREATE SCHEMA public; DROP SCHEMA IF EXISTS drizzle CASCADE;"'
   ```

4. `dc up -d`: service `migrate` tạo lại toàn bộ bảng, rồi backend lên lại. Chờ healthy (`van-hanh.md` mục 3).
5. Chạy seed theo mục **Chạy** ở trên. Admin `hieupt1003@gmail.com` được tạo lại với mật khẩu demo.
6. Trên điện thoại, đăng nhập lại (phiên cũ đã mất cùng database).

Chưa chạy thử trên server; bước 4–5 đã thử trên một database trống ở máy local (22/12/2026).

## Giới hạn

- Hôm nay để trống: phần học hôm nay là phần làm trực tiếp khi demo.
- Phòng học chỉ có số phút trong thống kê, không có lịch sử phiên phòng. Phần Solo có phiên Solo thật đã kết thúc.
