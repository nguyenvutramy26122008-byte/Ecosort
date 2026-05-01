# Triển khai 6 tính năng mới cho EcoSort

## Phân tích codebase hiện tại

### Trạng thái Firebase
- **Firebase đã tích hợp**: `firebase@12.12.0` đã cài, `firebaseConfig.ts` đã có (Auth, Firestore, Storage)
- **Google Auth** đang dùng qua `useAuth.ts` (signInWithPopup)
- **Chưa có Anonymous Auth** — user request cần thêm Anonymous Auth để mỗi thiết bị có userId duy nhất mà không cần đăng nhập
- **Chưa có `firestore.rules`** file trong project

### Cấu trúc navigation hiện tại (6 tab)
```
Scan | Loại rác | Kiến thức | Tin tức | Phần thưởng | Hồ sơ
```

### Files quan trọng sẽ bị ảnh hưởng
| File | Vai trò |
|---|---|
| [firebaseConfig.ts](file:///c:/Users/ADMIN/Downloads/VIBE%20CODING/Phan-loai-rac-thai/ecosort-web/services/firebaseConfig.ts) | Firebase init — cần thêm Anonymous Auth |
| [useAuth.ts](file:///c:/Users/ADMIN/Downloads/VIBE%20CODING/Phan-loai-rac-thai/ecosort-web/hooks/useAuth.ts) | Auth hook — cần hybrid Google + Anonymous |
| [wasteCategories.ts](file:///c:/Users/ADMIN/Downloads/VIBE%20CODING/Phan-loai-rac-thai/ecosort-web/constants/wasteCategories.ts) | 6 categories — cần thêm `medical` + xóa hardcode |
| [scanHistoryService.ts](file:///c:/Users/ADMIN/Downloads/VIBE%20CODING/Phan-loai-rac-thai/ecosort-web/services/scanHistoryService.ts) | Scan logic — cần thêm `medical` factors |
| [route.ts](file:///c:/Users/ADMIN/Downloads/VIBE%20CODING/Phan-loai-rac-thai/ecosort-web/app/api/analyze/route.ts) | Gemini prompt — cần thêm `medical` category |
| [BottomNav.tsx](file:///c:/Users/ADMIN/Downloads/VIBE%20CODING/Phan-loai-rac-thai/ecosort-web/components/layout/BottomNav.tsx) | 6 tabs — cần thêm tab "Bản đồ" (7 tabs) |
| [profile/page.tsx](file:///c:/Users/ADMIN/Downloads/VIBE%20CODING/Phan-loai-rac-thai/ecosort-web/app/profile/page.tsx) | Profile — cần thêm section "Báo cáo vi phạm" |
| [waste-types/page.tsx](file:///c:/Users/ADMIN/Downloads/VIBE%20CODING/Phan-loai-rac-thai/ecosort-web/app/waste-types/page.tsx) | Hiển thị categories — cần update text "7 loại" |
| [.env.local](file:///c:/Users/ADMIN/Downloads/VIBE%20CODING/Phan-loai-rac-thai/ecosort-web/.env.local) | Env vars — cần thêm Google Maps API key |

> [!IMPORTANT]
> **Firebase đã có sẵn** — Phần A không cần cài lại `firebase`, chỉ cần mở rộng cấu hình (thêm Anonymous Auth, tạo collections mới, viết rules).

> [!WARNING]
> **Google Maps API Key** — User cần tự tạo key tại Google Cloud Console và bật Maps JavaScript API + Places API + Geocoding API. Đây là bước thủ công, cần hướng dẫn chi tiết trong README.

---

## Proposed Changes

### Phase 1: Firebase Upgrade (Phần A)

#### [MODIFY] [firebaseConfig.ts](file:///c:/Users/ADMIN/Downloads/VIBE%20CODING/Phan-loai-rac-thai/ecosort-web/services/firebaseConfig.ts)
- Giữ nguyên Google Auth hiện tại
- Thêm import `signInAnonymously` từ `firebase/auth`
- Export thêm hàm `ensureAuth()` — tự động sign in anonymous nếu chưa có user

#### [MODIFY] [useAuth.ts](file:///c:/Users/ADMIN/Downloads/VIBE%20CODING/Phan-loai-rac-thai/ecosort-web/hooks/useAuth.ts)
- Thêm logic: nếu user chưa đăng nhập Google → tự động `signInAnonymously`
- Giữ nguyên logic `loginWithGoogle` (user có thể nâng cấp từ anonymous → Google)
- Giữ nguyên first-user admin logic

#### [NEW] [firestore.rules](file:///c:/Users/ADMIN/Downloads/VIBE%20CODING/Phan-loai-rac-thai/ecosort-web/firestore.rules)
```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // violations: public read, auth create, owner update upvotes
    match /violations/{violationId} {
      allow read: if true;
      allow create: if request.auth != null;
      allow update: if request.auth != null 
                    && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['upvotes']);
    }
    // scanStats: only owner read/write
    match /scanStats/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    // users collection (existing) — keep current rules
    match /users/{userId} {
      allow read: if true;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    match /users/{userId}/scanHistory/{scanId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

#### [MODIFY] [.env.local.example](file:///c:/Users/ADMIN/Downloads/VIBE%20CODING/Phan-loai-rac-thai/ecosort-web/.env.local.example)
- Thêm `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=` với comment hướng dẫn

#### [MODIFY] [.env.local](file:///c:/Users/ADMIN/Downloads/VIBE%20CODING/Phan-loai-rac-thai/ecosort-web/.env.local)
- Thêm `NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=` (giá trị trống, user tự điền)

---

### Phase 2: Xóa Hardcode + Thêm Medical (Phần F + B)

#### [MODIFY] [wasteCategories.ts](file:///c:/Users/ADMIN/Downloads/VIBE%20CODING/Phan-loai-rac-thai/ecosort-web/constants/wasteCategories.ts)

**Thay đổi 1 — Thêm type `medical`:**
```typescript
export type WasteCategory = 'recyclable' | 'organic' | 'general' | 'hazardous' | 'electronic' | 'bulky' | 'medical';
```

**Thay đổi 2 — Thêm vào tất cả Record maps:**
- `WASTE_COLORS.medical = '#BE185D'`
- `CATEGORY_ICONS.medical = '🏥'` (sử dụng emoji vì pattern hiện tại dùng emoji)
- `BIN_COLORS.medical = 'Vàng y tế'`

**Thay đổi 3 — Thêm category medical vào mảng `wasteCategories`** (sau `bulky`)

**Thay đổi 4 — Xóa hardcode locations:**
- `recyclable.locations` → "Liên hệ điểm thu mua phế liệu địa phương hoặc dùng tab Bản đồ để tìm điểm gần nhất"
- `organic.locations` → giữ nội dung ủ phân tại nhà, xóa địa chỉ cụ thể
- `general.locations` → "Xe thu gom rác sinh hoạt hoạt động hàng ngày tại các điểm tập kết"
- `hazardous.locations` → "Mang đến nhà thuốc hoặc liên hệ Sở Tài nguyên & Môi trường thành phố. Dùng tab Bản đồ để tìm điểm gần nhất"
- `electronic.locations` → "Mang đến trung tâm bảo hành hoặc cửa hàng điện tử. Một số hãng có chương trình thu đổi máy cũ"
- `bulky.locations` → "Liên hệ UBND phường/xã nơi sinh sống để đặt lịch thu gom rác cồng kềnh"
- Xóa `bulky.specialNotes` chứa "quy định Hải Phòng" → thay bằng nội dung chung

**Thay đổi 5 — Thêm field `warningNote` vào interface `WasteType`:**
```typescript
warningNote?: string;
```

#### [MODIFY] [scanHistoryService.ts](file:///c:/Users/ADMIN/Downloads/VIBE%20CODING/Phan-loai-rac-thai/ecosort-web/services/scanHistoryService.ts)
- `CO2_FACTORS.medical = 1.5`
- `ESTIMATED_WEIGHTS.medical = 0.1`

#### [MODIFY] [route.ts](file:///c:/Users/ADMIN/Downloads/VIBE%20CODING/Phan-loai-rac-thai/ecosort-web/app/api/analyze/route.ts)
- Cập nhật enum: `"category": "recyclable|organic|general|hazardous|electronic|bulky|medical"`
- Thêm instruction: nhận diện rác y tế → phải trả về `medical`, KHÔNG trả về `general`

#### [MODIFY] [waste-types/page.tsx](file:///c:/Users/ADMIN/Downloads/VIBE%20CODING/Phan-loai-rac-thai/ecosort-web/app/waste-types/page.tsx)
- Đổi text "6 loại" → "7 loại"

#### [MODIFY] [profile/page.tsx](file:///c:/Users/ADMIN/Downloads/VIBE%20CODING/Phan-loai-rac-thai/ecosort-web/app/profile/page.tsx)
- Thêm `medical: 'Y tế'` vào `categoryLabels`

---

### Phase 3: Bản đồ + GPS (Phần C)

#### Cài đặt dependency
```bash
npm install @react-google-maps/api
```

#### [MODIFY] [BottomNav.tsx](file:///c:/Users/ADMIN/Downloads/VIBE%20CODING/Phan-loai-rac-thai/ecosort-web/components/layout/BottomNav.tsx)
- Thêm tab `{ href: '/map', label: 'Bản đồ', icon: 'map-pin' }` giữa "Loại rác" và "Kiến thức"
- Thêm SVG icon `map-pin` vào `icons` map
- Giảm icon size xuống `18px` và label xuống `text-[9px]` để fit 7 tabs trên mobile

**Thứ tự tabs mới:**
```
Scan | Loại rác | Bản đồ | Kiến thức | Tin tức | Phần thưởng | Hồ sơ
```

#### [NEW] [app/map/page.tsx](file:///c:/Users/ADMIN/Downloads/VIBE%20CODING/Phan-loai-rac-thai/ecosort-web/app/map/page.tsx)
**Trang bản đồ chính** (~400-500 dòng):

- **Header tabs filter**: Tất cả (mặc định) | Điểm thu gom (xanh) | Báo cáo vi phạm (đỏ)
- **Google Maps** component:
  - Center mặc định: `20.8449, 106.6881` (Hải Phòng)
  - Zoom: 13
  - Marker xanh: điểm thu gom (từ Places API nearby search)
  - Marker đỏ: báo cáo vi phạm (từ Firestore `/violations`)
  - Marker xanh dương: vị trí người dùng (GPS)
- **Floating buttons**:
  - "Vị trí của tôi" → xin quyền GPS → center bản đồ
  - "Báo cáo vi phạm" (đỏ) → mở ViolationReportModal
- **InfoWindow** cho markers:
  - Điểm thu gom: tên, địa chỉ, khoảng cách, nút "Chỉ đường"
  - Vi phạm: ảnh, loại, mô tả, thời gian, trạng thái, upvote

#### [NEW] [hooks/useGoogleMaps.ts](file:///c:/Users/ADMIN/Downloads/VIBE%20CODING/Phan-loai-rac-thai/ecosort-web/hooks/useGoogleMaps.ts)
- Hook quản lý Google Maps loading state
- Cache kết quả Places API 30 phút trong sessionStorage
- Hàm `searchNearbyPlaces(center, keywords, radius)`
- Key format: `places_${lat}_${lng}_${type}`

---

### Phase 4: Báo cáo vi phạm (Phần D)

#### [NEW] [services/violationService.ts](file:///c:/Users/ADMIN/Downloads/VIBE%20CODING/Phan-loai-rac-thai/ecosort-web/services/violationService.ts)
Functions:
- `createViolation(data)` — tạo document trong `/violations/{auto-id}`
- `getViolationsNearby(lat, lng, radiusKm)` — query Firestore theo lat/lng range (simple box query, không dùng geohash phức tạp)
- `upvoteViolation(id)` — increment upvotes, lưu votedIds trong localStorage
- `getMyViolations(userId)` — query violations by userId
- `deleteViolation(id)` — xóa báo cáo của chính user

#### [NEW] [components/map/ViolationReportModal.tsx](file:///c:/Users/ADMIN/Downloads/VIBE%20CODING/Phan-loai-rac-thai/ecosort-web/components/map/ViolationReportModal.tsx)
Modal form báo cáo vi phạm (~300 dòng):
- Camera capture + preview
- Auto GPS location
- Radio buttons: 6 loại vi phạm
- Textarea mô tả (max 200 ký tự)
- Submit: resize ảnh 800x600 q0.6 → base64 → Firestore
- Toast: "+50 điểm"

#### [NEW] [components/map/ViolationInfoWindow.tsx](file:///c:/Users/ADMIN/Downloads/VIBE%20CODING/Phan-loai-rac-thai/ecosort-web/components/map/ViolationInfoWindow.tsx)
- Hiển thị chi tiết vi phạm khi click marker đỏ
- Ảnh thumbnail, loại, mô tả, relative time
- Badge trạng thái (Mới/Đang xử lý/Đã xử lý)
- Nút "Tôi cũng thấy" (+1 upvote)

#### [MODIFY] [profile/page.tsx](file:///c:/Users/ADMIN/Downloads/VIBE%20CODING/Phan-loai-rac-thai/ecosort-web/app/profile/page.tsx)
- Thêm section "Báo cáo vi phạm của tôi" trong tab Lịch sử
- List báo cáo từ `getMyViolations()`
- Mỗi item có nút xóa (trash icon) + confirm dialog

---

### Phase 5: Tích hợp điểm thưởng (Phần E)

#### [NEW] [services/pointsService.ts](file:///c:/Users/ADMIN/Downloads/VIBE%20CODING/Phan-loai-rac-thai/ecosort-web/services/pointsService.ts)
```typescript
// Point values
const POINTS = {
  SCAN_SUCCESS: 10,
  VIOLATION_REPORT: 50,
  UPVOTE_RECEIVED: 5,
  VIOLATION_RESOLVED: 30
};

addPoints(userId, amount, reason) → update Firestore + localStorage
getPoints(userId) → number
```

#### [NEW] [components/ui/PointsToast.tsx](file:///c:/Users/ADMIN/Downloads/VIBE%20CODING/Phan-loai-rac-thai/ecosort-web/components/ui/PointsToast.tsx)
- Animated toast hiện khi cộng điểm
- Auto dismiss sau 3s
- Hiển thị icon + số điểm + lý do

#### Cập nhật điểm trong các flow:
- `scanHistoryService.ts` → +10 điểm mỗi scan (đã có, giữ nguyên)
- `violationService.ts` → +50 điểm khi tạo báo cáo
- `violationService.ts` → +5 điểm khi nhận upvote
- Map page → hiện mini badge điểm (top right)

---

### Phase 6: Cập nhật README

#### [MODIFY] [README.md](file:///c:/Users/ADMIN/Downloads/VIBE%20CODING/Phan-loai-rac-thai/ecosort-web/README.md)
- Thêm hướng dẫn lấy Firebase config
- Thêm hướng dẫn lấy Google Maps API key
- Cập nhật danh sách tính năng (7 categories, bản đồ, báo cáo vi phạm)
- Thêm hướng dẫn deploy `firestore.rules`

---

## Quyết định đã xác nhận ✅

| Câu hỏi | Quyết định |
|---|---|
| **Google Maps API Key** | User tự tạo tại Google Cloud Console. Cần bật: Maps JavaScript API + Places API + Geocoding API |
| **Anonymous Auth** | Dùng hybrid approach: tự động sign in anonymous khi load app → user có thể nâng cấp lên Google Account bất cứ lúc nào |
| **Places API chi phí** | ✅ Chấp nhận. Google tặng $200/tháng free credit (~6000 lượt tìm kiếm). EcoSort ước tính ~100-150 lượt/tháng → **$0 thực trả**. Caching 30 phút giảm thiểu số lần gọi API. Sẽ đặt quota limit trong GCP Console để đảm bảo không vượt free tier |

---

## Dependency Graph (thứ tự thực hiện)

```mermaid
graph TD
    A["Phase 1: Firebase Upgrade<br/>(firebaseConfig, useAuth, firestore.rules)"]
    F["Phase 2a: Xóa Hardcode<br/>(wasteCategories locations)"]
    B["Phase 2b: Medical Category<br/>(wasteCategories, route.ts, scanHistory)"]
    C["Phase 3: Google Maps<br/>(@react-google-maps/api, map page)"]
    D["Phase 4: Báo cáo vi phạm<br/>(violationService, modal, InfoWindow)"]
    E["Phase 5: Điểm thưởng<br/>(pointsService, toast)"]
    R["Phase 6: README update"]

    A --> C
    A --> D
    F --> B
    B --> C
    C --> D
    D --> E
    E --> R

    style A fill:#22C55E,color:white
    style F fill:#6B7280,color:white
    style B fill:#BE185D,color:white
    style C fill:#3B82F6,color:white
    style D fill:#EF4444,color:white
    style E fill:#F97316,color:white
    style R fill:#8B5CF6,color:white
```

---

## Tổng hợp Files

### Files mới (7 files)
| # | File | Mô tả |
|---|---|---|
| 1 | `firestore.rules` | Firestore Security Rules |
| 2 | `app/map/page.tsx` | Trang bản đồ Google Maps |
| 3 | `hooks/useGoogleMaps.ts` | Hook quản lý Google Maps + Places cache |
| 4 | `services/violationService.ts` | CRUD báo cáo vi phạm trên Firestore |
| 5 | `services/pointsService.ts` | Quản lý điểm thưởng |
| 6 | `components/map/ViolationReportModal.tsx` | Modal báo cáo vi phạm |
| 7 | `components/map/ViolationInfoWindow.tsx` | InfoWindow hiển thị vi phạm |
| 8 | `components/ui/PointsToast.tsx` | Toast animation cộng điểm |

### Files sửa đổi (11 files)
| # | File | Thay đổi chính |
|---|---|---|
| 1 | `services/firebaseConfig.ts` | Thêm Anonymous Auth |
| 2 | `hooks/useAuth.ts` | Hybrid Google + Anonymous |
| 3 | `constants/wasteCategories.ts` | +medical, xóa hardcode |
| 4 | `services/scanHistoryService.ts` | +medical factors |
| 5 | `app/api/analyze/route.ts` | +medical trong Gemini prompt |
| 6 | `components/layout/BottomNav.tsx` | +tab Bản đồ (7 tabs) |
| 7 | `app/waste-types/page.tsx` | "7 loại" thay "6 loại" |
| 8 | `app/profile/page.tsx` | +medical label, +violation section |
| 9 | `.env.local` | +Google Maps API key |
| 10 | `.env.local.example` | +Google Maps API key placeholder |
| 11 | `README.md` | +hướng dẫn setup keys |

---

## Verification Plan

### Automated Tests
```bash
# 1. TypeScript build — phải pass không lỗi
npm run build

# 2. Existing tests vẫn pass
npm run test
```

### Manual Verification
1. **Medical category**: Mở trang `/waste-types` → xác nhận hiển thị 7 loại, bao gồm "Rác thải y tế"
2. **Bản đồ**: Mở tab "Bản đồ" → bản đồ Hải Phòng hiển thị → bấm "Vị trí của tôi" → GPS hoạt động
3. **Báo cáo vi phạm**: Bấm "Báo cáo vi phạm" → chụp ảnh → chọn loại → submit → marker đỏ xuất hiện
4. **Điểm**: Sau khi scan hoặc báo cáo → toast hiện "+X điểm" → Profile hiển thị đúng tổng điểm
5. **7 tabs**: BottomNav hiển thị đủ 7 tab trên màn hình 360px không bị tràn

### Firebase Verification
- Deploy `firestore.rules` lên Firebase
- Kiểm tra collection `/violations` có document test
- Kiểm tra collection `/scanStats` được tạo khi scan
