# FEATURE_PLAN.md — EcoSort V2 Roadmap

**Cập nhật**: 2026-05-03
**Tác giả**: Lương Hải Anh × Claude
**Trạng thái**: Đã implement xong Phase 1-5 trong codebase hiện tại. Riêng Phase 3.3 vẫn để V3 như kế hoạch gốc.

> Mỗi phase là 1 đơn vị công việc độc lập, có thể release riêng.
> Confirm phase nào → implement phase đó. Không làm trước.

## Trạng thái thực hiện

| Phase | Trạng thái |
|---|---|
| **Phase 1** | ✅ DONE |
| **Phase 2** | ✅ DONE |
| **Phase 3** | ✅ DONE |
| **Phase 4** | ✅ DONE |
| **Phase 5** | ✅ DONE |
| **Phase 3.3** | ⏳ V3 / Chưa implement theo plan |

---

## Tổng quan thay đổi

| | Trước | Sau |
|---|---|---|
| **Tab nav** | Scan · Loại rác · Bản đồ · Kiến thức · Tin tức · Thưởng · Hồ sơ | Scan · **Mẹo xanh** · Bản đồ · Kiến thức · Tin tức · Thưởng · Hồ sơ |
| **Tab Thưởng** | Leaderboard cơ bản | Điểm + Lịch sử + **Streaks** + Leaderboard thực + Share |
| **Tab Hồ sơ** | Điểm + Lịch sử + Thi đấu + Settings | Avatar + Stats tóm tắt + **QR cá nhân** + Settings |
| **Điểm** | +10 scan (chưa đồng bộ) | **+5 scan · tối đa 50 điểm/ngày** · +50 vi phạm (pending) · +điểm QR tái chế |

---

## Phase 1 — Tái cấu trúc Navigation & Tab ✅ DONE

> **Mục tiêu**: Bỏ tab "Loại rác", thêm tab "Mẹo xanh", giữ nguyên số lượng tab.
> **Effort**: ~3 ngày · **Rủi ro**: Thấp

### 1.1 — Bỏ tab "Loại rác" khỏi BottomNav

**Vấn đề**: Tab "Loại rác" trùng nội dung với tab "Kiến thức" — user bị confused khi có 2 tab giống nhau.

**Làm gì**:
- Xoá item "Loại rác" khỏi `components/layout/BottomNav.tsx`
- Route `/waste-types` và `/waste-types/[category]` **giữ nguyên** (không xoá code) — chỉ ẩn khỏi nav, vẫn dùng được qua deep link nếu cần sau này

**Files**: `components/layout/BottomNav.tsx`

---

### 1.2 — Bổ sung "Rác cồng kềnh" vào tab Kiến thức

**Vấn đề**: Tab Kiến thức hiện thiếu hướng dẫn cho rác cồng kềnh (tủ lạnh cũ, TV, sofa, xe đạp hỏng...) — đây là loại rác người dùng thường không biết xử lý thế nào.

**Nội dung bài viết cần thêm** (viết sẵn vào `constants/knowledgeData.ts`):

```
Tiêu đề: "Rác cồng kềnh — Gọi ai và bỏ ở đâu?"

Nội dung:
- Rác cồng kềnh là gì: Đồ nội thất (tủ, bàn ghế, sofa), thiết bị điện tử lớn
  (TV, tủ lạnh, máy giặt), xe đạp/xe máy hỏng, bình gas rỗng
- KHÔNG bỏ: Ra vỉa hè, vào thùng rác thường, đổ xuống kênh
- Cách xử lý đúng tại Hải Phòng:
  1. Gọi Công ty Môi trường Đô thị Hải Phòng: 0225 3745 xxx
  2. Đăng lên nhóm Facebook "Cho đồ cũ Hải Phòng" — ai cần sẽ đến lấy
  3. Liên hệ vựa ve chai lớn — họ thường thu mua hoặc lấy miễn phí
  4. Điểm tập kết rác cồng kềnh: [địa chỉ các điểm trên bản đồ EcoSort]
- Đồ điện tử cũ (điện thoại, laptop, TV): Mang đến cửa hàng điện máy —
  nhiều nơi có chương trình đổi cũ lấy mới hoặc thu hồi miễn phí
- Lưu ý: Bình gas rỗng trả lại đại lý gas, KHÔNG đập hoặc bỏ vào lửa
```

