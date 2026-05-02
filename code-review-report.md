# Code Review Report — EcoSort

**Ngày:** 2026-05-02
**Phạm vi:** `ecosort-web/{app,components,services,hooks,store,utils}` (bỏ qua `node_modules/`)
**Reviewer:** code-reviewer agent
**Verdict:** **FAIL_WITH_FIXES** — có 3 lỗi Critical và nhiều High làm hỏng UX/data integrity, nên fix trước khi release.

---

## 🔴 CRITICAL

### C1. Camera stream race condition khi đổi `facingMode` liên tục — leak MediaStream
- **File:** `ecosort-web/components/scan/CameraView.tsx:72-81` kết hợp với `startCamera` ở dòng 29-70.
- **Bug:** `startCamera()` là `async` nên giữa lúc `await getUserMedia` đang chờ và lúc cleanup function của `useEffect` chạy (do `facingMode` đổi), `streamRef.current` có thể bị overwrite. Cleanup chạy → stop track cũ → `await` resolve → gán stream mới vào `streamRef`. Nhưng nếu user spam toggle 3-4 lần, hai promise có thể overlap khiến `videoRef.srcObject` được gán stream đã unmount.
- **Repro:** Bấm "Chuyển camera" liên tục thật nhanh trên iOS Safari → đôi khi đèn camera vẫn ON sau khi đóng modal.
- **Fix:** Dùng cờ `cancelled` trong cùng effect:
```tsx
useEffect(() => {
  let cancelled = false;
  let localStream: MediaStream | null = null;
  (async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode, width: { ideal: 1280 }, height: { ideal: 720 } } });
      if (cancelled) { stream.getTracks().forEach(t => t.stop()); return; }
      localStream = stream;
      streamRef.current = stream;
      // ... gán videoRef
    } catch (err) { /* handle */ }
  })();
  return () => {
    cancelled = true;
    localStream?.getTracks().forEach(t => t.stop());
    streamRef.current = null;
    setIsStreaming(false);
  };
}, [facingMode]);
```

### C2. `lastVisible` cursor stale trong `getAllUsers` paginate
- **File:** `ecosort-web/app/admin/users/page.tsx:29-64`
- **Bug:** `fetchUsers` `useCallback` deps `[lastVisible, searchQuery, filterRole]`. Khi user "Load more": gọi `fetchUsers(false)` đọc `lastVisible` từ closure. Sau đó `setLastVisible(...)` cập nhật → `fetchUsers` recreate → effect deps `[filterRole]` đã `eslint-disable-next-line` không re-run, nhưng nếu user search lại bằng nút trong cùng tick, `lastVisible` chưa null → query bị `startAfter` cursor cũ → trả về kết quả từ vị trí giữa thay vì đầu.
- **Fix:** Dùng `useRef` để giữ cursor, không đưa vào dep:
```tsx
const lastVisibleRef = useRef<QueryDocumentSnapshot | null>(null);
const fetchUsers = useCallback(async (reset = true) => {
  const cursor = reset ? null : lastVisibleRef.current;
  // ...
  lastVisibleRef.current = result.lastVisible;
}, [searchQuery, filterRole]);
```

### C3. Double-credit points: Firestore + local đếm song song khi vừa offline-scan vừa login
- **File:** `ecosort-web/services/scanHistoryService.ts:225-231` và `app/profile/page.tsx:125-126`
- **Bug:** `addScanItem` khi user logged-in: `increment(totalPoints, 10)` Firestore. `profile/page.tsx`: `localPoints = scanHistory.length * 10`, `totalPoints = firebasePoints !== null ? firebasePoints : localPoints`. Vấn đề: scan offline → ghi local → login → Firebase chưa có scan offline → `firebasePoints` chỉ tính scan online → user mất điểm offline. Ngược lại, một số scan có thể bị tính 2 lần nếu sync replay khi mạng phục hồi (Firebase SDK có offline queue).
- **Fix:** Single source of truth: nếu logged-in → đọc `firebasePoints` only; lúc login lần đầu, migrate `scanHistory` local → Firestore (one-shot, dedup theo `id`).

---

## 🟠 HIGH

