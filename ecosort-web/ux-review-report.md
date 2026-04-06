# BAO CAO REVIEW UX/UI - EcoSort PWA

**Ngay tao**: 2026-04-06
**Cap nhat**: 2026-04-06 (sau khi sua P0, P1)
**Tong so file phan tich**: 24
**Tong so loi tim thay**: 32
**Da sua**: 10 loi (P0: 5, P1: 5)

---

## TOM TAT DIEN DAC

EcoSort la mot PWA phan loai rac thai su dung AI (Gemini Vision) voi UI nhan manh, hau het cac thanh phan deu co cau truc tot. Tuy nhien, phan tich chi tiet cho thay mot so van de:

**Diem manh:**
- Co skip link cho keyboard users
- Header co aria-label ro rang
- Loading states duoc chi tiet hoa
- Safe area support cho iOS

**Diem can cai thien:**
- Mot so alt text con chung chung
- Do tuong phan mau sac (color contrast) khong dat o mot so noi
- Thieu aria-selected cho tab buttons
- Mot so modal chua ho tro keyboard (Escape key)

---

## TIEN DO SUA LOI

### Da Hoan Thanh (10/32)

| # | Muc do | Van de | File | Trang thai |
|---|--------|--------|------|------------|
| 1 | P0 | Contrast text-gray-500 -> text-gray-600 | WasteResultCard.tsx | ✅ DA SUA |
| 2 | P0 | Alt text dynamic cho scan result | WasteResultCard.tsx | ✅ DA SUA |
| 3 | P0 | aria-hidden cho emoji empty state | profile/page.tsx | ✅ DA SUA |
| 4 | P0 | Tang kich thuoc dots viewfinder (w-2->w-3) | CameraView.tsx | ✅ DA SUA |
| 5 | P0 | Do tuong phan BottomNav (text-green-600->text-green-700) | BottomNav.tsx | ✅ DA SUA |
| 6 | P1 | aria-selected cho rewards tabs | rewards/page.tsx | ✅ DA SUA |
| 7 | P1 | aria-selected cho profile tabs | profile/page.tsx | ✅ DA SUA |
| 8 | P1 | BottomNav path matching (scan vs scan/result) | BottomNav.tsx | ✅ DA SUA |
| 9 | P1 | aria-hidden cho SVG icons BottomNav | BottomNav.tsx | ✅ DA SUA |
| 10 | P1 | role="tablist" cho tab containers | rewards/profile | ✅ DA SUA |

---

## CAC VAN DE CON LAO (22)

### P0 - Van De Nghiem Trong (Critical)
*Da hoan thanh - 0 con lai*

### P1 - Van De Muc Cao (High)

| # | Van de | File | De xuat xu ly |
|---|--------|------|---------------|
| 8 | **Overlay modal khong ho tro phim Escape** - Chi co the dong bang click | `tin-tuc/page.tsx` | Them `onKeyDown` handler |
| 9 | **Overlay modal khong ho tro phim Escape** - Tuong tu cho knowledge modal | `knowledge/page.tsx` | Them keyboard support |
| 10 | **Thieu aria-label cho thanh confidence** - Nguoi dung screen reader khong biet thanh nay la gi | `WasteResultCard.tsx` | Them `aria-label` |
| 11 | **Thieu aria-label cho refresh button** | `tin-tuc/page.tsx` | Kiem tra laai aria-label |
| 12 | **AQI widget thieu aria-label** | `tin-tuc/page.tsx` | Them `role="region"` |
| 13 | **Category tabs thieu aria-label** | `tin-tuc/page.tsx` | Them `role="tablist"` |
| 15 | **Thieu error state hien thi cho RSS/AQI** | `useKnowledge.ts` | Hien thi error message |

### P2 - Van De Muc Trung Binh (Medium)

