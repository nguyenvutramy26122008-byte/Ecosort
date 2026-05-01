# Kế hoạch triển khai Admin Dashboard cho EcoSort

Xây dựng một trang quản trị (Admin Dashboard) chuyên nghiệp, tối ưu cho giao diện Desktop (có cảnh báo hoặc giới hạn hiển thị trên Mobile). Trang này sẽ cho phép admin quản lý toàn bộ hệ thống từ người dùng, dữ liệu quét rác đến các báo cáo vi phạm.

## Quyết định Thiết kế

> [!NOTE]
> 1. Sử dụng `collectionGroup` query trên Firestore để lấy toàn bộ dữ liệu `scanHistory`.
> 2. Bỏ qua yêu cầu lưu log hành động của admin để tập trung vào các tính năng chính.
> 3. Trên giao diện Mobile, hệ thống sẽ chặn không hiển thị Dashboard và đưa ra cảnh báo: **"Vui lòng sử dụng máy tính"** kèm theo hướng dẫn cụ thể cách mở chế độ **"Desktop site"** (Trang web cho máy tính) trên trình duyệt Safari/Chrome.
> 4. Tất cả query admin **bắt buộc có pagination** (limit 50, cursor-based) để tránh chậm khi data nhiều.
> 5. Sử dụng `recharts` cho biểu đồ dashboard.

## Proposed Changes

---

### Phase 1: Cập nhật Firestore Security Rules (BẮT BUỘC ĐẦU TIÊN)

#### [MODIFY] `firestore.rules`

Thêm helper function để kiểm tra admin role:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {

    // Helper function — kiểm tra admin
    function isAdmin() {
      return request.auth != null &&
             get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }

    function isOwner(userId) {
      return request.auth != null && request.auth.uid == userId;
    }

    // Users collection
    match /users/{userId} {
      allow read: if true;
      allow create: if isOwner(userId);
      allow update: if isOwner(userId) || isAdmin();
      allow delete: if isAdmin();
    }

    // ScanHistory subcollection — admin đọc qua collectionGroup
    match /users/{userId}/scanHistory/{scanId} {
      allow read, write: if isOwner(userId);
    }

    // CollectionGroup rule cho admin
    match /{path=**}/scanHistory/{scanId} {
      allow read: if isAdmin();
    }

    // Violations
    match /violations/{violationId} {
      allow read: if true;
      allow create: if request.auth != null;
      allow update: if (request.auth != null
                       && request.resource.data.diff(resource.data).affectedKeys().hasOnly(['upvotes']))
                    || isAdmin();
      allow delete: if isAdmin() || resource.data.userId == request.auth.uid;
    }

    // ScanStats
    match /scanStats/{userId} {
      allow read: if isOwner(userId) || isAdmin();
      allow write: if isOwner(userId);
    }
  }
}
```

Sau khi sửa rules, deploy:
```bash
firebase deploy --only firestore:rules
```

---

### Phase 2: Admin Service

#### [NEW] `services/adminService.ts`

Tất cả functions phải có pagination với cursor-based:

```typescript
import { collectionGroup, query, where, orderBy, limit, startAfter, getDocs, doc, updateDoc, getCountFromServer } from 'firebase/firestore';

const PAGE_SIZE = 50;

interface PaginatedResult<T> {
  data: T[];
  lastVisible: any | null;
  hasMore: boolean;
}

// Lấy danh sách users có pagination
export async function getAllUsers(
  lastVisible?: any,
  searchEmail?: string
): Promise<PaginatedResult<UserData>>;

// Cập nhật role
export async function updateUserRole(
  userId: string,
  role: 'user' | 'admin'
): Promise<void>;

// Lấy violations có pagination + filter
export async function getAllViolations(
  status?: 'new' | 'processing' | 'resolved',
  lastVisible?: any
): Promise<PaginatedResult<ViolationData>>;

// Cập nhật trạng thái violation
export async function updateViolationStatus(
  violationId: string,
  status: 'new' | 'processing' | 'resolved'
): Promise<void>;

// Cộng điểm thưởng cho user khi duyệt violation
export async function awardPointsForViolation(
  userId: string,
  points: number
): Promise<void>;

// Tổng hợp số liệu
export async function getGlobalStats(): Promise<{
  totalUsers: number;
  totalCO2Saved: number;
  totalPoints: number;
  totalViolations: number;
  totalScans: number;
}>;

// Lấy scans toàn cầu qua collectionGroup
export async function getAllScans(
  lastVisible?: any,
  category?: WasteCategory
): Promise<PaginatedResult<ScanHistoryItem>>;

// Stats cho biểu đồ dashboard
export async function getCategoryDistribution(): Promise<{
  category: WasteCategory;
  count: number;
}[]>;

export async function getDailyScanStats(days: number = 7): Promise<{
  date: string;
  count: number;
}[]>;