### H1. Topic guard chặn câu có HARD_BLOCK kể cả khi câu là môi trường
- **File:** `ecosort-web/utils/chatGuard.ts:117-128`
- **Bug:** "Hard block luôn thắng" nghĩa là *"Pin rò rỉ là rác nguy hại không?"* — câu hợp lệ — sẽ bị reject vì `'pin'` (HARD_BLOCK?). Kiểm tra: `'pin'` KHÔNG có trong HARD_BLOCK (chỉ có ở TOPIC), nên OK. Nhưng `'súng'` HARD_BLOCK → câu *"Súng nước nhựa cũ phân loại sao?"* bị chặn dù có topic phrase `'nhựa'`.
- **Fix:** Cho HARD_BLOCK chỉ là cụm đa-từ rõ ràng (`'súng đạn'`, `'mua súng'`), hoặc cho topic phrase mạnh override.

### H2. `parseJsonResponse` regex match code-block không-greedy gãy với JSON chứa ` ``` `
- **File:** `ecosort-web/services/geminiService.ts:23-33`
- **Bug:** Regex `\`\`\`(?:json)?\s*([\s\S]*?)\`\`\`` non-greedy. Nếu Gemini trả `recycle_tips: "Dùng ``` để code block"`, parse cắt giữa chừng → JSON.parse throw. Hiện hi hữu nhưng có thật.
- **Fix:** Greedy `[\s\S]*` + tìm cặp brace cuối cùng:
```ts
const m = jsonStr.match(/```(?:json)?\s*([\s\S]*)\s*```/);
if (m) jsonStr = m[1];
```

### H3. Anonymous user tạo doc Firestore "mồ côi" thiếu fields
- **File:** `ecosort-web/services/scanHistoryService.ts:225-231` + `hooks/useAuth.ts:22-23`
- **Bug:** `useAuth` chỉ tạo doc cho user `!isAnonymous`. Nhưng `addScanItem` chạy cho **mọi** `auth.currentUser` (kể cả anonymous), `setDoc(merge:true)` với chỉ 3 field → tạo doc thiếu `displayName`, `email`, `role`, `createdAt`. Doc này lọt vào leaderboard/admin user list nhưng hiển thị `'Ẩn danh'` không có context.
- **Fix:** `if (user && !user.isAnonymous) { ... }` ở dòng 209.

### H4. `searchEmail` ở admin chỉ filter trong page hiện tại — không tìm thấy user ở page sau
- **File:** `ecosort-web/services/adminService.ts:152-160`
- **Bug:** `getDocs` lấy 50 user → filter client-side. User cần ở page 3 không bao giờ tìm thấy.
- **Fix:** Disable Load More khi đang search; UI hiển thị warning "chỉ tìm trong 50 user gần nhất". Hoặc tích hợp full-text search.

### H5. Race condition double-submit nút "Chụp" trong quick-scan
- **File:** `ecosort-web/components/scan/CameraView.tsx:83-105` + `hooks/useGeminiScan.ts:23-56`
- **Bug:** Nút disabled `!isStreaming` chỉ chặn khi camera chưa stream. Sau khi capture, ảnh đi qua `onCapture` async; user có thể tap thêm lần nữa trước khi `setIsScanning(true)` propagate → 2 request `/api/analyze` đồng thời. Trong `useGeminiScan` không guard `isScanning` đầu hàm.
- **Fix:**
```ts
const analyzeWaste = useCallback(async (base64, uri) => {
  if (useScanStore.getState().isScanning) return null;
  // ...
}, []);
```
Đồng thời trong `CameraView.capturePhoto`: `disabled={!isStreaming || hasCapturedOnce}`.

### H6. `ViolationReportModal` cleanup blob URL không revoke đúng khi user xóa rồi chọn lại
- **File:** `ecosort-web/components/map/ViolationReportModal.tsx:63-68`
- **Bug:** `useEffect(() => () => previews.forEach(URL.revokeObjectURL), [])` deps rỗng (eslint-disabled). Lúc cleanup chạy ở unmount, closure `previews` là **giá trị tại mount** = `[]`. Nếu user thêm 3 ảnh rồi đóng modal đột ngột (vd back navigation), ba blob URL không bao giờ được revoke. Memory leak.
- **Fix:** Track qua ref:
```ts
const previewsRef = useRef<string[]>([]);
useEffect(() => { previewsRef.current = previews; }, [previews]);
useEffect(() => () => previewsRef.current.forEach(URL.revokeObjectURL), []);
```

