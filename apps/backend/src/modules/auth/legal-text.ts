// NFR-PRIV-01 (#193): the text of the Terms of Service and the Privacy Policy, version
// TERMS_VERSION. Retention follows SRS 8.6, minimal collection NFR-PRIV-02, 18+ DEC-18.
// Changing what a user agrees to means bumping TERMS_VERSION in packages/shared.

export type LegalPage = 'terms' | 'privacy';
export type LegalLang = 'vi' | 'en';

export const CONTACT_EMAIL = 'hieupt1003@gmail.com';

export const LEGAL_TITLE: Record<LegalPage, Record<LegalLang, string>> = {
  terms: { vi: 'Điều khoản sử dụng', en: 'Terms of Service' },
  privacy: { vi: 'Chính sách quyền riêng tư', en: 'Privacy Policy' },
};

const contact = `<a href="mailto:${CONTACT_EMAIL}">${CONTACT_EMAIL}</a>`;

export const LEGAL_BODY: Record<LegalPage, Record<LegalLang, string>> = {
  terms: {
    vi: `
<p>NezFocus là ứng dụng học nhóm cho sinh viên, được làm trong khuôn khổ đồ án môn học. Khi tạo tài khoản và dùng NezFocus, bạn đồng ý với các điều khoản dưới đây.</p>
<h2>1. Dịch vụ</h2>
<p>NezFocus chạy trên một máy chủ demo phục vụ học tập và chấm đồ án, không phải dịch vụ thương mại. Nhóm phát triển có thể thay đổi, tạm dừng hoặc ngừng dịch vụ và xóa dữ liệu demo bất cứ lúc nào, có thể không báo trước.</p>
<h2>2. Tài khoản</h2>
<ul>
<li>Bạn phải từ 18 tuổi trở lên.</li>
<li>Thông tin bạn khai (email, tên hiển thị, username) phải là của bạn; không mạo danh người khác.</li>
<li>Bạn tự giữ mật khẩu và chịu trách nhiệm về hoạt động trên tài khoản của mình. Thấy phiên lạ thì đăng xuất nó ở Cá nhân › Tài khoản và đổi mật khẩu.</li>
</ul>
<h2>3. Nội dung của bạn</h2>
<p>Tin nhắn, ảnh, server, kênh và việc cần làm bạn tạo vẫn là của bạn. Bạn cho NezFocus quyền lưu trữ, xử lý (vd tạo ảnh thu nhỏ) và hiển thị chúng cho những người bạn chia sẻ, chỉ để vận hành ứng dụng. Bạn chịu trách nhiệm về nội dung mình đăng.</p>
<h2>4. Điều không được làm</h2>
<ul>
<li>Quấy rối, đe dọa, phân biệt đối xử hay bắt nạt người khác.</li>
<li>Đăng nội dung trái pháp luật Việt Nam, khiêu dâm, bạo lực, hoặc vi phạm bản quyền.</li>
<li>Gửi spam, lừa đảo, mã độc, hoặc thu thập dữ liệu của người khác.</li>
<li>Tìm cách phá, quá tải hay truy cập trái phép hệ thống.</li>
</ul>
<h2>5. Server và kiểm duyệt</h2>
<p>Owner và người có quyền của mỗi server tự đặt luật, có thể xóa tin, tắt tiếng, mời ra hay cấm thành viên trong server đó. Bạn báo cáo được tin nhắn, người dùng hoặc server vi phạm ngay trong app. Quản trị viên NezFocus xem các báo cáo và có thể xóa nội dung, khóa tài khoản hoặc server vi phạm.</p>
<h2>6. Xóa tài khoản</h2>
<p>Bạn xóa được tài khoản bất cứ lúc nào ở Cá nhân › Tài khoản › Xóa tài khoản. Tài khoản bị xóa hẳn sau 14 ngày; đăng nhập lại trong thời gian đó để hủy. Chi tiết dữ liệu nào bị xóa, xem Chính sách quyền riêng tư.</p>
<h2>7. Không bảo đảm</h2>
<p>NezFocus được cung cấp "nguyên trạng", không bảo đảm luôn chạy, không lỗi hay không mất dữ liệu. Trong phạm vi pháp luật cho phép, nhóm phát triển không chịu trách nhiệm về thiệt hại phát sinh từ việc dùng ứng dụng.</p>
<h2>8. Thay đổi điều khoản</h2>
<p>Khi điều khoản thay đổi, phiên bản ở đầu trang đổi theo. Phiên bản bạn đã đồng ý được lưu cùng tài khoản.</p>
<h2>9. Liên hệ</h2>
<p>Câu hỏi về điều khoản: ${contact}.</p>
`,
    en: `
<p>NezFocus is a group study app for students, built as a university course project. By creating an account and using NezFocus you agree to these terms.</p>
<h2>1. The service</h2>
<p>NezFocus runs on a demo server for study and grading; it is not a commercial service. The team may change, pause or stop it and delete demo data at any time, possibly without notice.</p>
<h2>2. Your account</h2>
<ul>
<li>You must be 18 or older.</li>
<li>The email, display name and username you give must be yours; do not impersonate anyone.</li>
<li>Keep your password safe; you are responsible for activity on your account. If you see a session you do not know, log it out in Me › Account and change your password.</li>
</ul>
<h2>3. Your content</h2>
<p>Messages, images, servers, channels and tasks you create stay yours. You let NezFocus store, process (for example make thumbnails) and show them to the people you share them with, only to run the app. You are responsible for what you post.</p>
<h2>4. What you must not do</h2>
<ul>
<li>Harass, threaten, discriminate against or bully others.</li>
<li>Post content that is illegal under Vietnamese law, sexual, violent, or infringes copyright.</li>
<li>Send spam, scams or malware, or harvest other people's data.</li>
<li>Try to break, overload or gain unauthorised access to the system.</li>
</ul>
<h2>5. Servers and moderation</h2>
<p>Each server's Owner and the people they give permissions set its rules and may delete messages, time out, kick or ban members there. You can report a message, user or server in the app. NezFocus administrators review reports and may remove content or suspend accounts and servers that break these terms.</p>
<h2>6. Deleting your account</h2>
<p>You can delete your account at any time in Me › Account › Delete account. It is removed for good after 14 days; log in again within that time to cancel. What happens to your data is in the Privacy Policy.</p>
<h2>7. No warranty</h2>
<p>NezFocus is provided "as is", without any promise that it is always available, error-free or never loses data. As far as the law allows, the team is not liable for damage arising from using the app.</p>
<h2>8. Changes</h2>
<p>When these terms change, the version at the top of this page changes. The version you agreed to is stored with your account.</p>
<h2>9. Contact</h2>
<p>Questions about these terms: ${contact}.</p>
`,
  },
  privacy: {
    vi: `
<p>Trang này nói NezFocus thu thập dữ liệu gì, dùng để làm gì, lưu bao lâu và bạn có quyền gì với dữ liệu đó. NezFocus là đồ án môn học, chạy trên một máy chủ demo do nhóm phát triển quản lý.</p>
<h2>1. Dữ liệu chúng tôi thu thập</h2>
<ul>
<li><strong>Tài khoản:</strong> email, mật khẩu (chỉ lưu dạng băm), tên hiển thị, username, ảnh đại diện, múi giờ, ngôn ngữ, thời điểm bạn xác nhận đủ 18 tuổi và đồng ý điều khoản (kèm phiên bản).</li>
<li><strong>Nội dung bạn tạo:</strong> tin nhắn, ảnh gửi kèm (đã bỏ metadata như vị trí chụp), server, kênh, việc cần làm, báo cáo vi phạm.</li>
<li><strong>Dữ liệu học tập:</strong> các phiên học một mình và phiên học nhóm, thời gian tập trung theo ngày, chuỗi ngày học.</li>
<li><strong>Thiết bị và phiên đăng nhập:</strong> tên thiết bị, phiên bản Android, địa chỉ IP rút gọn, mã nhận thông báo (FCM token).</li>
<li><strong>Nhật ký máy chủ:</strong> địa chỉ IP đầy đủ và thời điểm truy cập, để chống lạm dụng và sửa lỗi.</li>
</ul>
<p>NezFocus <strong>không</strong> thu thập danh bạ hay vị trí, không hiện quảng cáo, không gửi dữ liệu phân tích (analytics) và không bán dữ liệu của bạn.</p>
<h2>2. Quyền trên điện thoại</h2>
<ul>
<li><strong>Micro:</strong> nói chuyện trong phòng học và cuộc gọi. Âm thanh truyền trực tiếp, không được ghi lại.</li>
<li><strong>Camera:</strong> chụp ảnh để gửi hoặc làm ảnh đại diện, bật video trong phòng học. Video không được ghi lại.</li>
<li><strong>Ảnh:</strong> chỉ những ảnh bạn chọn để gửi.</li>
<li><strong>Thông báo và báo thức chính xác:</strong> báo tin nhắn mới, cuộc gọi và chuyển pha đồng hồ học.</li>
</ul>
<p>Bạn từ chối quyền nào thì chỉ tính năng cần quyền đó không dùng được.</p>
<h2>3. Chúng tôi dùng dữ liệu để làm gì</h2>
<p>Chỉ để vận hành NezFocus: đăng nhập, gửi tin nhắn và ảnh, phòng học và cuộc gọi, thống kê học tập của bạn, thông báo, xử lý báo cáo vi phạm, bảo vệ tài khoản và sửa lỗi.</p>
<h2>4. Ai thấy dữ liệu của bạn</h2>
<ul>
<li>Tin nhắn và ảnh: những người trong kênh hoặc cuộc trò chuyện bạn gửi.</li>
<li>Thống kê học tập chi tiết: mặc định chỉ bạn. Bảng xếp hạng của server dùng tổng thời gian tập trung của bạn trong server đó.</li>
<li>Hoạt động học (đang ở phòng nào, đang học một mình): bạn bè và người cùng server; tắt được ở Cá nhân › Quyền riêng tư.</li>
<li>Quản trị viên NezFocus: nội dung bị báo cáo, thông tin tài khoản và server khi xử lý báo cáo.</li>
</ul>
<h2>5. Bên thứ ba xử lý dữ liệu</h2>
<ul>
<li><strong>Google Firebase Cloud Messaging:</strong> chuyển thông báo đẩy tới điện thoại (mã nhận thông báo và nội dung thông báo).</li>
<li><strong>Brevo:</strong> gửi email chứa mã xác thực tới địa chỉ email của bạn.</li>
<li><strong>Trang web trong link:</strong> khi tin nhắn có link, máy chủ NezFocus tải tiêu đề và ảnh xem trước của trang đó; trang đó thấy yêu cầu đến từ máy chủ, không thấy bạn.</li>
</ul>
<h2>6. Lưu trữ bao lâu</h2>
<ul>
<li><strong>Tin nhắn và ảnh:</strong> tới khi bạn hoặc người kiểm duyệt xóa; nội dung đã xóa bị xóa hẳn sau 30 ngày.</li>
<li><strong>Dữ liệu học tập:</strong> tới khi bạn xóa tài khoản.</li>
<li><strong>Nhật ký máy chủ có IP đầy đủ:</strong> 30 ngày.</li>
<li><strong>Báo cáo vi phạm và bằng chứng:</strong> 1 năm sau khi được xử lý.</li>
<li><strong>Ảnh tải lên nhưng không gửi:</strong> 24 giờ.</li>
</ul>
<h2>7. Quyền của bạn</h2>
<ul>
<li>Xem và sửa hồ sơ ở Cá nhân.</li>
<li>Xóa tài khoản ở Cá nhân › Tài khoản › Xóa tài khoản. Sau 14 ngày (đăng nhập lại trong thời gian này để hủy), thông tin cá nhân và dữ liệu học tập bị xóa; tin nhắn trong server có thể còn nhưng hiện là "Tài khoản đã bị xóa".</li>
<li>Hỏi về dữ liệu của mình hoặc yêu cầu khác: ${contact}.</li>
</ul>
<h2>8. Bảo mật</h2>
<p>Mọi kết nối dùng HTTPS / TLS, mật khẩu chỉ lưu dạng băm, ảnh trong tin nhắn chỉ xem được qua link có hạn. Nếu xảy ra sự cố lộ dữ liệu, nhóm sẽ đánh giá, báo cho người bị ảnh hưởng và khắc phục.</p>
<h2>9. Độ tuổi</h2>
<p>NezFocus chỉ dành cho người từ 18 tuổi trở lên.</p>
<h2>10. Thay đổi chính sách</h2>
<p>Khi chính sách thay đổi, phiên bản ở đầu trang đổi theo. Phiên bản bạn đã đồng ý được lưu cùng tài khoản.</p>
`,
    en: `
<p>This page explains what data NezFocus collects, why, how long it is kept and what rights you have. NezFocus is a university course project running on a demo server managed by its team.</p>
<h2>1. Data we collect</h2>
<ul>
<li><strong>Account:</strong> email, password (stored only as a hash), display name, username, profile picture, time zone, language, and when you confirmed you are 18+ and agreed to the terms (with their version).</li>
<li><strong>Content you create:</strong> messages, attached images (metadata such as location removed), servers, channels, tasks, reports.</li>
<li><strong>Study data:</strong> your solo and group study sessions, daily focus time, study streak.</li>
<li><strong>Devices and sessions:</strong> device name, Android version, a shortened IP address, the push notification token (FCM).</li>
<li><strong>Server logs:</strong> full IP address and time of each request, to fight abuse and fix bugs.</li>
</ul>
<p>NezFocus does <strong>not</strong> collect your contacts or location, shows no ads, sends no analytics and never sells your data.</p>
<h2>2. Phone permissions</h2>
<ul>
<li><strong>Microphone:</strong> talking in study rooms and calls. Audio is streamed live, never recorded.</li>
<li><strong>Camera:</strong> taking photos to send or as your profile picture, video in study rooms. Video is never recorded.</li>
<li><strong>Photos:</strong> only the photos you pick to send.</li>
<li><strong>Notifications and exact alarms:</strong> new messages, calls and study timer phase changes.</li>
</ul>
<p>If you refuse a permission, only the feature that needs it stops working.</p>
<h2>3. How we use data</h2>
<p>Only to run NezFocus: signing in, messages and images, study rooms and calls, your study statistics, notifications, handling reports, protecting accounts and fixing bugs.</p>
<h2>4. Who sees your data</h2>
<ul>
<li>Messages and images: the people in the channel or conversation you send them to.</li>
<li>Detailed study statistics: only you by default. A server's leaderboard uses your total focus time in that server.</li>
<li>Study activity (which room you are in, studying alone): friends and people in your servers; turn it off in Me › Privacy.</li>
<li>NezFocus administrators: reported content, and account and server details while handling a report.</li>
</ul>
<h2>5. Third parties</h2>
<ul>
<li><strong>Google Firebase Cloud Messaging:</strong> delivers push notifications (the notification token and the notification text).</li>
<li><strong>Brevo:</strong> sends the emails with your verification codes.</li>
<li><strong>Linked websites:</strong> when a message contains a link, the NezFocus server fetches that page's title and preview image; the site sees our server, not you.</li>
</ul>
<h2>6. How long we keep data</h2>
<ul>
<li><strong>Messages and images:</strong> until you or a moderator delete them; deleted content is purged after 30 days.</li>
<li><strong>Study data:</strong> until you delete your account.</li>
<li><strong>Server logs with full IP addresses:</strong> 30 days.</li>
<li><strong>Reports and evidence:</strong> 1 year after they are resolved.</li>
<li><strong>Images uploaded but never sent:</strong> 24 hours.</li>
</ul>
<h2>7. Your rights</h2>
<ul>
<li>See and edit your profile in Me.</li>
<li>Delete your account in Me › Account › Delete account. After 14 days (log in again within that time to cancel) your personal details and study data are deleted; messages in servers may remain, shown as "Deleted account".</li>
<li>Questions about your data or other requests: ${contact}.</li>
</ul>
<h2>8. Security</h2>
<p>All connections use HTTPS / TLS, passwords are stored only as hashes, and images in messages are reachable only through expiring links. If a data breach happens, the team will assess it, tell the people affected and fix it.</p>
<h2>9. Age</h2>
<p>NezFocus is only for people aged 18 or older.</p>
<h2>10. Changes</h2>
<p>When this policy changes, the version at the top of this page changes. The version you agreed to is stored with your account.</p>
`,
  },
};

