# ⏱️ Work Time Tracker PWA

**Work Time Tracker** là một ứng dụng PWA (Progressive Web App) đếm giờ làm việc tự động và tính toán thu nhập cục bộ. Được thiết kế tối giản, thân thiện với người dùng trung niên và người làm nghề tự do (Freelancer), ứng dụng hoạt động 100% Offline, bảo mật dữ liệu tuyệt đối trên thiết bị cá nhân và hoàn toàn miễn phí chi phí vận hành.

![Cấu trúc Dự án](https://img.shields.io/badge/Architecture-FSD_Inspired-blue)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?logo=tailwind-css&logoColor=white)
![Dexie.js](https://img.shields.io/badge/Database-IndexedDB_(Dexie)-F5A623)

## ✨ Tính năng nổi bật

- **Chạy Ngoại tuyến (Offline-First):** Nhờ sức mạnh của Service Worker và IndexedDB, ứng dụng vẫn hoạt động trơn tru ngay cả khi không có kết nối Internet.
- **Tính Lương Theo Giờ:** Chỉ cần thiết lập đơn giá/giờ, hệ thống sẽ tự động tính toán tổng số tiền dựa trên thời gian làm việc thực tế.
- **Cơ Chế "Đóng Băng Đơn Giá":** Việc thay đổi đơn giá mới chỉ áp dụng cho tương lai, không làm thay đổi lịch sử tính toán của các ca làm việc trong quá khứ.
- **Giao Diện Linh Hoạt & Trực Quan:** Hỗ trợ Chế độ Sáng (Light), Chế độ Tối (Dark), và **Chế độ Chữ To (Senior Mode)**. Tích hợp hệ thống thông báo Toast mượt mà cho mọi thao tác.
- **Xuất Báo Cáo Chuyên Nghiệp (PDF):** Tự động khởi tạo báo cáo tài chính/bảng lương dạng PDF (với Font tiếng Việt đầy đủ) cực kỳ chuyên nghiệp. Hỗ trợ xuất theo Ngày, Tuần, Tháng hoặc khoảng thời gian Tuỳ chỉnh.
- **Bảng Điều Khiển Phân Tích (Analytics Dashboard):**
  - Thanh tìm kiếm ca làm siêu tốc (Real-time filtering).
  - Biểu đồ **Tần suất làm việc** dạng Heatmap (như GitHub Contributions).
  - Biểu đồ **Phân bổ thời gian** làm việc các ngày trong tuần.
  - Biểu đồ **Cơ cấu thu nhập** theo đầu việc (Ghi chú).
- **Sao Lưu & Khôi Phục (Backup/Restore):** Dễ dàng xuất toàn bộ cơ sở dữ liệu ra file `.json` để lưu trữ, bảo toàn dữ liệu khi đổi thiết bị.
- **Bảo Mật Tối Đa:** Toàn bộ thông tin cá nhân và lịch sử làm việc được lưu trên trình duyệt của bạn (Local). Không có bất kỳ dữ liệu nào được gửi lên server bên ngoài.

## 🛠️ Công nghệ sử dụng

- **Khung giao diện (Framework):** React.js + TypeScript + Vite.
- **Thư viện UI/UX:** Tailwind CSS, Lucide React (bộ icon).
- **Cơ sở dữ liệu cục bộ (Local DB):** Dexie.js (trình bao bọc mạnh mẽ cho IndexedDB).
- **Phân tích & Biểu đồ:** Recharts, React Activity Calendar.
- **Báo cáo & Tiện ích:** jsPDF & jsPDF-AutoTable (Xuất PDF), Day.js (Xử lý thời gian), React Hot Toast (Thông báo).
- **PWA Tooling:** `vite-plugin-pwa` (Tạo Web App Manifest, Service Worker và xử lý bộ nhớ đệm).

## 🚀 Hướng dẫn Cài đặt & Chạy cục bộ

Dự án này yêu cầu Node.js cài đặt sẵn trên máy của bạn.

1. **Clone mã nguồn:**
   ```bash
   git clone https://github.com/vinh-2003/work-time-tracker.git
   cd work-time-tracker
   ```

2. **Cài đặt thư viện (Dependencies):**
   ```bash
   npm install
   ```

3. **Chạy Môi trường Phát triển (Development Server):**
   ```bash
   npm run dev
   ```
   Sau đó mở trình duyệt và truy cập: `http://localhost:5173`

4. **Đóng gói dự án (Production Build):**
   ```bash
   npm run build
   ```

## 🌍 Hướng dẫn Triển khai (Deploy)

Ứng dụng được tối ưu hóa tốt nhất để triển khai miễn phí trên **Vercel**, **Netlify** hoặc **Cloudflare Pages**.

**Triển khai trên Vercel chỉ với 1 click:**
1. Đăng nhập vào [Vercel](https://vercel.com/dashboard).
2. Chọn **Add New Project**.
3. Import Repository GitHub chứa mã nguồn này.
4. Bấm **Deploy**. Vercel sẽ tự động cấu hình ứng dụng Vite.

## 📱 Cài đặt lên Màn hình điện thoại (PWA)

Khi ứng dụng đã được Deploy lên môi trường thực tế (có HTTPS):
- **iOS (Safari):** Mở link ứng dụng -> Bấm biểu tượng "Chia sẻ" (Share) ở thanh công cụ dưới đáy màn hình -> Chọn **Thêm vào MH chính (Add to Home Screen)**.
- **Android (Chrome):** Khi vừa mở link ứng dụng, trình duyệt sẽ có một thanh thông báo bật lên hỏi "Thêm ứng dụng vào Màn hình chính", bạn chỉ cần ấn "Cài đặt".

## 📄 Giấy phép

Dự án mã nguồn mở được khởi tạo cho mục đích cá nhân và giáo dục. Bạn hoàn toàn có thể tự do chỉnh sửa và tùy biến theo nhu cầu của mình.