### H7. `isRecentArticle` mất tin RSS mới do clock skew
- **File:** `ecosort-web/utils/rssHelpers.ts:7-16`
- **Bug:** `diffDays >= 0` — nếu RSS server time đi nhanh hơn server EcoSort vài giây/phút, tin vừa publish có `diffDays = -0.001` → bị filter out.
- **Fix:** `diffDays >= -1 && diffDays <= MAX_ARTICLE_AGE_DAYS`.

### H8. Marker render với `lat=0, lng=0` (legacy/missing data) hiển thị giữa Đại Tây Dương
- **File:** `ecosort-web/components/map/MapView.tsx:167-170`, `services/violationService.ts:144-145`
- **Bug:** `docToViolation` fallback `lat: 0`, `lng: 0` nếu doc thiếu field. Marker render ở (0,0).
- **Fix:** Filter trước khi map: `violations.filter(v => v.lat && v.lng && Math.abs(v.lat) <= 90 && Math.abs(v.lng) <= 180)`.

### H9. `categoryCounts` mất count nếu RSS source set category không nằm trong record
- **File:** `ecosort-web/hooks/useKnowledge.ts:92-108`
- **Bug:** `if (counts[article.category] !== undefined)` — silent skip article có category lạ. Tổng `'all' = articles.length` nhưng tổng các category cụ thể `< all` → user thấy badge sai số.
- **Fix:** Thêm bucket `'other'` hoặc warn console khi gặp category không tồn tại.

### H10. `extractImageUrl` reject URL hợp lệ không bắt đầu bằng `http`
- **File:** `ecosort-web/utils/rssHelpers.ts:56-58`
- **Bug:** Một số feed dùng `//cdn.../img.jpg` (protocol-relative) hoặc relative path → bị reject hết → bài viết mất hình.
- **Fix:**
```ts
if (url && typeof url === 'string') {
  if (url.startsWith('//')) return `https:${url}`;
  if (url.startsWith('http')) return url;
}
```

---

## 🟡 MEDIUM

### M1. `localStorage` không guard SSR
- **File:** `ecosort-web/utils/chatGuard.ts:139-162`, `services/pointsService.ts:30-33,55-56`, `services/violationService.ts:194,206,215`, `services/settingsService.ts:11-31`
- **Bug:** Gọi `localStorage` không có `typeof window !== 'undefined'`. Mặc dù caller là `'use client'`, nếu vô tình import vào server component sẽ crash build.
- **Fix:** Wrap đầu function: `if (typeof window === 'undefined') return defaultValue;`

### M2. Rate limit chỉ ở client — server không enforce
- **File:** `ecosort-web/app/api/chat/route.ts`, `utils/chatGuard.ts:139-162`
- **Bug:** `recordMessage` ghi localStorage. User mở 3 tab hoặc clear storage → bypass dễ dàng. Server `/api/chat` không có rate limit theo IP/cookie.
- **Fix:** Thêm rate limiter ở server (in-memory LRU theo `request.headers.get('x-forwarded-for')` cho Edge runtime).

### M3. `viewport.userScalable: false` vi phạm WCAG 1.4.4 — chính CLAUDE.md đã cấm
- **File:** `ecosort-web/app/layout.tsx:29-35`
- **Bug:** CLAUDE.md ghi rõ "Anti-Pattern: `userScalable: false` violates WCAG 1.4.4 — always allow zoom". Code lại đặt `false`.
- **Fix:**
```tsx
export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: "#22C55E",
};
```

### M4. `parseJsonResponse` không validate kiểu của `handling_steps`/`examples`
- **File:** `ecosort-web/services/geminiService.ts:36-91`
- **Bug:** Sau parse, `handling_steps` được trust là array. Nếu Gemini trả `"step1, step2"` (string), `lastResult.handling_steps.map(...)` ở `app/scan/result/page.tsx:127` sẽ throw runtime.
- **Fix:** Validate: `if (result.handling_steps && !Array.isArray(result.handling_steps)) result.handling_steps = undefined;`

