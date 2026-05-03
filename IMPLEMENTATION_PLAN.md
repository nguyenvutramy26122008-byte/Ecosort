# Implementation Plan — Giao diện & Tính năng v3.2.2

Dựa trên yêu cầu của bạn, các phase cũ đã hoàn thành và được loại bỏ. Dưới đây là kế hoạch chi tiết cho các công việc chuẩn hóa giao diện và cập nhật tính năng cho phiên bản 3.2.2.

## 1. Đồng bộ giao diện (UI Sync)
**Mục tiêu**: Áp dụng phong cách thiết kế của các tab `Tin tức`, `Kiến thức`, `Scan` (sử dụng `TopBar`, nền `bg-[#F4F7F4]`, thẻ card `bg-white rounded-xl`, font chữ tiêu chuẩn) cho các tab còn lại đang bị lệch tông.
- **Các file cần cập nhật**: 
  - `app/profile/page.tsx`
  - `app/rewards/page.tsx`
  - `app/meo-xanh/page.tsx`
- **Chi tiết thực thi**:
  - Xóa bỏ các class cấu trúc cũ (nền trắng bao quanh, `max-w-3xl`, `rounded-[28px]`, `font-black`).
  - Thêm component `<TopBar title="..." />` làm tiêu đề chuẩn.
  - Bao bọc toàn bộ nội dung trong `div` có class `min-h-[100dvh] bg-[#F4F7F4] pb-24` giống với Tin tức.
  - Thay đổi các card hiển thị thông tin thành `bg-white rounded-xl shadow-sm p-4`.

## 2. Tiếng Việt có dấu và Sắp xếp Menu (BottomNav)
- **Mục tiêu**: Hiển thị tiếng Việt chuẩn trên toàn app, đặc biệt là thanh điều hướng, và sắp xếp lại thứ tự.
- **File cần cập nhật**: `components/layout/BottomNav.tsx`, và một số file UI nếu còn sót.
- **Chi tiết thực thi**:
  - Đổi các label không dấu thành có dấu: `'Meo xanh' -> 'Mẹo xanh'`, `'Kien thuc' -> 'Kiến thức'`, `'Ban do' -> 'Bản đồ'`, `'Tin tuc' -> 'Tin tức'`, `'Thuong' -> 'Thưởng'`, `'Ho so' -> 'Hồ sơ'`.
  - Sắp xếp lại thứ tự hiển thị của mảng `navItems` thành: **Scan -> Kiến thức -> Bản đồ -> Tin tức -> Mẹo xanh -> Thưởng -> Hồ sơ**.

## 3. Cập nhật Version 3.2.2 và Màn hình Onboarding
- **Mục tiêu**: Nâng cấp phiên bản và tận dụng tính năng Onboarding sẵn có.
- **Các file cần cập nhật**: 
  - `app/profile/page.tsx` (cập nhật `APP_VERSION = '3.2.2'`).
  - `components/onboarding/OnboardingScreen.tsx` (hoặc tạo `WhatsNewModal.tsx`).
- **Chi tiết thực thi**:
  - Bổ sung một Slide giới thiệu tính năng mới của bản 3.2.2 hoặc Popup quảng cáo cho người dùng mới vào logic Onboarding hiện có. Điều khiển bằng `localStorage` để chỉ xuất hiện đúng 1 lần tránh làm phiền.

## 4. Tinh chỉnh Nội dung Kiến thức
- **Mục tiêu**: Rác cồng kềnh là một ghi chú khi phân loại rác, không phải bài viết kiến thức độc lập.
- **File cần cập nhật**: `constants/knowledgeData.ts`
- **Chi tiết thực thi**: Tìm và xóa object có id `'rac-cong-kenh'` khỏi mảng kiến thức để phần này chỉ hiển thị 4 nhóm cơ bản theo đúng yêu cầu. (Nội dung ghi chú rác cồng kềnh đã nằm sẵn ở trang `waste-types`).

## 5. Việt hóa các từ Tiếng Anh còn sót
- **Mục tiêu**: Đảm bảo 100% tiếng Việt trên UI.
- **File cần cập nhật**: `app/knowledge/page.tsx` (và các file liên quan).
- **Chi tiết thực thi**: 
  - Tìm text `'Knowledge'` đổi thành `'Kiến thức'`.
  - Tìm text `'Waste classification guide'` đổi thành `'Hướng dẫn phân loại rác'`.
  - Xử lý bất kỳ text tiếng Anh nào khác còn hiển thị ở view này.

---

**Yêu cầu xác nhận**: Bạn có đồng ý với kế hoạch chi tiết mới này không? Việc đồng bộ UI sẽ giúp toàn bộ các trang (Hồ sơ, Thưởng, Mẹo xanh) có cùng thiết kế thanh thoát, chuẩn chỉ của trang Tin Tức. Vui lòng xác nhận để tôi bắt đầu viết code!