// Plain-words opener of each page. It only restates LEGAL_BODY, so it needs no new version.
export const LEGAL_SUMMARY: Record<LegalPage, Record<LegalLang, string[]>> = {
  terms: {
    vi: [
      'NezFocus là đồ án môn học, miễn phí, chạy trên máy chủ demo và có thể dừng bất cứ lúc nào.',
      'Bạn phải từ 18 tuổi trở lên.',
      'Nội dung bạn tạo là của bạn, và bạn chịu trách nhiệm về nội dung mình đăng.',
      'Bạn xóa được tài khoản bất cứ lúc nào ngay trong app.',
    ],
    en: [
      'NezFocus is a free course project on a demo server and may stop at any time.',
      'You must be 18 or older.',
      'What you create stays yours, and you are responsible for what you post.',
      'You can delete your account in the app at any time.',
    ],
  },
  privacy: {
    vi: [
      'Chúng tôi chỉ thu thập dữ liệu cần để app chạy. Không quảng cáo, không bán dữ liệu.',
      'Âm thanh và video trong phòng học, cuộc gọi không được ghi lại.',
      'Google và Brevo xử lý một phần dữ liệu để gửi thông báo và email xác thực.',
      'Bạn xem, sửa hồ sơ và xóa tài khoản được ngay trong app.',
    ],
    en: [
      'We collect only what the app needs to run. No ads, and we never sell your data.',
      'Audio and video in study rooms and calls are never recorded.',
      'Google and Brevo process some data to deliver notifications and verification emails.',
      'You can see and edit your profile and delete your account in the app.',
    ],
  },
};