### M5. `toLocaleString('vi-VN')` không truyền `timeZone` → hydration mismatch
- **File:** Nhiều: `services/rssService.ts:95`, `app/profile/page.tsx:544,575`, `app/admin/users/page.tsx:97-101`, `app/scan/result/page.tsx`, `app/tin-tuc/page.tsx:86`
- **Bug:** Server (Linux UTC) format khác client (GMT+7) → SSR HTML không khớp client render → hydration warning + nhảy số.
- **Fix:** `{ timeZone: 'Asia/Ho_Chi_Minh' }` rõ ràng, hoặc render date sau `useEffect` với `suppressHydrationWarning`.

### M6. `requestGPS` callback setState trên unmounted modal
- **File:** `ecosort-web/components/map/ViolationReportModal.tsx:36-49`
- **Bug:** GPS callback chạy 5-15s sau. Nếu modal đóng giữa chừng, `setGpsLat/Lng/Loading` chạy trên unmounted → React warning.
- **Fix:** Track `isOpenRef.current = isOpen` và check trong callback.

### M7. Leaflet icons hardcode CDN — broken offline
- **File:** `ecosort-web/components/map/MapView.tsx:11-16`
- **Bug:** PWA cài offline → CDN `cdnjs.cloudflare.com` không reachable → fallback marker. Thực tế chỉ dùng `CircleMarker` nên không thấy ngay, nhưng nếu sau này dùng `Marker` mặc định sẽ hỏng.
- **Fix:** Bundle local: `import iconUrl from 'leaflet/dist/images/marker-icon.png'`.

### M8. `getViolationsNearby` không bắt error khi Firestore thiếu index
- **File:** `ecosort-web/services/violationService.ts:158-187`
- **Bug:** Query với 2 range filter trên `lat` cần index. Nếu chưa tạo, Firestore throw → caller chỉ `console.error` → user thấy map trống không hiểu lý do.
- **Fix:** Bọc try-catch, return mảng rỗng + log clear instruction tạo index.

### M9. `useKnowledge.loadRSS(true)` clear cache 2 lần
- **File:** `ecosort-web/hooks/useKnowledge.ts:23-27` + `services/rssService.ts:128-130`
- **Bug:** Hook clear → fetchRSSNews(true) cũng clear. Redundant nhưng không lỗi.
- **Fix:** Bỏ clear ở hook, để `fetchRSSNews` tự xử lý.

### M10. `signInWithPopup` failure không hiển thị UI cho user
- **File:** `ecosort-web/hooks/useAuth.ts:78-84`
- **Bug:** Popup blocked / cancelled → chỉ `console.error` → user click nút mà không thấy gì.
- **Fix:** Trả về error code, hiển thị toast trong UI.

### M11. RSS dedup không normalize URL có UTM tracking
- **File:** `ecosort-web/app/api/rss/route.ts:97-102`
- **Bug:** Cùng bài viết nhưng `?utm_source=rss` khác nhau giữa các source → bị dup.
- **Fix:** Normalize: bỏ `utm_*`, `fbclid`, `gclid` trước khi check `seenLinks`.

### M12. Gallery upload không validate size/type
- **File:** `ecosort-web/app/scan/page.tsx:85-98` + `components/scan/CameraView.tsx:345-361`
- **Bug:** User chọn file 50MB hoặc PDF → `FileReader.readAsDataURL` chạy hết → base64 cực lớn → Gemini reject hoặc OOM browser.
- **Fix:** Đầu handler:
```ts
if (!file.type.startsWith('image/')) { setError('Chỉ chấp nhận ảnh'); return; }
if (file.size > 10 * 1024 * 1024) { setError('Ảnh > 10MB'); return; }
```

---

## 🟢 LOW

### L1. `getRelativeTime` mix tiếng Anh/Việt
- **File:** `ecosort-web/services/rssService.ts:90-95`
- **Bug:** Returns `'Just now'`, `'min ago'`, `'h ago'`, `'days ago'`, `'yesterday'` trong UI tiếng Việt.
- **Fix:** Đổi sang `'Vừa xong'`, `'phút trước'`, `'giờ trước'`, `'hôm qua'`, `'ngày trước'`.

### L2. `formatCO2Value(0)` trả `'< 0.01'` thay vì `'0.00'`
- **File:** `ecosort-web/utils/formatters.ts:21-24`
- **Fix:** `if (kg === 0) return '0.00';` trước check `< 0.01`.

