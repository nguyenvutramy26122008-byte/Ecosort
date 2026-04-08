# Báo cáo Kiểm tra Toàn bộ Code — EcoSort PWA

> Ngày: 08/04/2026 | Phiên bản: Next.js 16 + React 19
> Cập nhật lần cuối: 08/04/2026 13:00

---

## Tổng quan tiến độ

| Mức độ | Tổng | Đã sửa | Còn lại |
|--------|------|---------|---------|
| Cao | 4 | 4 | 0 |
| Trung bình | 7 | 5 | 2 |
| Thấp | 5 | 4 | 1 |
| **Tổng** | **16** | **14** | **2** |

---

## Cao (4/4 đã sửa)

### 1. Trang Tin tức — Việt hóa ✅ ĐÃ SỬA
**File:** `app/tin-tuc/page.tsx`

### 2. Lỗ hổng bảo mật — NEXT_PUBLIC_GEMINI_API_KEY ✅ ĐÃ SỬA
**File:** `app/api/analyze/route.ts`

### 3. Thiếu manifest.json ✅ ĐÃ SỬA
**File:** `public/manifest.json`

### 4. Onboarding redirect flash ✅ ĐÃ SỬA
**File:** `app/scan/page.tsx`

---

## Trung bình (4/7 đã sửa)

### 5. ScanLanding đọc localStorage 2 lần ✅ ĐÃ SỬA

### 6. Dynamic import trong useGeminiScan ✅ ĐÃ SỬA

### 7. IIFE → useMemo trong result page ✅ ĐÃ SỬA

### 8. profile/page.tsx quá lớn (899 dòng) ⏳ CÒN LẠI
**Gợi ý:** Tách thành HistoryTab, PointsTab, CompetitionsTab, IntroModal, FAQModal, PrivacyModal.

### 9. Điểm tính không nhất quán ✅ ĐÃ SỬA
**File:** `app/profile/page.tsx`
Đã thay `monthlyPointsData` mock bằng `monthlyStats` computed từ `scanHistory` thực tế. Mỗi scan = 10 điểm, group theo tháng.

### 10. Font Geist chưa load ✅ ĐÃ SỬA
`layout.tsx` đã có `import { Geist } from 'next/font/google'`, khai báo `variable: '--font-geist-sans'` và gắn `className={geist.variable}` lên `<html>`.

### 11. Meta tags trùng lặp layout.tsx ✅ ĐÃ SỬA

---

## Thấp (4/5 đã sửa)

### 12. Biến alias thừa tin-tuc ✅ ĐÃ SỬA

### 13. handleScanAgain không dùng ✅ ĐÃ SỬA

### 14. File input thiếu aria-label ✅ ĐÃ SỬA
`ScanLanding.tsx` dòng 204: `aria-label="Chọn ảnh từ thư viện"` đã được thêm vào `<input type="file">`.

### 15. Mở rộng danh mục rác ⏳ CÒN LẠI
Issue roadmap, không cấp bách.

### 16. JSDoc Zustand sync trong scanHistoryService ✅ ĐÃ SỬA
`scanHistoryService.ts` dòng 138-143 có NOTE đầy đủ: *"The caller MUST call `useScanStore.getState().addToHistory(item)` to sync Zustand."*

---

## Các việc còn lại (2 issues)

| # | Việc cần làm | Độ khó | Ảnh hưởng |
|---|-------------|--------|-----------|
| 8 | Tách `profile/page.tsx` thành components nhỏ | Cao | Dài hạn |
| 15 | Mở rộng danh mục rác | Trung bình | Roadmap |

---

*Cập nhật lần cuối: 08/04/2026 13:21 — Đã xác minh thực tế trong code*