**Files**: `constants/knowledgeData.ts`

---

### 1.3 — Thêm tab "Mẹo xanh" vào BottomNav

**Làm gì**: Thêm route `/meo-xanh` và item nav tương ứng.

**Icon gợi ý**: `Sprout` (lucide-react) — lá mầm xanh, phân biệt với các tab khác.

**Files**: `components/layout/BottomNav.tsx`, tạo mới `app/meo-xanh/page.tsx`

---

## Phase 2 — Tab "Thưởng" thành Hub trung tâm ✅ DONE

> **Mục tiêu**: Gom điểm + lịch sử + streaks + leaderboard vào 1 tab duy nhất.
> **Effort**: ~5 ngày · **Rủi ro**: Trung (cần migrate UI, không mất data)

### 2.1 — Di chuyển Điểm & Lịch sử scan từ Hồ sơ sang Thưởng

**Làm gì**:
- `app/rewards/page.tsx` thêm 3 sections: **Điểm tổng** · **Streak** · **Lịch sử gần đây**
- `app/profile/page.tsx` bỏ phần điểm + lịch sử, chỉ còn: avatar, stats tóm tắt nhỏ (tổng scan, CO2), QR cá nhân, Settings

**Layout mới của Rewards tab** (từ trên xuống):
```
┌─────────────────────────────┐
│  🔥 STREAK: 7 ngày liên tiếp │  ← nổi bật nhất, đầu trang
│  [████████░░] 3 ngày nữa → badge  │
│  [Chia sẻ chuỗi] ──────────│
├─────────────────────────────┤
│  ⭐ Điểm của bạn: 450       │
│  [Lịch sử giao dịch điểm]  │
├─────────────────────────────┤
│  🏆 Bảng xếp hạng           │
│  (tab: Tuần / Tháng / Toàn thời gian) │
└─────────────────────────────┘
```

**Files**: `app/rewards/page.tsx`, `app/profile/page.tsx`

---

### 2.2 — Streaks: Thiết kế nổi bật, kích thích giữ chuỗi

**Logic streak**:
- `currentStreak`: số ngày scan liên tiếp
- `longestStreak`: kỷ lục cá nhân
- `lastScanDate`: ngày scan gần nhất (so sánh theo GMT+7)
- `streakShields`: số lượt bảo vệ còn lại trong tháng (tối đa 3, reset đầu tháng)
- `shieldsUsedThisMonth`: đếm shields đã dùng tháng này
- Lưu vào Firestore `users/{uid}`: tất cả các field trên
- Tính streak trong `scanHistoryService.ts` mỗi lần scan thành công

**Cơ chế Streak Shield (giống TikTok)**:
- Mỗi tháng user có **3 lượt bảo vệ streak** (🛡️ Shield)
- Nếu bỏ 1 ngày không scan: tự động dùng 1 shield → streak giữ nguyên
- Nếu hết shield mà bỏ ngày → streak reset về 0
- Hiển thị rõ: "🛡️ 2/3 lượt bảo vệ còn lại tháng này"
- Reset shields về 3 vào ngày 1 hàng tháng (check khi mở app)
- Nếu shield vừa được dùng: hiển thị thông báo "🛡️ Streak được bảo vệ hôm qua!"

**Milestone badge** (hiển thị progress bar tới mốc tiếp theo):

| Mốc | Badge | Điểm thưởng |
|---|---|---|
| 3 ngày | 🌱 Mầm xanh | +30 |
| 7 ngày | 🌿 Người quen việc | +70 |
| 14 ngày | 🌳 Chiến sĩ xanh | +140 |
| 30 ngày | 🏆 Người bảo vệ môi trường | +300 |
| 100 ngày | 🌍 Anh hùng xanh | **+100** |
| 200 ngày | 🔥 Huyền thoại xanh | **+200** |
| 300 ngày | 👑 Vua tái chế | **+300** |
| 365 ngày | 🌏 Chiến binh Trái Đất | **+500** |

> Các mốc 100/200/300/365 điểm thưởng = đúng bằng số ngày (dễ nhớ, tạo kỳ vọng rõ ràng).