export async function getUserGrowthStats(months: number = 6): Promise<{
  month: string;
  count: number;
}[]>;
```

---

### Phase 3: Admin Layout & Guard

#### [NEW] `components/auth/AdminGuard.tsx`

```typescript
'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'react-hot-toast'; // hoặc thư viện toast hiện có

export default function AdminGuard({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        toast.error('Vui lòng đăng nhập để tiếp tục');
        router.push('/');
        return;
      }
      if (user.role !== 'admin') {
        toast.error('Bạn không có quyền truy cập trang này');
        router.push('/');
        return;
      }
    }
  }, [user, loading, router]);

  if (loading) return <AdminLoadingScreen />;
  if (!user || user.role !== 'admin') return null;

  return <>{children}</>;
}
```

#### [NEW] `app/admin/layout.tsx`

- Cấu trúc layout: **Sidebar** (menu trái) + **Main Content** (phải)
- Mobile detect (window.innerWidth < 1024px) → hiển thị warning screen
- Sidebar có 4 menu items: Tổng quan, Người dùng, Vi phạm, Lịch sử quét
- Highlight menu đang active

#### [NEW] `components/admin/MobileWarning.tsx`

Màn hình hiển thị trên mobile:
- Icon laptop lớn
- Tiêu đề "Vui lòng sử dụng máy tính"
- Mô tả ngắn về việc dashboard tối ưu cho desktop
- Hướng dẫn từng bước:
  - **Safari (iOS)**: Bấm icon "AA" → "Trang web cho máy tính"
  - **Chrome (Android)**: Menu 3 chấm → tick "Trang web cho máy tính"
- Nút "Tôi muốn xem trên mobile" (vẫn cho phép truy cập, tự chịu trách nhiệm)

---

### Phase 4: Admin Modules

#### [NEW] `app/admin/page.tsx` (Tổng quan / Dashboard)

**Stats Cards** (4 thẻ):
- Tổng người dùng
- Tổng CO₂ tiết kiệm
- Tổng số báo cáo vi phạm
- Tổng điểm thưởng đã cấp

**Biểu đồ** (dùng `recharts`):
- **PieChart**: Phân bố category rác (6 loại với màu chuẩn)
- **BarChart**: Số lần scan theo 7 ngày gần nhất
- **LineChart**: Tăng trưởng user theo 6 tháng gần nhất

**Activities Feed**:
- Danh sách 10 hoạt động mới nhất (scan mới, violation mới, user mới)

#### [NEW] `app/admin/users/page.tsx` (Quản lý người dùng)

**Search Bar** ở đầu trang:
- Input tìm theo email
- Dropdown filter theo role (Tất cả / User / Admin)

**Bảng danh sách**:
- Cột: Avatar, Tên, Email, Tổng điểm, Số scan, Role, Hành động
- Mỗi row có nút dropdown thay đổi role
- **Confirm dialog** trước khi đổi role: "Bạn chắc chắn muốn cấp quyền admin cho [tên]?"

**Pagination**:
- Hiển thị 50 users/page
- Nút "Tải thêm" ở cuối

**States**:
- Skeleton loading khi fetch
- Empty state nếu không có user
- Error state nếu query fail

#### [NEW] `app/admin/violations/page.tsx` (Quản lý vi phạm)

**Filter Bar**:
- Tabs theo trạng thái: Tất cả | Mới | Đang xử lý | Đã xử lý
- Date range picker (tùy chọn)

**Bảng**:
- Cột: Hình ảnh thumbnail, Người báo cáo, Vị trí (lat,lng + nút mở Google Maps), Loại vi phạm, Mô tả, Thời gian, Trạng thái, Hành động

**Action buttons cho mỗi row**:
- **Duyệt** (chuyển status `processing` → `resolved`) — kèm option cộng điểm thưởng cho user (mặc định 30đ)
- **Đang xử lý** (chuyển `new` → `processing`)
- **Từ chối** (xóa hoặc đánh dấu spam) — có **confirm dialog**

**Detail modal** khi click vào row:
- Ảnh full size
- Map preview với marker
- Lịch sử update status
- Form ghi chú admin (tùy chọn)

#### [NEW] `app/admin/scans/page.tsx` (Quản lý lịch sử quét)

Mục đích: Kiểm tra độ chính xác AI, debug khi user báo lỗi

**Filter Bar**:
- Filter theo category (6 loại)
- Filter theo độ tin cậy (confidence < 70% — có thể AI sai)

**Bảng**:
- Cột: Thumbnail, User, Loại rác AI nhận diện, Category, Confidence, CO₂, Thời gian
- Pagination 50 items/page

**Sort options**:
- Mới nhất (mặc định)
- Confidence thấp nhất (để admin review)

---

### Phase 5: Cập nhật Sidebar Navigation cho Admin

#### [NEW] `components/admin/AdminSidebar.tsx`

Menu items với SVG icons từ `lucide-react`:
- LayoutDashboard → Tổng quan (`/admin`)
- Users → Người dùng (`/admin/users`)
- AlertTriangle → Vi phạm (`/admin/violations`)
- Recycle → Lịch sử quét (`/admin/scans`)
- ChevronLeft → Quay lại app chính (`/`)

Active state: highlight bằng background màu primary

---

### Phase 6: Cập nhật Profile để hiển thị link Admin

#### [MODIFY] `app/profile/page.tsx`

Nếu `user.role === 'admin'`:
- Thêm card "🛡 Quản trị hệ thống" ngay dưới Green Impact Score
- Click → navigate `/admin`

---

## Tổng hợp Files

### Files mới (10 files)
| # | File | Mô tả |
|---|---|---|
| 1 | `services/adminService.ts` | Admin queries với pagination |
| 2 | `components/auth/AdminGuard.tsx` | Route guard cho admin |
| 3 | `app/admin/layout.tsx` | Layout với sidebar |
| 4 | `components/admin/MobileWarning.tsx` | Warning screen cho mobile |
| 5 | `components/admin/AdminSidebar.tsx` | Sidebar navigation |
| 6 | `app/admin/page.tsx` | Trang tổng quan + charts |
| 7 | `app/admin/users/page.tsx` | Quản lý users |
| 8 | `app/admin/violations/page.tsx` | Quản lý vi phạm |
| 9 | `app/admin/scans/page.tsx` | Quản lý lịch sử scan |
| 10 | `components/admin/ConfirmDialog.tsx` | Reusable confirm dialog |

### Files sửa đổi (2 files)
| # | File | Thay đổi |
|---|---|---|
| 1 | `firestore.rules` | Thêm `isAdmin()` helper + collectionGroup rule |
| 2 | `app/profile/page.tsx` | Thêm card link admin nếu user là admin |

### Dependencies cần cài
```bash
npm install recharts
# react-hot-toast nếu chưa có
```

---

## Verification Plan

### Manual Verification

**Setup ban đầu:**
1. Deploy firestore rules: `firebase deploy --only firestore:rules`
2. Set user đầu tiên thành admin trong Firebase Console (Firestore → users/{uid} → role = "admin")
3. Cài recharts: `npm install recharts`

**Test flow chính:**
1. ✅ Đăng nhập tài khoản admin → vào Profile thấy card "Quản trị hệ thống"
2. ✅ Click vào card → vào `/admin` thấy dashboard
3. ✅ Sidebar chuyển menu mượt mà
4. ✅ Trang Tổng quan: 4 stats cards có số, 3 biểu đồ recharts hiển thị data
5. ✅ Trang Users: list user, search theo email hoạt động
6. ✅ Đổi role user → confirm dialog hiện → confirm → reload thấy role đã đổi
7. ✅ Trang Violations: filter theo trạng thái, bấm "Duyệt" → cộng điểm cho user
8. ✅ Trang Scans: filter theo category và confidence
9. ✅ Pagination "Tải thêm" hoạt động đúng

**Test bảo mật:**
1. ✅ User thường truy cập `/admin` → toast "Không có quyền" → redirect về `/`
2. ✅ Chưa đăng nhập truy cập `/admin` → toast → redirect về `/`
3. ✅ User thường mở DevTools console gọi `getAllUsers()` → bị Firestore reject

**Test mobile:**
1. ✅ Mở `/admin` trên iPhone Safari → hiện MobileWarning
2. ✅ Hướng dẫn "Trang web cho máy tính" rõ ràng
3. ✅ Bấm "Vẫn xem trên mobile" → vẫn truy cập được

**Test edge cases:**
1. ✅ Admin có 0 user/violation → empty state hiển thị thân thiện
2. ✅ Mất mạng giữa lúc fetch → error state có nút "Thử lại"
3. ✅ Loading 1000+ users → pagination giới hạn 50 → không chậm

### Firebase Verification
- Firestore Console: kiểm tra `users/{uid}.role = "admin"`
- Rules Playground: test với UID của admin và user thường
- Quota: monitor Firestore reads để tránh vượt free tier khi pagination

---

## Lưu ý quan trọng cho Agent

- **KHÔNG** xóa hoặc thay đổi tính năng người dùng hiện có
- **KHÔNG** dùng emoji trong UI admin — dùng SVG `lucide-react`
- **PHẢI** test pagination với data nhiều (tạo 100 users test)
- **PHẢI** deploy firestore.rules TRƯỚC khi test admin functions
- **PHẢI** xử lý case `loading` và `user === null` trong AdminGuard
- Tất cả text UI bằng tiếng Việt có dấu
- Tuân thủ design system: primary `#22C55E`, border-radius 12-16px

---

## Cải tiến tương lai (giai đoạn 2)

- Export CSV/Excel cho user list, violations, scans
- Audit log (lưu lịch sử hành động admin)
- Bulk actions (đổi role nhiều user cùng lúc)
- Email notification khi có violation mới
- Real-time updates với Firestore onSnapshot
