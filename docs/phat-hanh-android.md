# Phát hành Android: quyền và khai báo Data safety

Phần Android của checklist SRS 9.6, ticket P4-B2.3 (#193). Có ba phần:

- danh sách quyền và foreground service mà app xin (NFR-MOB-11);
- bản nháp khai báo Data safety và độ tuổi (DEC-18), dùng khi submit lên Play Console;
- kích thước bản phát hành (NFR-MOB-02, #214).

Nội dung phải khớp Chính sách quyền riêng tư (`apps/backend/src/modules/auth/legal-text.ts`, trang `/privacy`). Sửa bên này thì sửa cả bên kia.

## 1. Quyền

Đọc từ bản preview đã cài (versionCode 3, 22/12/2026) bằng `adb shell dumpsys package app.nezfocus`, mục `requested permissions`. Cột Nguồn cho biết quyền do đâu mà có: `app.config.ts`, plugin, manifest của thư viện, hay template của Expo.

### Quyền hỏi người dùng (runtime)

| Quyền                  | Dùng cho                                                                 | Nguồn                   | Chữ giải thích trong app (vi / en)                                                 |
| ---------------------- | ------------------------------------------------------------------------ | ----------------------- | ---------------------------------------------------------------------------------- |
| `RECORD_AUDIO`         | Nói trong phòng học, cuộc gọi (REQ-VC-01)                                | `@livekit/react-native` | Có: sheet Mic trong phòng, Mic trong cuộc gọi                                      |
| `CAMERA`               | Video trong phòng học; chụp ảnh gửi hoặc làm avatar (S-HOME-05, S-ME-01) | `@livekit/react-native` | Có: sheet Camera trong phòng, `PhotoSourceSheet`                                   |
| `POST_NOTIFICATIONS`   | Tin nhắn, cuộc gọi, chuyển pha (REQ-NOTIF-02)                            | `expo-notifications`    | Có: xin theo ngữ cảnh (lúc bắt đầu học, cài đặt thông báo), không hỏi ở onboarding |
| `SCHEDULE_EXACT_ALARM` | Báo chuyển pha đúng giờ khi khóa máy (SRS 7.3.6)                         | `app.config.ts`         | Có: "Báo chuyển pha có thể trễ vài phút" và "Cho phép báo đúng giờ"                |

Chọn ảnh có sẵn dùng Photo Picker của Android nên không cần quyền đọc ảnh. `READ_EXTERNAL_STORAGE` / `WRITE_EXTERNAL_STORAGE` của `expo-image-picker` và `expo-file-system` có `maxSdkVersion="32"`, nên máy Android 13 trở lên không thấy chúng.

### Quyền thường (cấp khi cài, không hỏi)

| Quyền                                                                                | Dùng cho                                                                                                                                  | Nguồn                                            |
| ------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| `INTERNET`, `ACCESS_NETWORK_STATE`                                                   | Gọi API, Gateway, LiveKit                                                                                                                 | template, LiveKit                                |
| `ACCESS_WIFI_STATE`                                                                  | Biết mạng có / mất để nối lại Gateway (`gatewayLifecycle.ts`)                                                                             | `expo-network`                                   |
| `MODIFY_AUDIO_SETTINGS`, `BLUETOOTH`, `BLUETOOTH_ADMIN`                              | Chọn loa ngoài / tai nghe trong phòng (2 quyền Bluetooth chỉ có hiệu lực ở Android cũ)                                                    | `@livekit/react-native`                          |
| `WAKE_LOCK`                                                                          | Giữ CPU khi nhận push và lúc đang ở phòng                                                                                                 | Firebase, `modules/voice-service`                |
| `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_MICROPHONE`, `_CAMERA`, `_MEDIA_PLAYBACK`  | Service giữ phòng học chạy khi khóa máy (dưới đây)                                                                                        | `modules/voice-service`                          |
| `VIBRATE`, `RECEIVE_BOOT_COMPLETED`                                                  | Rung khi có thông báo; giữ lịch báo chuyển pha sau khi khởi động lại máy                                                                  | template, `expo-notifications`                   |
| `com.google.android.c2dm.permission.RECEIVE`                                         | Nhận push FCM                                                                                                                             | Firebase Messaging                               |
| `READ_APP_BADGE` và các quyền badge của launcher (Samsung, Huawei, Oppo, HTC, Sony…) | Số tin chưa đọc trên icon app (`setBadgeCountAsync` ở `unreadLifecycle.ts`)                                                               | ShortcutBadger, kéo vào qua `expo-notifications` |
| `BIND_GET_INSTALL_REFERRER_SERVICE`                                                  | Không dùng; thư viện Install Referrer đi kèm `expo-application`, mà `expo-notifications` cần thư viện này. Quyền thường, không lộ dữ liệu | `expo-application`                               |
| `app.nezfocus.DYNAMIC_RECEIVER_NOT_EXPORTED_PERMISSION`                              | Android tự sinh cho receiver nội bộ (AndroidX)                                                                                            | AndroidX                                         |

### Đã chặn (`blockedPermissions` trong `app.config.ts`)

Ba quyền này app không dùng. Chúng bị chặn ở mọi profile EAS trừ `development`, vì dev client cần cửa sổ nổi. Có hiệu lực từ bản build sau versionCode 3.

| Quyền                              | Vì sao có                                                                           |
| ---------------------------------- | ----------------------------------------------------------------------------------- |
| `SYSTEM_ALERT_WINDOW`              | Template Expo mặc định thêm vào                                                     |
| `USE_BIOMETRIC`, `USE_FINGERPRINT` | `androidx.biometric` của `expo-secure-store`; app không bật `requireAuthentication` |

### Foreground service

Chỉ có một service: `expo.modules.voiceservice.VoiceForegroundService` (`apps/mobile/modules/voice-service`), loại `microphone|camera|mediaPlayback`. Nó chạy khi đang ở phòng học / cuộc gọi, kèm thông báo "đang ở phòng" trên kênh `room-running` (REQ-VC-01 AC4, SRS 7.3.5), để âm thanh và đồng hồ chạy tiếp khi khóa máy. Ra khỏi phòng thì service dừng. Service giữ một wake lock (`NezFocus:room`) suốt lúc chạy: tắt mic và ở một mình thì không có âm thanh nào giữ CPU thức, máy ngủ là LiveKit ngắt sau 30–50 giây (#301). Kiểm trên máy: `adb shell dumpsys power | grep NezFocus`.

Thông báo chuyển pha khi khóa máy **không** dùng foreground service: chúng được hẹn trước bằng exact alarm.

## 2. Nháp khai báo Data safety (Play Console)

Chưa submit lên store (CR-32: demo chỉ cài APK). Đây là bản nháp, khớp với Chính sách quyền riêng tư mục 1–6.

| Câu hỏi                                    | Trả lời                                                                                                    |
| ------------------------------------------ | ---------------------------------------------------------------------------------------------------------- |
| App có thu thập hoặc chia sẻ dữ liệu không | Có thu thập. **Không chia sẻ**: FCM và Brevo chỉ là bên xử lý thay mặt NezFocus, không tính là "chia sẻ".  |
| Mã hóa khi truyền                          | Có (HTTPS / TLS, WSS, DTLS-SRTP cho LiveKit)                                                               |
| Người dùng yêu cầu xóa dữ liệu được không  | Có: trong app (Cá nhân › Tài khoản › Xóa tài khoản, xóa hẳn sau 14 ngày) và qua email liên hệ ở `/privacy` |

| Loại dữ liệu (theo Play)                              | Thu thập gì                                                                        | Bắt buộc? | Mục đích                                |
| ----------------------------------------------------- | ---------------------------------------------------------------------------------- | --------- | --------------------------------------- |
| Thông tin cá nhân › Email                             | Email đăng nhập                                                                    | Bắt buộc  | Chức năng app, quản lý tài khoản        |
| Thông tin cá nhân › Tên                               | Tên hiển thị, username                                                             | Bắt buộc  | Chức năng app, quản lý tài khoản        |
| Thông tin cá nhân › ID người dùng                     | ID tài khoản                                                                       | Bắt buộc  | Chức năng app                           |
| Ảnh và video › Ảnh                                    | Ảnh gửi trong tin nhắn, avatar, icon server (đã bỏ EXIF / vị trí)                  | Tùy chọn  | Chức năng app                           |
| Âm thanh › Giọng nói                                  | Giọng nói trong phòng / cuộc gọi, truyền trực tiếp, **không lưu** (xử lý tạm thời) | Tùy chọn  | Chức năng app                           |
| Tin nhắn › Tin nhắn khác trong app                    | Tin nhắn kênh và tin nhắn riêng                                                    | Tùy chọn  | Chức năng app                           |
| Hoạt động trong app › Nội dung khác do người dùng tạo | Server, kênh, việc cần làm, báo cáo vi phạm                                        | Tùy chọn  | Chức năng app, an toàn                  |
| Hoạt động trong app › Hành động khác                  | Phiên học, phút tập trung theo ngày, chuỗi ngày                                    | Tùy chọn  | Chức năng app (thống kê của người dùng) |
| ID thiết bị hoặc ID khác                              | FCM token, ID thiết bị do app tạo cho phiên đăng nhập                              | Bắt buộc  | Chức năng app (push), bảo mật tài khoản |

Không thu thập: vị trí, danh bạ, lịch, sức khỏe, tài chính, lịch sử duyệt web, analytics, dữ liệu quảng cáo, nhật ký crash gửi ra bên thứ ba. Video camera trong phòng chỉ truyền trực tiếp, không lưu.

**Độ tuổi (DEC-18):** đối tượng mục tiêu 18+. Người dùng xác nhận đủ 18 tuổi khi tạo tài khoản (REQ-AUTH-01); app không nhắm tới trẻ em. Phân loại nội dung: app có chat giữa người dùng và nội dung do người dùng tạo; có báo cáo và kiểm duyệt (REQ-SAFE-01).

## 3. Kích thước bản phát hành (NFR-MOB-02)

Yêu cầu: tải về từ store nhỏ hơn 60MB trên một máy arm64 (AAB tách theo ABI). **Đạt.**

Đo ngày 22/12/2026 trên bản build EAS profile `production`, versionCode 4, commit `883e5a2`. Lệnh đo là `bundletool` 1.18.1: `build-apks`, rồi `get-size total`.

| Đo                                                      | Kích thước                              |
| ------------------------------------------------------- | --------------------------------------- |
| Tệp AAB (gồm cả 4 ABI)                                  | 123,4 MB                                |
| Tải về, máy arm64-v8a (Android 15, 480 dpi, tiếng Việt) | **27,7 MB**                             |
| Tải về theo ABI: arm64-v8a / armeabi-v7a / x86 / x86_64 | 27,7 / 24,8 / 28,6 / 29,6 MB (lớn nhất) |

Mức 27,7 MB cũng nằm dưới mục tiêu production là 40MB. Cách đo lại:

```sh
java -jar bundletool.jar build-apks --bundle=app.aab --output=app.apks --device-spec=device.json
java -jar bundletool.jar get-size total --apks=app.apks --device-spec=device.json
```

Trong đó `device.json` có nội dung `{"supportedAbis":["arm64-v8a"],"supportedLocales":["vi-VN"],"screenDensity":480,"sdkVersion":35}`.
