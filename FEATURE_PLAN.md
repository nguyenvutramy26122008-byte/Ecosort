# FEATURE_PLAN.md — EcoSort Next Phase

**Mục đích**: Đề xuất tính năng mới và cải tiến sau khi hoàn thành bug fix & security hardening.
**Ngày tạo**: 2026-05-02
**Tác giả**: Lương Hải Anh × Claude

> Đây là danh sách **đề xuất để review** — không phải commit to implement.
> Mỗi mục có mô tả rõ: làm gì, tại sao, độ phức tạp.

---

## Tóm tắt theo độ ưu tiên

| Ưu tiên | Tính năng | Lý do |
|---|---|---|
| 🔴 Cao | Offline scan (Service Worker) | PWA chưa hoạt động offline |
| 🔴 Cao | Barcode scanner | Scan vỏ hộp → biết cách phân loại |
| 🟡 Trung | Badges & Streaks | Tăng retention, user quay lại mỗi ngày |
| 🟡 Trung | Lịch thu gom rác Hải Phòng | Tính năng thực tế nhất cho user |
| 🟡 Trung | Chia sẻ kết quả quét | Lan truyền app qua mạng xã hội |
| 🟢 Thấp | Dark mode | Nice-to-have, không ảnh hưởng retention |
| 🟢 Thấp | Export báo cáo PDF | Dành cho user nặng, không phải đại trà |
| 🟢 Thấp | Admin analytics nâng cao | Hữu ích khi có >100 users |

---

## 🔴 NHÓM A — Ưu tiên cao (nên làm sprint tiếp theo)

---

### A1 — Offline Scan (PWA hoạt động không có mạng)

**Tính năng làm gì?**
Khi người dùng không có internet (ở khu dân cư thiếu sóng, khu công nghiệp...), app vẫn cho phép chụp ảnh. Khi có mạng trở lại, app tự động gửi ảnh lên phân loại và cập nhật kết quả + điểm.

**Tại sao quan trọng?**
EcoSort là PWA nhưng hiện tại 100% phụ thuộc mạng — camera scan không hoạt động nếu mất internet. Đây là điểm yếu lớn của PWA so với app native.

**Cách implement (gợi ý):**
- Dùng `next-pwa` hoặc custom Service Worker để cache shell app
- Lưu ảnh chưa gửi vào `IndexedDB` (không phải localStorage — ảnh quá lớn)
- Background sync khi mạng trở lại (`sync` event trong Service Worker)
- Hiển thị badge "Đang chờ kết nối" trên kết quả tạm

**Độ phức tạp**: 🔴 Cao — cần viết Service Worker, test nhiều edge case (offline → online, app đóng → mở lại)

**Files cần chạm vào:**
- `public/sw.js` (mới)
- `app/scan/page.tsx`
- `store/scanStore.ts` (thêm `pendingScans`)

---

### A2 — Barcode Scanner (quét mã vạch sản phẩm)

**Tính năng làm gì?**
Người dùng quét mã vạch (barcode/QR) trên vỏ hộp, chai nhựa, hộp giấy → app tra cứu loại vật liệu → hiển thị cách phân loại đúng (tái chế/hữu cơ/nguy hại...).

**Ví dụ**: Quét mã vạch chai nước Lavie → "Nhựa PET - Bỏ thùng tái chế màu vàng"

**Tại sao quan trọng?**
Camera AI hiện tại đôi khi nhầm vật liệu (ví dụ nhựa trong suốt vs nhựa đục). Barcode cho kết quả chính xác 100% với sản phẩm có mã vạch chuẩn.

**Cách implement (gợi ý):**
- Dùng thư viện `@zxing/library` (miễn phí, chạy client-side, không cần API)
- Kết hợp với Open Food Facts API (miễn phí) để tra vật liệu theo barcode
- Hoặc: build database nhỏ cho 50 sản phẩm phổ biến ở Việt Nam

**Độ phức tạp**: 🟡 Trung — thư viện barcode đã có sẵn, cần xây database/API