**UI streak** (thiết kế gợi ý):
- Card to, gradient xanh đậm → xanh lá, chiếm ~40% màn hình đầu trang
- Số ngày to, font bold, animation nhẹ khi mở app
- Hàng ngọn lửa 🔥 × `currentStreak` (tối đa hiện 7 icon, còn lại hiện số)
- Progress bar mỏng dưới: "Còn X ngày → badge 🌳"
- Nếu hôm nay **chưa scan**: hiển thị cảnh báo "⚠️ Scan hôm nay để giữ chuỗi!" + nút CTA "Quét ngay →"
- Nếu hôm nay **đã scan**: checkmark xanh + "✅ Hôm nay đã scan!"

**Files**:
- `services/scanHistoryService.ts` (thêm streak logic)
- `app/rewards/page.tsx` (streak UI)
- `components/ui/StreakCard.tsx` (mới)

---

### 2.3 — Nút "Chia sẻ chuỗi" — render ảnh đẹp

**Tính năng**: Nhấn "Chia sẻ" trong StreakCard → render ra ảnh PNG từ template có sẵn → Web Share API / download.

**Template ảnh** (1080×1080px, thiết kế sẵn trong code bằng canvas/div):
```
┌─────────────────────────────┐
│  🌿 EcoSort                 │  ← logo + tên app
│                             │
│   🔥 7 ngày liên tiếp       │  ← số lớn, bold
│   phân loại rác             │
│                             │
│   ████████████ 14 ngày →   │  ← progress bar tới milestone
│   "Chiến sĩ xanh" 🌳        │
│                             │
│   Tổng: 450⭐  |  120 lần   │  ← stats nhỏ
│   ecosort-haiphong.netlify  │  ← URL
└─────────────────────────────┘
```

**Cách implement**: Dùng `html2canvas` render div ẩn → blob → `navigator.share({ files })` hoặc download PNG.

**Files**:
- `utils/shareCard.ts` (mới — generate canvas)
- `components/ui/StreakCard.tsx`

---

### 2.4 — Leaderboard thực từ Firestore

**Vấn đề hiện tại**: Leaderboard đang query `collectionGroup(db, 'public')` — cần verify data thực tế hiển thị đúng với users có thực.

**Làm gì**:
- Kiểm tra `pointsService.ts` → đảm bảo query trả về `displayName`, `photoURL`, `totalPoints` đúng
- Thêm tabs lọc: **Tuần này** / **Tháng này** / **Mọi thời gian**
- Highlight hàng của user hiện tại (khác màu nền)
- Hiển thị rank số thứ tự + avatar thực (không phải placeholder)
- Top 3 có crown icon: 👑 🥈 🥉

**Files**: `app/rewards/page.tsx`, `services/pointsService.ts`

---

## Phase 3 — Tab "Hồ sơ" gọn lại + QR cá nhân ✅ DONE

> **Mục tiêu**: Profile chỉ còn thông tin cá nhân + QR + Settings.
> **Effort**: ~3 ngày · **Rủi ro**: Thấp

### 3.1 — Dọn dẹp Profile tab

**Bỏ**:
- Phần "Thi đấu / Xếp hạng" (đã có trong tab Thưởng)
- Phần điểm chi tiết và lịch sử scan (đã chuyển sang tab Thưởng)

**Giữ lại**:
- Avatar + tên + email
- 3 stat tóm tắt nhỏ: Tổng scan | Tổng điểm | CO2 tiết kiệm
- Nút "Mã QR của tôi" ← **MỚI**
- Settings: quickScan, thông báo, đăng xuất

**Files**: `app/profile/page.tsx`

---

### 3.2 — Mã QR cá nhân

**Mục đích**:
1. Định danh cá nhân tại điểm thu gom tái chế
2. Tình nguyện viên quét QR → cộng điểm theo số lượng đồ tái chế
3. Tương lai: tích hợp với chương trình đổi điểm lấy quà

**QR chứa gì**: Chỉ `uid` của Firebase Auth.

> ⚠️ **KHÔNG BAO GIỜ** encode email, số điện thoại, tên, hay bất kỳ PII nào vào QR. `uid` là chuỗi ngẫu nhiên không thể reverse-engineer ra thông tin cá nhân.