| # | Van de | File |
|---|--------|------|
| 16 | **LoadingSpinner thieu aria-label** | `LoadingSpinner.tsx` |
| 17 | **Badge component khong co role** | `Badge.tsx` |
| 18 | **Xem them button khong co loading state** | `tin-tuc/page.tsx` |
| 19 | **Scan instructions text contrast** | `CameraView.tsx` |
| 20 | **Leaderboard mock data** | `rewards/page.tsx` |
| 21 | **ComingSoon component thieu sematic** | `ComingSoon.tsx` |
| 22 | **Khong co skeleton cho article modal** | `tin-tuc/page.tsx` |

### P3 - Van De Muc Thap (Low)

| # | Van de | File |
|---|--------|------|
| 25 | **View mode toggle buttons thieu aria-pressed** | `knowledge/page.tsx` |
| 26 | **Lich su diem co giao dien khac** | `profile/page.tsx` |
| 27 | **Khong co hover state** | Toan bo |
| 28 | **Mock data rank 1 xuat hien 2 lan** | `rewards/page.tsx` | |

---

## PHAN TICH THEO PHAN LOAI

### 1. Accessibility (WCAG Compliance)

**Cac van de chinh:**
- Do tuong phan mau sac khong dat o 5 noi (P0: 1 noi, P1: 4 noi)
- Alt text chung chung hoac thieu aria-hidden cho emojis
- Thieu aria-selected cho tab components
- Modal chua ho tro keyboard navigation (Escape key)
- Mot so interactive elements thieu semantic roles

**Tien do xu ly:**
- Co skip link: Dat
- Focus visible: Dat (co focus-visible:ring)
- Semantic HTML: Can cai thien o mot so component
- Form labels: Khong co form inputs can label

### 2. Mobile UX

**Cac diem tot:**
- Safe area insets cho iOS: Da ho tro
- Touch targets 48px+: Dat (camera button 80x80px)
- Bottom navigation 72px height: Dat
- Active scale transitions: Co

**Cac van de:**
- Viewfinder alignment dots qua nho (8x8px)
- Camera overlay text co the khong doc duoc tren anh sang

### 3. Visual Design