**Files cần chạm vào:**
- `components/scan/BarcodeScanner.tsx` (mới)
- `app/scan/page.tsx` (thêm tab "Quét mã vạch")
- `services/barcodeService.ts` (mới)

---

### A3 — Lịch thu gom rác Hải Phòng

**Tính năng làm gì?**
Hiển thị lịch thu gom rác theo quận/phường của Hải Phòng. User chọn phường → app nhắc "Ngày mai thu gom rác tái chế — nhớ để ra trước cổng trước 6h sáng".

**Tại sao quan trọng?**
Đây là tính năng **thực tế nhất** — giải quyết vấn đề người dân hay quên ngày thu gom, đặc biệt với rác phân loại (tái chế thu khác ngày với rác thường). EcoSort sẽ không còn chỉ là "app phân loại rác" mà là "trợ lý quản lý rác tại nhà".

**Cách implement (gợi ý):**
- Nhập data lịch thu gom thủ công vào file JSON (`constants/wasteSchedule.ts`)
- Dùng Notification API của browser để push nhắc nhở (khi user cho phép)
- Cho user lưu phường vào `settingsService`

**Độ phức tạp**: 🟡 Trung — phần khó nhất là thu thập data lịch chính xác từ UBND Hải Phòng

**Files cần chạm vào:**
- `constants/wasteSchedule.ts` (mới)
- `services/scheduleService.ts` (mới)
- `app/schedule/page.tsx` (mới, hoặc tích hợp vào Profile)

---

## 🟡 NHÓM B — Ưu tiên trung (làm sau nhóm A)

---

### B1 — Badges & Daily Streaks (Gamification++)

**Tính năng làm gì?**
- **Streaks**: Quét rác liên tiếp N ngày → nhận badge đặc biệt + điểm thưởng
  - 🔥 3 ngày liên tiếp → "Người mới" (50 điểm)
  - 🔥🔥 7 ngày → "Chiến sĩ xanh" (200 điểm)
  - 🔥🔥🔥 30 ngày → "Người bảo vệ môi trường" (1000 điểm)
- **Badges thành tích**: "Đã phân loại 100 rác tái chế", "Tiết kiệm 10kg CO2", "Báo cáo 5 vi phạm"
- **Thử thách tuần**: "Tuần này: quét 10 rác nhựa → nhận 300 điểm"

**Tại sao quan trọng?**
App hiện có điểm và leaderboard nhưng thiếu **lý do để quay lại mỗi ngày**. Streak + badge là cơ chế retention kinh điển (Duolingo, Strava). User có động lực mở app hàng ngày thay vì chỉ khi cần.

**Cách implement (gợi ý):**
- Lưu `lastScanDate` + `currentStreak` vào Firestore `users/{uid}`
- Tính streak trong `scanHistoryService.ts` mỗi lần scan thành công
- Badge lưu vào `users/{uid}/badges` subcollection

**Độ phức tạp**: 🟡 Trung — logic streak đơn giản, phần khó là UI badges + timezone Vietnam

**Files cần chạm vào:**
- `services/scanHistoryService.ts`
- `app/profile/page.tsx`
- `app/rewards/page.tsx`
- `components/ui/BadgeCard.tsx` (mới)

---

### B2 — Chia sẻ kết quả quét (Social Sharing)

**Tính năng làm gì?**
Sau khi quét rác, user có thể nhấn "Chia sẻ" → tạo ảnh đẹp (canvas) với kết quả phân loại + điểm kiếm được + stats CO2 → chia sẻ lên Facebook/Zalo/TikTok.

**Ví dụ ảnh chia sẻ:**
```
🌿 EcoSort — Vừa phân loại rác!
📦 Chai nhựa PET → ♻️ Tái chế
🌍 Tiết kiệm 0.15 kg CO2
⭐ +20 điểm | Tổng: 450 điểm
ecosort-haiphong.netlify.app
```

**Tại sao quan trọng?**
Mỗi lần chia sẻ = 1 lần marketing miễn phí. User bạn bè thấy → tò mò → tải app. Đây là kênh tăng trưởng organic hiệu quả nhất cho app không có ngân sách quảng cáo.