**Format QR data**: `ecosort://user/{uid}` (deep link scheme)

**UI flow**:
```
Profile → [Mã QR của tôi] → Modal/Sheet mở ra:
  ┌─────────────────────────┐
  │   👤 Lương Hải Anh      │
  │                         │
  │   ██████████████        │
  │   ██  QR CODE  ██       │
  │   ██████████████        │
  │                         │
  │   ID: abc123xyz         │
  │   [Lưu ảnh] [Chia sẻ]  │
  └─────────────────────────┘
```

**Cách generate QR**: Dùng thư viện `qrcode.react` (nhẹ, ~15KB, không cần API).

**Files**:
- `components/profile/QRModal.tsx` (mới)
- `app/profile/page.tsx`

---

### 3.3 — Giao diện tình nguyện viên quét QR ⏳ TƯƠNG LAI / CHƯA LÀM

> **Chưa implement trong V2** — chỉ xây QR ID cho user (Phase 3.2). Admin scanner để sau.

**Khi làm (V3)**: Tình nguyện viên mở `/admin/scan-qr` → quét QR user → nhập số lượng đồ tái chế → cộng điểm theo bảng quy đổi.

**Bảng quy đổi điểm dự kiến**:

| Loại rác tái chế | Đơn vị | Điểm |
|---|---|---|
| Chai/hộp nhựa | 1 cái | +5 |
| Giấy/bìa cứng | 1 kg | +10 |
| Kim loại (lon, sắt) | 1 kg | +15 |
| Thủy tinh | 1 kg | +10 |
| Đồ điện tử nhỏ | 1 cái | +30 |
| Pin/ắc quy | 1 cái | +20 |

---

## Phase 4 — Tab "Mẹo xanh" mới ✅ DONE

> **Mục tiêu**: Tab hoàn toàn mới thay thế "Loại rác", cung cấp tips thực tế hàng ngày.
> **Effort**: ~4 ngày · **Rủi ro**: Thấp

### 4.1 — 50 Tips xanh (rotate theo ngày)

**Cơ chế**: `dayOfYear % 50` → lấy tip tương ứng → hiển thị "Tip hôm nay". Sau 50 ngày quay lại từ đầu — đủ đa dạng, không cần viết 365 tips ngay.

**Giao diện**:
- Card to ở đầu trang: "💡 Tip hôm nay" với gradient xanh
- Nút "Xem tip khác →" (xem tip tiếp theo trong list)
- Nút chia sẻ tip

**Danh sách 50 tips** (viết đủ vào `constants/greenTips.ts`):