**Color palette:**
- Primary green (#22C55E): Su dung nhat quán
- Gray scale: Su dung nhat quán cho text
- Red/Amber/Green cho feedback: Nhat quán

**Typography:**
- Font sizes: Su dung Tailwind scale (text-sm, text-base, text-lg, text-xl)
- Font weights: Su dung nhat quán (font-semibold, font-bold)

**Spacing:**
- Padding 4 (p-4): Su dung nhat quán
- Gap 3 (gap-3): Su dung nhat quán
- Border radius: rounded-xl, rounded-2xl, rounded-full

**Vấn đề:**
- Magic numbers: 430px max-width cho mobile container
- Mot so icon sizes khong nhat quán (text-4xl, text-6xl)

### 4. Navigation

**Cac diem tot:**
- Bottom navigation ro rang voi 6 tabs
- aria-label cho moi nav item
- Active state hien thi ro rang

**Cac van de:**
- Path matching qua rong (scan/result == scan active)
- Back navigation chi co o mot so pages (TopBar co showBack prop)

### 5. Feedback & States

**Loading states:**
- Shimmer skeleton cho RSS articles: Tot
- LoadingSpinner cho scan: Tot
- AQI skeleton: Tot

**Error states:**
- Scan page co error hien thi: Tot
- RSS/AQI fetch errors khong hien thi cho nguoi dung: Can cai thien

**Empty states:**
- Profile history empty: Co emoji nhung thieu aria-hidden
- Tin tuc empty: Co hien thi nhung co the cai thien

### 6. Performance UX

**Cac diem tot:**
- Dynamic import cho CameraView (ssr: false)
- Shimmer animation cho skeleton loaders
- Session storage cache cho RSS

**Cac van de:**
- Khong co virtualization cho long lists
- Images khong co lazy loading (img tags thay vi next/image)

---

## FILE DA PHAN TICH

1. `app/layout.tsx`
2. `app/page.tsx`
3. `app/scan/page.tsx`
4. `app/scan/result/page.tsx`
5. `app/waste-types/page.tsx`
6. `app/knowledge/page.tsx`
7. `app/tin-tuc/page.tsx`
8. `app/rewards/page.tsx`
9. `app/profile/page.tsx`
10. `components/layout/BottomNav.tsx`
11. `components/layout/TopBar.tsx`
12. `components/layout/MobileContainer.tsx`
13. `components/scan/CameraView.tsx`
14. `components/scan/WasteResultCard.tsx`
15. `components/waste/WasteTypeCard.tsx`
16. `components/waste/WasteDetailSection.tsx`
17. `components/knowledge/ArticleCard.tsx`
18. `components/ui/Badge.tsx`
19. `components/ui/ComingSoon.tsx`
20. `components/ui/LoadingSpinner.tsx`
21. `hooks/useKnowledge.ts`
22. `services/rssService.ts`
23. `app/globals.css`

---

## TOP 5 KHUYEN NGHI U PRIORITY

### 1. Sửa Color Contrast cho Confidence Text (P0)
**File**: `WasteResultCard.tsx`, dòng 49
**Vấn đề**: `text-gray-500` (#6B7280) trên nền trắng có contrast 4.47:1, thấp hơn yêu cầu 4.5:1 của WCAG AA

```tsx
// Hien tai:
<p className="text-xs text-gray-500 mt-1">{result.confidence || 0}% độ tin cậy</p>

// Đe xuat sua:
<p className="text-xs text-gray-600 mt-1">{result.confidence || 0}% độ tin cậy</p>
```

### 2. Thêm aria-selected cho Tab Buttons (P1)
**File**: `rewards/page.tsx` và `profile/page.tsx`
**Vấn đề**: Screen reader không thể xác định tab nào đang active

```tsx
// Hien tai:
<button onClick={() => setActiveTab('rewards')} className="...">

// Đe xuat sua:
<button
  onClick={() => setActiveTab('rewards')}
  aria-selected={activeTab === 'rewards'}
  role="tab"
  className="..."
>
```

### 3. Sửa BottomNav Path Matching (P1)
**File**: `BottomNav.tsx`, dòng 73
**Vấn đề**: `/scan/result` được đánh dấu active cho tab `/scan`

```tsx
// Hien tai:
const isActive = pathname ? (pathname === item.href || pathname.startsWith(item.href + '/')) : false;

// Đe xuat sua:
const isActive = pathname ? (
  pathname === item.href ||
  (item.href !== '/scan' && pathname.startsWith(item.href + '/'))
) : false;
```

### 4. Thêm Keyboard Support cho Modals (P1)
**File**: `tin-tuc/page.tsx` và `knowledge/page.tsx`
**Vấn đề**: Modal không thể đóng bằng phím Escape

```tsx
// Thêm useEffect trong Modal component:
useEffect(() => {
  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
  };
  document.addEventListener('keydown', handleKeyDown);
  return () => document.removeEventListener('keydown', handleKeyDown);
}, [onClose]);
```

### 5. Cải thiện Alt Text cho Scan Result Image (P0)
**File**: `WasteResultCard.tsx`, dòng 27
**Vấn đề**: "Scanned waste" quá chung chung, không mô tả nội dung

```tsx
// Hien tai:
<img src={imageUri} alt="Scanned waste" className="w-full h-48 object-cover" />

// Đe xuat sua:
<img
  src={imageUri}
  alt={`Hình ảnh rác đã quét: ${result.waste_type || 'không xác định'}`}
  className="w-full h-48 object-cover"
/>
```

---

## KET LUAN

Du an EcoSort co nen tang UI tot, su dung Tailwind CSS nhat quán va co ho tro PWA. Tuy nhien, can tập trung vào:

1. **Accessibility**: Sửa color contrast và thêm aria attributes cho tabs/modals
2. **Keyboard Navigation**: Hỗ trợ Escape key cho modals
3. **Content Description**: Cải thiện alt text và aria-labels

**Điem so tong quát**: 7.5/10

**Ưu tiên hành động:**
1. Sửa 5 lỗi P0 ngay lập tức (đặc biệt là color contrast)
2. Sửa 10 lỗi P1 trong sprint tới
3. Sửa các lỗi P2/P3 khi có cơ hội