**Cách implement (gợi ý):**
- Dùng `html2canvas` để render kết quả quét thành ảnh PNG
- Web Share API (`navigator.share`) để gọi sheet chia sẻ native
- Fallback: download ảnh về máy nếu browser không hỗ trợ

**Độ phức tạp**: 🟢 Thấp-Trung — Web Share API đơn giản, `html2canvas` đôi khi khó với Tailwind

**Files cần chạm vào:**
- `components/scan/WasteResultCard.tsx` (thêm nút Share)
- `utils/shareCard.ts` (mới — tạo canvas)

---

### B3 — Community Challenges (Thử thách cộng đồng)

**Tính năng làm gì?**
Admin tạo thử thách theo tuần/tháng cho cả cộng đồng EcoSort:
- **Thử thách tháng 5**: "Cộng đồng phân loại 1.000 rác nhựa → mọi người nhận badge đặc biệt"
- **Thử thách cá nhân**: "Quét 20 rác tuần này → nhận 500 điểm"
- **Team challenge**: Nhóm bạn cùng hoàn thành mục tiêu

**Tại sao quan trọng?**
Tạo cảm giác "cùng nhau" thay vì chỉ thi đua cá nhân. Phù hợp với văn hóa Việt Nam (cộng đồng, tập thể). Admin có công cụ để tạo campaign giáo dục môi trường.

**Cách implement (gợi ý):**
- Firestore collection `challenges/{challengeId}` với `startDate`, `endDate`, `targetType`, `targetCount`
- Admin tạo challenge qua `/admin` dashboard
- User xem + join challenge trong `app/rewards/page.tsx`

**Độ phức tạp**: 🔴 Cao — cần thiết kế data model cẩn thận, nhiều edge case (challenge hết hạn, user join muộn)

---

### B4 — AI Correction Feedback (Cải thiện độ chính xác AI)

**Tính năng làm gì?**
Sau khi xem kết quả phân loại, user có thể nhấn "Kết quả này sai" và chọn loại đúng. Dữ liệu này được lưu lại để:
1. Cải thiện prompt Gemini
2. Admin xem báo cáo "10 vật thể AI hay nhầm nhất"
3. Về sau: fine-tune model

**Tại sao quan trọng?**
Gemini đôi khi phân loại sai (nhựa khó → AI gọi là tái chế dù thực ra là rác thường). Thu thập feedback giúp cải thiện chất lượng theo thời gian mà không cần team AI riêng.

**Cách implement (gợi ý):**
- Thêm nút "Sai rồi! →" vào `WasteResultCard`
- Lưu vào Firestore `corrections/{correctionId}` với `originalCategory`, `correctedCategory`, `imageUrl`
- Admin xem báo cáo trong `/admin` dashboard

**Độ phức tạp**: 🟢 Thấp — phần UI và Firestore đơn giản, phần khó là dùng data này như thế nào

---

## 🟢 NHÓM C — Ưu tiên thấp (backlog, làm khi có thời gian)

---

### C1 — Dark Mode

**Tính năng làm gì?**
Toggle giữa Light mode (hiện tại) và Dark mode (nền tối, chữ sáng). Nhớ preference của user.

**Tại sao**: Nhiều user dùng dark mode trên điện thoại. Không ảnh hưởng retention nhưng là UX polish.

**Cách implement**: Tailwind `dark:` variants + `settingsService.ts` lưu preference + CSS variable cho colors

**Độ phức tạp**: 🟡 Trung — phải check lại toàn bộ màu sắc không hard-code

---

### C2 — Export Báo cáo Cá nhân (PDF/PNG)

**Tính năng làm gì?**
User xem trang Profile → nhấn "Xuất báo cáo tháng 4" → nhận PDF đẹp với:
- Số rác đã phân loại theo loại (biểu đồ tròn)
- Tổng CO2 tiết kiệm
- So sánh với tháng trước
- Điểm thưởng đã kiếm