```
── NHÓM: NHỰA & RÁC ──
1.  Mang túi vải đi chợ — 1 túi vải = 500+ lần dùng, thay 500 túi nilông
2.  Dùng bình nước cá nhân — người Việt dùng TB 500 chai nhựa/năm
3.  Dùng hộp cơm cá nhân — 8 tỷ hộp nhựa 1 lần thải ra ở VN mỗi năm
4.  Dùng ống hút tre/inox — 1 ống hút nhựa mất 200 năm để phân hủy
5.  Bọc thức ăn bằng màng sáp ong thay màng bọc nhựa — dùng được 1 năm
6.  Dùng xà phòng thanh thay chai nhựa — giảm 80% rác nhựa phòng tắm
7.  Mua nước mắm/tương bằng chai thủy tinh thay chai nhựa — tái dùng được
8.  Phân loại rác trước khi bỏ — nhựa sạch + giấy khô mới tái chế được

── NHÓM: ĐIỆN & NĂNG LƯỢNG ──
9.  Tắt điện khi ra khỏi phòng — tiết kiệm ~10% hóa đơn điện hàng tháng
10. Đèn LED tiêu thụ ít điện hơn bóng thường 75%, sống lâu hơn 25 lần
11. Rút phích cắm thiết bị không dùng — chờ điện tiêu tốn 5–10% tổng điện nhà
12. Tắt điều hòa 30 phút trước khi ra khỏi phòng — phòng vẫn mát, tiết kiệm điện
13. Phơi quần áo thay máy sấy — tiết kiệm 3–5 kWh mỗi lần giặt
14. Sạc điện thoại khi còn ~20% pin — sạc đêm liên tục làm chai pin nhanh
15. Tắt wifi và router khi ngủ — tiết kiệm điện, pin thiết bị lâu hơn
16. Dùng nồi cơm điện đúng lượng — đun thừa tốn gấp đôi điện

── NHÓM: NƯỚC ──
17. Tắt vòi nước khi đánh răng — tiết kiệm 8 lít/lần, 5.000 lít/năm
18. Sửa vòi nước nhỏ giọt ngay — 1 vòi nhỏ giọt lãng phí 20 lít/ngày
19. Hứng nước rửa rau để tưới cây — nước này không độc, cây rất thích
20. Tắm vòi hoa sen thay bồn tắm — tiết kiệm 150 lít/lần tắm

── NHÓM: THỰC PHẨM & ĂN UỐNG ──
21. Ăn rau củ theo mùa địa phương — rẻ hơn 30–50%, ít carbon hơn nhiều
22. Nấu lượng vừa đủ — thức ăn thừa trong bãi rác tạo ra khí CH4 gây nóng lên
23. Uống cà phê tại quán bằng ly thủy tinh thay cốc nhựa 1 lần
24. Mua rau củ ở chợ địa phương thay siêu thị — ít bao bì hơn nhiều
25. Ăn ít thịt đỏ hơn 1 ngày/tuần — chăn nuôi bò thải 14.5% khí nhà kính toàn cầu
26. Mang hộp khi mua đồ ăn mang về thay vì nhận hộp nhựa 1 lần

── NHÓM: MUA SẮM & ĐỒ VẬT ──
27. Sửa đồ trước khi mua mới — kéo dài tuổi thọ sản phẩm giảm 70% rác
28. Mua đồ secondhand — giảm 82% lượng carbon so với mua hàng mới
29. Tặng đồ cũ còn dùng được — đăng Facebook Marketplace hoặc Chợ tốt
30. Mua sản phẩm đóng gói tối thiểu, ưu tiên đóng gói giấy hoặc thủy tinh
31. Hạn chế in tài liệu — 1 tờ A4 cần 10 lít nước và 5Wh điện để sản xuất
32. Dùng khăn vải thay khăn giấy — 1 cây gỗ → chỉ 100 cuộn giấy

── NHÓM: ĐI LẠI ──
33. Đi bộ cự ly dưới 1km thay xe máy — 0 phát thải, tốt cho tim mạch
34. Đi xe đạp cự ly 1–5km — Hải Phòng nhiều đường phẳng, rất phù hợp
35. Tắt máy khi dừng đèn đỏ quá 1 phút — tiết kiệm xăng, giảm CO2

── NHÓM: TRỒNG TRỌT & TỰ NHIÊN ──
36. Trồng 1 chậu rau tại nhà — rau muống, húng quế, hành lá rất dễ trồng
37. Vườn rau mini trên ban công — chỉ cần 2–3 chậu nhựa cũ, không cần đất vườn
38. Ủ phân compost từ rác bếp — vỏ trứng, vỏ trái cây, bã cà phê đều dùng được
39. Trồng cây trong nhà — lọc không khí tự nhiên, giảm CO2, đẹp không gian

── NHÓM: RÁC NGUY HẠI ──
40. Thu gom pin cũ riêng — 1 viên pin AA ô nhiễm 1m² đất trong 50 năm
41. Trả lại bình gas rỗng cho đại lý — KHÔNG tự tháo van hay đập bình
42. Mang thuốc hết hạn đến hiệu thuốc — KHÔNG bỏ vào toilet hay thùng rác thường
43. Sơn thừa, dung môi cũ: mang đến điểm thu gom nguy hại — KHÔNG đổ cống

── NHÓM: ĐIỆN TỬ & CÔNG NGHỆ ──
44. Mang điện thoại/laptop cũ đến cửa hàng điện máy — nhiều nơi thu hồi miễn phí
45. Xóa email rác định kỳ — 1 tỷ email rác/ngày tốn điện bằng 3,1 triệu xe hơi
46. Giảm độ sáng màn hình 20% — tiết kiệm 24% pin, kéo dài tuổi thọ máy

── NHÓM: CỘNG ĐỒNG & HẢI PHÒNG ──
47. Chụp ảnh rác thải trái phép và báo cáo qua EcoSort — bảo vệ môi trường cùng nhau
48. Tham gia dọn rác cộng đồng cuối tuần — nhóm "Hải Phòng Xanh" tổ chức thường xuyên
49. Chia sẻ kiến thức phân loại rác cho người thân — lan truyền thói quen tốt
50. Khuyến khích hàng xóm phân loại rác — 1 người ảnh hưởng → cả khu phố thay đổi
```