### L3. Chatbot drawer thiếu `role="dialog"`, focus trap, Escape handler
- **File:** `ecosort-web/components/chat/GreenChatbot.tsx:122-153`
- **Bug:** Drawer chỉ `<div className="fixed inset-0 z-40">`, không phải dialog ARIA. Keyboard user Tab thoát ra background. Không Escape close (chỉ click outside).
- **Fix:** Thêm `role="dialog"`, `aria-modal="true"`, `useEffect` listen Escape (copy `RSSArticleModal` pattern).

### L4. `quickScan` 2 source of truth (Zustand + localStorage)
- **File:** `ecosort-web/app/profile/page.tsx:110-111` + `services/settingsService.ts`
- **Bug:** `useState(() => getSettings().quickScan)` đọc localStorage; Zustand store có riêng. Toggle update cả hai → nếu một bên fail, lệch.
- **Fix:** Single source: dùng Zustand persist middleware.

### L5. `console.log` ở production (`pointsService.ts:36`)
- **File:** `ecosort-web/services/pointsService.ts:36`
- **Bug:** Spam log production console.
- **Fix:** Bọc `if (process.env.NODE_ENV !== 'production')` hoặc dùng debug lib.

### L6. `RecenterMap` so sánh tham chiếu nội dung mảng — fragile
- **File:** `ecosort-web/components/map/MapView.tsx:48-60`
- **Bug:** `prevCenter.current = center` lưu reference. Hiện parent tạo array mới mỗi render nên OK; nhưng nếu refactor sang reused mutable array sẽ hỏng silently.
- **Fix:** Lưu giá trị `[number, number]` copy: `prevCenter.current = [...center]`.

### L7. `MapView` không filter violation có lat/lng invalid trước map (overlap H8)
- Đã liệt kê ở H8.

### L8. `extractImageUrl` không log warning khi không tìm được image
- **File:** `ecosort-web/utils/rssHelpers.ts:44-60`
- **Fix:** `console.warn('[RSS] no image for', item.link)` trong dev mode để dễ debug.

### L9. `clearScanHistory` warn server-side logic nhưng không xóa Firestore
- **File:** `ecosort-web/services/scanHistoryService.ts:283-300`
- **Bug:** Comment thừa nhận "Full clear requires server-side logic in Firestore, local cleared." User UI nói "Xóa toàn bộ lịch sử" nhưng thực ra chỉ xóa local — Firebase data vẫn còn.
- **Fix:** Hoặc implement chunked batch delete client-side, hoặc đổi UI: "Xóa lịch sử trên thiết bị này".

### L10. `useAuth` set `displayName` cho user Google nhưng không update `email` field nếu user đổi email
- **File:** `ecosort-web/hooks/useAuth.ts:53-58`
- **Bug:** Khi doc đã tồn tại, chỉ update `displayName`, `photoURL`, `lastActive`. Nếu user đổi email Google, `email` field outdated.
- **Fix:** Thêm `email: currentUser.email` vào merge update.

---

## Tổng kết

| Severity | Số lượng |
|----------|----------|
| 🔴 Critical | 3 |
| 🟠 High | 10 |
| 🟡 Medium | 12 |
| 🟢 Low | 10 |
| **Tổng** | **35** |

## Verdict

**FAIL_WITH_FIXES** — codebase functional nhưng 3 Critical (camera leak, admin pagination cursor, double-credit points) ảnh hưởng UX và data integrity ở mức không chấp nhận release. 10 High làm giảm chất lượng AI/Auth/RSS.

### Khuyến nghị thứ tự fix
1. **C1, C2, C3** — block release.
2. **H1–H5** — chatbot/Gemini/double-submit ảnh hưởng trực tiếp người dùng cuối.
3. **M3** — `userScalable: false` vi phạm WCAG, không tương thích với chính CLAUDE.md của project.
4. **H6–H10, M-series** — fix trong sprint kế tiếp.
5. **L-series** — đưa vào tech-debt-tracker.

### Khuyến nghị chung (không gắn issue cụ thể)
- Chuẩn hoá toàn bộ `toLocaleString` về `Asia/Ho_Chi_Minh` để tránh hydration mismatch.
- Server-side rate-limit cho `/api/chat` và `/api/analyze` (chống abuse Gemini quota).
- Migrate `scanHistoryService` sang dùng `IndexedDB` thay vì localStorage để tránh quota 5MB.
- Bổ sung integration test cho luồng quét → save → revisit (hiện chỉ có unit test).