**Tại sao**: Dành cho user "nặng" muốn track tiến trình. Cũng có thể dùng để show với gia đình, cơ quan.

**Cách implement**: `jsPDF` + `recharts` export to canvas

**Độ phức tạp**: 🔴 Cao — PDF generation phức tạp, font tiếng Việt trong PDF là vấn đề

---

### C3 — Admin Analytics Dashboard (Biểu đồ thống kê nâng cao)

**Tính năng làm gì?**
Trang `/admin` hiện chỉ có bảng danh sách. Thêm:
- Biểu đồ số scan/ngày (30 ngày qua)
- Phân bố loại rác (tái chế/hữu cơ/nguy hại...) trong tuần
- Top 10 user tích cực nhất
- Bản đồ heat map vi phạm theo khu vực

**Tại sao**: Khi app có >100 user, admin cần data để ra quyết định (tạo thử thách, cải thiện nội dung giáo dục).

**Độ phức tạp**: 🟡 Trung — Recharts đã có trong project, phần khó là Firestore aggregation query

---

### C4 — Notification hàng ngày (Web Push)

**Tính năng làm gì?**
User opt-in nhận thông báo push:
- 7h sáng: "Hôm nay là ngày thu gom rác tái chế ở phường bạn!"
- 8h tối: "Bạn chưa quét rác hôm nay — duy trì streak 5 ngày của mình nhé!"
- Khi có bài báo mới: "Tin tức môi trường mới từ VnExpress"

**Tại sao**: Push notification là kênh re-engagement hiệu quả nhất của mobile. Nhưng cần làm đúng, sai thì user tắt notification ngay.

**Cách implement**: Firebase Cloud Messaging (FCM) + Service Worker

**Độ phức tạp**: 🔴 Cao — FCM + Service Worker phức tạp, iOS PWA push notification còn hạn chế

---

### C5 — Đa ngôn ngữ (Tiếng Anh)

**Tính năng làm gì?**
Thêm nút chuyển ngôn ngữ Việt/English. Toàn bộ UI hiển thị tiếng Anh khi chọn.

**Tại sao**: Dành cho người nước ngoài sống ở Hải Phòng (có cộng đồng expat tại KCN). Tăng reach.

**Lưu ý quan trọng**: Project hiện **không có i18n library**. Implement đúng cách cần `next-intl` + đổi tất cả string trong app → effort rất lớn.

**Độ phức tạp**: 🔴 Rất cao — không nên làm trừ khi có yêu cầu rõ ràng từ user thực tế

---

## Thứ tự đề xuất thực thi

```
Sprint 1 (2 tuần):
  A2 — Barcode scanner       (impactful, không quá phức tạp)
  B2 — Share kết quả quét   (marketing, ít code)

Sprint 2 (2 tuần):
  A3 — Lịch thu gom rác      (thực tế nhất)
  B1 — Badges & Streaks      (retention)

Sprint 3 (3 tuần):
  A1 — Offline scan           (kỹ thuật khó, để sau khi team quen codebase)
  B4 — AI Correction feedback (data flywheel)

Backlog:
  B3 — Community challenges
  C1 — Dark mode
  C2 — Export PDF
  C3 — Admin analytics
  C4 — Push notifications
  C5 — Đa ngôn ngữ (chỉ khi có demand thực sự)
```

---

## Câu hỏi cần quyết định

1. **A3 (Lịch thu gom)**: Có thể lấy được lịch chính xác từ UBND Hải Phòng không? Có file PDF/Excel không?
2. **B1 (Streaks)**: Muốn làm streak đơn giản (scan mỗi ngày) hay phức tạp hơn (thử thách theo loại rác)?
3. **A2 (Barcode)**: Ưu tiên quét nhanh bằng ZXing (client-only, không cần API) hay muốn dữ liệu sản phẩm phong phú hơn (cần API)?
4. **B2 (Share)**: Muốn chia sẻ dạng text + link hay tạo ảnh đẹp (cần html2canvas)?

---

*Mọi đề xuất ở đây đều cần confirm trước khi implement.*