**Files**: `constants/greenTips.ts` (mới, 50 tips đầy đủ theo nhóm chủ đề)

---

### 4.2 — Hướng dẫn ủ phân (Composting guide)

**Đây là mini-app nhỏ trong tab Mẹo xanh**, giúp user theo dõi quá trình ủ phân tại nhà.

**Giao diện**:

```
Tab con trong Mẹo xanh: [Tips hôm nay] [Ủ phân]

─── Ủ PHÂN TẠI NHÀ ────────────────────────
Trạng thái: 🟡 Đang ủ — Ngày 45/90

[████████████░░░░░░░░] 50%

📅 Bắt đầu: 15/03/2026
🎯 Dự kiến chín: 15/06/2026 (~45 ngày nữa)

Việc cần làm tuần này:
☐ Đảo phân (thứ 4 này)
☐ Thêm rác hữu cơ (rau củ hỏng, vỏ trứng)
☐ Kiểm tra độ ẩm (nắm lại không chảy nước = đủ)

──── CHECKLIST THIẾT LẬP ──────────────────
✅ Chọn thùng compost (nhựa hoặc gỗ, 50-100L)
✅ Đặt ở nơi thoáng khí, tránh mưa trực tiếp
✅ Lớp đầu tiên: vỏ trứng + lá khô
✅ Thêm rác hữu cơ hàng ngày
☐ Đảo phân lần đầu (sau 1 tuần)
☐ Kiểm tra nhiệt độ (phân tốt ấm tay)
```

**Logic**:
- User nhấn "Bắt đầu ủ phân" → lưu `startDate` vào localStorage
- App tính `daysPassed`, hiển thị progress bar
- Nhắc việc cần làm theo tuần (đảo phân mỗi 7 ngày)
- Sau 90 ngày: hiển thị "🎉 Phân đã chín! Dùng bón cây được rồi"

**Files**: `app/meo-xanh/page.tsx`, `services/compostService.ts` (mới, localStorage-based)

---

## Phase 5 — Đồng bộ Logic Điểm ✅ DONE

> **Mục tiêu**: Một nguồn sự thật duy nhất cho điểm, rõ ràng với user.
> **Effort**: ~3 ngày · **Rủi ro**: Trung (cần test kỹ để không double-credit)

### 5.1 — Bảng điểm chuẩn

| Hành động | Điểm | Trạng thái | Ghi chú |
|---|---|---|---|
| Quét phân loại rác | **+5** | ✅ Ngay lập tức | Tối đa **50 điểm/ngày** (= 10 scan/ngày) — anti-cheat |
| Báo cáo vi phạm | **+50** | ✅ Ngay khi gửi | Cộng ngay; nếu được duyệt thêm **+10 bonus** |
| Mang rác đến điểm thu gom | **+5 đến +30/item** | ✅ Ngay lập tức | Tình nguyện viên quét QR xác nhận (V3) |
| Đạt milestone streak | **+30 đến +500** | ✅ Ngay lập tức | Tự động theo bảng milestone Phase 2.2 |

**Anti-cheat logic** (server-side trong `/api/analyze`):
```
// Lấy ngày đúng GMT+7 bất kể timezone thiết bị user
const todayVN = new Date().toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' });
// → trả về dạng "3/5/2026" — dùng làm key so sánh

Mỗi lần scan thành công:
  1. Đọc users/{uid}.dailyPoints + dailyPointsDate
  2. Nếu dailyPointsDate != todayVN → reset dailyPoints = 0, dailyPointsDate = todayVN
  3. Nếu dailyPoints >= 50 → trả về result bình thường nhưng KHÔNG cộng điểm
     (client hiển thị: "Đã đạt giới hạn 50 điểm hôm nay 🌟")
  4. Nếu dailyPoints < 50 → cộng +5, cập nhật dailyPoints += 5, dailyPointsDate = todayVN
```

### 5.2 — Điểm vi phạm: Cộng ngay + Bonus khi duyệt

**Flow**:
```
User gửi báo cáo
  → violations/{id} tạo với status: 'pending'
  → Cộng ngay +50 vào users/{uid}.totalPoints
  → Ghi pointsHistory: { type: 'violation', points: 50, status: 'confirmed', description: 'Báo cáo vi phạm' }

Admin approve báo cáo
  → violations/{id} status: 'approved'
  → Cộng thêm +10 bonus vào users/{uid}.totalPoints
  → Ghi pointsHistory: { type: 'violation_bonus', points: 10, status: 'confirmed', description: 'Vi phạm được xác nhận ✅' }
  → Hiển thị thông báo cho user: "+10 điểm thưởng — báo cáo của bạn được ghi nhận!"

Admin reject báo cáo
  → violations/{id} status: 'rejected'
  → KHÔNG trừ điểm đã cộng (user đã bỏ công báo cáo, không phạt)
  → Không ghi thêm pointsHistory
```

> Lý do cộng ngay +50: Khuyến khích user báo cáo mà không phải chờ đợi bất định. Bonus +10 là phần thưởng thêm khi admin xác nhận đúng.

**Files**: `services/violationService.ts`, `app/admin/violations/page.tsx`, `services/adminService.ts`

### 5.3 — Lịch sử giao dịch điểm

**Mỗi giao dịch điểm lưu vào** `users/{uid}/pointsHistory/{id}`:
```
{
  type: 'scan' | 'violation' | 'recycling_point' | 'streak_milestone',
  points: number,
  status: 'confirmed' | 'pending',
  description: string,  // "Phân loại chai nhựa PET"
  createdAt: timestamp
}
```

Hiển thị trong tab Thưởng: timeline các giao dịch, pending có màu xám + icon ⏳.

**Files**: `services/pointsService.ts`, `app/rewards/page.tsx`

---

## Thứ tự thực thi đề xuất

```
Phase 1 (3 ngày)  — Navigation: Bỏ Loại rác, Thêm Mẹo xanh, Bổ sung rác cồng kềnh
Phase 3 (3 ngày)  — Profile gọn lại + QR cá nhân (UI, chưa cần admin scanner)
Phase 2 (5 ngày)  — Rewards Hub: Streak + Shield + Điểm + Leaderboard thực + Share ảnh
Phase 4 (4 ngày)  — Tab Mẹo xanh: 50 tips rotate + Composting guide
Phase 5 (3 ngày)  — Đồng bộ điểm: +5/scan · cap 50/ngày · pending vi phạm · lịch sử
```

**Tổng ước tính**: ~18 ngày làm việc

**Để sau (V3)**:
- Phase 3.3 — Admin QR Scanner cho tình nguyện viên tại điểm thu gom

---

## Quyết định đã confirm ✅

| # | Quyết định |
|---|---|
| **D1** | Scan: **+5 điểm**, tối đa **50 điểm/ngày** — dùng `toLocaleDateString('vi-VN', { timeZone: 'Asia/Ho_Chi_Minh' })` để tránh timezone lệch |
| **D2** | Streak Shield: **3 lượt/tháng**, reset ngày 1 hàng tháng — giống TikTok |
| **D3** | Milestone lớn: 100 ngày → +100đ · 200 ngày → +200đ · 300 ngày → +300đ · 365 ngày → +500đ |
| **D4** | Tips: **50 tips** rotate theo `dayOfYear % 50`, chia nhóm chủ đề |
| **D5** | QR cá nhân: chỉ encode `uid` — **KHÔNG** encode email/SĐT/tên. Chỉ build UI (qrcode.react), admin scanner để V3 |
| **D6** | Vi phạm: **+50 ngay** khi gửi · **+10 bonus** khi admin approve · reject = không trừ điểm |
| **D7** | Share ảnh streak: dùng **`html2canvas`** render div ẩn → PNG |

---

*Cập nhật hiện tại: toàn bộ Phase 1-5 đã được implement xong trong codebase; chỉ Phase 3.3 tiếp tục để V3 như kế hoạch.*
