# 🌿 EcoSort v3.2.2 — Ứng dụng Phân loại Rác thải Thông minh

<div align="center">

<img src="ecosort-web/public/icon.png" alt="EcoSort Logo" width="80" />

**Phân loại rác đúng cách · Bảo vệ môi trường · Xây dựng thói quen xanh**

[![Deploy](https://img.shields.io/badge/Deploy-Netlify-00C7B7?logo=netlify)](https://ecosort-haiphong.netlify.app)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)](https://typescriptlang.org)
[![Firebase](https://img.shields.io/badge/Firebase-12-FFCA28?logo=firebase)](https://firebase.google.com)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)

</div>

---

## 📖 Giới thiệu

**EcoSort** là ứng dụng web tiến bộ (PWA) sử dụng trí tuệ nhân tạo (Google Gemini) giúp người dùng nhận diện và phân loại rác thải chỉ bằng cách chụp ảnh. Ứng dụng được xây dựng với mục tiêu giáo dục cộng đồng tại **Hải Phòng** về phân loại rác tại nguồn, đồng thời cung cấp thông tin chất lượng không khí, tin tức môi trường, bản đồ điểm thu gom, và hệ thống gamification khuyến khích thói quen xanh.

> Dự án được khởi xướng bởi **Lương Hải Anh** — Giáo viên Hóa học, Ủy viên BCH Đoàn trường, THPT Chuyên Nguyễn Trãi, Hải Phòng.

---

## 📲 Cài đặt ứng dụng lên điện thoại (PWA)

> 💡 **EcoSort hoạt động như một app thật** — không cần tải từ App Store hay CH Play!

### 📱 Trên iPhone / iPad (iOS Safari)

1. Mở **Safari** và truy cập [https://ecosort-haiphong.netlify.app](https://ecosort-haiphong.netlify.app)
2. Nhấn nút **Chia sẻ** (biểu tượng hộp có mũi tên ↑) ở thanh dưới
3. Kéo xuống và chọn **"Thêm vào Màn hình chính"** (Add to Home Screen)
4. Đặt tên **EcoSort** → nhấn **Thêm**
5. App xuất hiện trên màn hình chính, mở như app thật! ✅

### 🤖 Trên Android (Chrome)

1. Mở **Chrome** và truy cập [https://ecosort-haiphong.netlify.app](https://ecosort-haiphong.netlify.app)
2. Nhấn menu **⋮** (3 chấm) ở góc trên phải
3. Chọn **"Thêm vào màn hình chính"** (Add to Home screen)
4. Nhấn **Thêm** để xác nhận
5. App xuất hiện trên màn hình chính! ✅

> **Ưu điểm PWA:** Mở nhanh như app native · Hoạt động offline · Không tốn dung lượng tải về · Luôn cập nhật phiên bản mới nhất tự động

---

## ✨ Tính năng chính

### 🔍 Quét & Nhận diện rác (AI-Powered)
- **Chụp ảnh trực tiếp** qua camera hoặc **tải ảnh từ thư viện**
- Phân tích bằng **Google Gemini AI** (`gemini-3-flash-preview`), nhận diện **6 loại rác**:
  - ♻️ Tái chế (xanh dương)
  - 🌱 Hữu cơ (xanh lá)
  - 🗑️ Thông thường (xám)
  - ☣️ Nguy hại (đỏ)
  - 💻 Điện tử (cam)
  - 🪑 Cồng kềnh (vàng)
- Hướng dẫn **cách xử lý từng bước**, mẹo tái chế, tác động môi trường
- **Lịch sử quét** lưu trên Firestore, xem lại kết quả trước đó
- **Chế độ Scan nhanh** (toggle) — chụp & nhận diện liên tục

### 📊 Tác động xanh (Green Impact)
- Tự động tính toán **CO₂ tiết kiệm** dựa trên EPA emission factors
- Quy đổi sang số **cây xanh tương đương** và **km lái xe tiết kiệm**
- Mini card hiển thị tác động sau mỗi lần quét
- Nút **chia sẻ tác động** qua mạng xã hội hoặc tải ảnh

### 🔥 Chuỗi ngày & Streak System
- **Streak tracker** — đếm chuỗi ngày liên tiếp phân loại rác
- **Shield system** — 3 shield/tháng bảo vệ chuỗi khi quên scan
- **Milestone badges** — huy hiệu cho các mốc 3, 7, 14, 30, 60, 100 ngày
- **Chia sẻ chuỗi** — tạo ảnh card 1080×1080 đẹp mắt để share

### 🏆 Gamification & Phần thưởng
- **Hệ thống điểm** — 10 điểm/lần quét + bonus streak + bonus milestone
- **Bảng xếp hạng** cộng đồng theo tháng
- **Cửa hàng phần thưởng** — đổi điểm lấy phần thưởng (Eco Warrior Badge, Tree Planting Certificate...)
- **Lịch sử đổi thưởng** cá nhân

### 🌿 Mẹo xanh (Green Tips)
- **80+ mẹo thực tế** chia thành 10 nhóm chủ đề (Nhà bếp, Văn phòng, Mua sắm, Du lịch, Cộng đồng...)
- Mỗi mẹo kèm **fact thú vị** về môi trường
- Nút **chia sẻ tip** nhanh qua mạng xã hội
- **Icon trực quan** cho mỗi nhóm chủ đề

### 📰 Tin tức & Tri thức môi trường
- Feed tin tức môi trường qua **RSS Parser** (7 nguồn: VnExpress, Tuổi Trẻ, NN&MT)
- Widget **AQI Hải Phòng** theo thời gian thực (AQICN API, cache 1 giờ)
- Thư viện **kiến thức phân loại** theo từng loại rác (4 bài viết chuyên sâu)

### 🗺️ Bản đồ (Map)
- **OpenStreetMap + Leaflet** — bản đồ tương tác tìm điểm thu gom/tái chế
- **GPS định vị** vị trí hiện tại
- **Tìm kiếm địa chỉ** (Nominatim geocoding)
- **POI gần đây** từ Overpass API (điểm tái chế, tập kết rác...)
- **Báo cáo vi phạm** — chụp ảnh + GPS + mô tả, gửi lên Firestore

### 💬 Chatbot xanh (Green Chatbot)
- Trợ lý AI chuyên về **phân loại rác và môi trường**
- **Topic guard** 2 lớp — lọc câu hỏi off-topic trước khi gọi API
- **Rate limiter** per-IP để chống lạm dụng
- Giao diện floating button + drawer trên mọi trang

### 👤 Hồ sơ & Mã QR
- **Hồ sơ cá nhân** với avatar, thống kê tổng scan/điểm/CO₂
- **Mã QR cá nhân** — hiển thị avatar + thông tin, có thể lưu ảnh hoặc chia sẻ
- **Lịch sử quét** với ảnh thumbnail, xem lại kết quả
- **Cài đặt** cá nhân (đơn vị đo, thông báo...)

### 🛡️ Admin Dashboard
- **Quản lý người dùng** — xem danh sách, cấp/thu hồi quyền admin
- **Quản lý lịch sử quét** — xem tất cả scan của cộng đồng
- **Quản lý vi phạm** — duyệt/từ chối/xoá báo cáo vi phạm, cấp điểm thưởng
- **Auth-gated** — chỉ user có role `admin` truy cập được

### 🎓 Onboarding
- Luồng giới thiệu cho người dùng mới
- Trình bày các tính năng chính với slide tương tác
- Hiển thị 1 lần cho user mới

---

## 🏗️ Kiến trúc kỹ thuật

```
ecosort-web/
├── app/                          # Next.js App Router
│   ├── api/
│   │   ├── analyze/route.ts      # Gemini Vision proxy (waste scan)
│   │   ├── chat/route.ts         # Gemini chatbot proxy (topic-guarded)
│   │   ├── aqi/route.ts          # AQICN proxy (cache 1h)
│   │   └── rss/route.ts          # RSS aggregator (7 sources)
│   ├── scan/                     # AI camera scan + kết quả
│   ├── waste-types/              # 6 loại rác + [category] detail
│   ├── knowledge/                # Bài viết kiến thức
│   ├── tin-tuc/                  # Tin tức RSS + AQI widget
│   ├── map/                      # Bản đồ OpenStreetMap + Leaflet
│   ├── meo-xanh/                 # 80+ mẹo xanh (10 nhóm)
│   ├── rewards/                  # Cửa hàng phần thưởng
│   ├── leaderboard/              # Bảng xếp hạng cộng đồng
│   ├── profile/                  # Hồ sơ, lịch sử, QR code
│   ├── onboarding/               # Luồng giới thiệu
│   ├── [article]/                # Trang bài viết động
│   └── admin/                    # Admin dashboard
│       ├── page.tsx              # Tổng quan
│       ├── users/                # Quản lý người dùng
│       ├── scans/                # Lịch sử quét cộng đồng
│       └── violations/           # Quản lý vi phạm
├── components/
│   ├── layout/                   # BottomNav, TopBar, MobileContainer, ClientLayout
│   ├── scan/                     # CameraView, WasteResultCard, GreenImpactCard,
│   │                             # MiniImpactCard, ScanLanding
│   ├── map/                      # MapView (Leaflet), ViolationReportModal
│   ├── chat/                     # GreenChatbot (floating button + drawer)
│   ├── auth/                     # LoginModal, AuthGuard
│   ├── admin/                    # Admin-specific components
│   ├── knowledge/                # ArticleCard
│   ├── onboarding/               # OnboardingSlides
│   ├── profile/                  # QRModal (avatar + QR + share)
│   ├── waste/                    # WasteTypeCard, WasteDetailSection
│   └── ui/                       # Badge, PointsToast, LoadingSpinner,
│                                 # ComingSoon, ShareButton, StreakCard
├── services/
│   ├── firebaseConfig.ts         # Firebase init (Auth + Firestore + Storage)
│   ├── geminiService.ts          # Client → /api/analyze
│   ├── adminService.ts           # Admin CRUD + cấp điểm thưởng
│   ├── violationService.ts       # Vi phạm CRUD + upvote + GPS
│   ├── scanHistoryService.ts     # Lịch sử quét per-user (Firestore)
│   ├── pointsService.ts          # Điểm, streak, milestone, leaderboard
│   ├── rewardsService.ts         # Đổi thưởng, danh mục phần thưởng
│   ├── compostService.ts         # Hướng dẫn ủ phân hữu cơ
│   ├── publicProfileService.ts   # Hồ sơ công khai (cho QR/share)
│   ├── osmService.ts             # OpenStreetMap: Nominatim + Overpass POIs
│   ├── rssService.ts             # Client → /api/rss
│   ├── aqiService.ts             # Client → /api/aqi
│   └── settingsService.ts        # App settings (localStorage)
├── hooks/
│   ├── useAuth.ts                # Firebase auth state + login/logout
│   ├── useGeminiScan.ts          # AI waste analysis hook
│   ├── useGreenImpact.ts         # Environmental impact stats
│   └── useKnowledge.ts           # RSS + AQI data hook
├── store/
│   └── scanStore.ts              # Zustand: scan state + history + settings
├── utils/
│   ├── chatGuard.ts              # Chatbot topic filter + rate limiter
│   ├── shareCard.ts              # html2canvas share card generator
│   ├── formatters.ts             # Format CO₂, kg, cây xanh, km
│   └── rssHelpers.ts             # RSS dedup/filter helpers
├── constants/
│   ├── wasteCategories.ts        # 6 waste types với colors/icons/labels
│   ├── knowledgeData.ts          # Nội dung bài viết kiến thức
│   └── greenTips.ts              # 80+ mẹo xanh + GROUP_ICONS
└── public/                       # Static assets, manifest.json, icons
```

### Stack công nghệ

| Công nghệ | Phiên bản | Mục đích |
|---|---|---|
| Next.js | 16.2 | Framework, API Routes, SSR |
| React | 19 | UI Components |
| TypeScript | 5 | Type safety |
| Tailwind CSS | 4 | Styling |
| Zustand | 5 | State management |
| Firebase | 12 | Auth, Firestore, Storage |
| Google Gemini AI | gemini-3-flash-preview | Nhận diện rác + Chatbot |
| Leaflet + react-leaflet | — | Bản đồ tương tác |
| html2canvas | 1.4 | Tạo ảnh share card |
| Recharts | — | Biểu đồ thống kê |
| rss-parser | — | Đọc RSS feed |
| AQICN API | — | Chất lượng không khí |
| Netlify | — | Hosting + Auto-deploy |

---

## 🚀 Cài đặt & Chạy locally

### Yêu cầu
- Node.js ≥ 18
- npm hoặc yarn

### 1. Clone repository
```bash
git clone https://github.com/luonghaianh1208/ECO-SORT.git
cd ECO-SORT/ecosort-web
```

### 2. Cài đặt dependencies
```bash
npm install
```

### 3. Cấu hình biến môi trường
```bash
cp .env.local.example .env.local
```

Chỉnh sửa `.env.local`:
```env
# Server-only (KHÔNG dùng NEXT_PUBLIC_ prefix)
GEMINI_API_KEY=your_gemini_api_key_here        # https://aistudio.google.com/apikey
AQICN_API_KEY=your_aqicn_token_here            # https://aqicn.org/data-platform/token/

# Firebase client SDK (an toàn để expose)
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
```

### 4. Chạy development server
```bash
npm run dev
```

Mở trình duyệt tại [http://localhost:3000](http://localhost:3000)

### 5. Build production
```bash
npm run build
npm start
```

---

## 🌐 Deploy lên Netlify

Ứng dụng được deploy tự động khi push lên branch `main` → Netlify auto-build.

**URL chính thức:** [https://ecosort-haiphong.netlify.app](https://ecosort-haiphong.netlify.app)

**Biến môi trường cần cấu hình trên Netlify Dashboard:**
```
GEMINI_API_KEY=...
AQICN_API_KEY=...
NEXT_PUBLIC_FIREBASE_API_KEY=...
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=...
NEXT_PUBLIC_FIREBASE_PROJECT_ID=...
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=...
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=...
NEXT_PUBLIC_FIREBASE_APP_ID=...
```

> ⚠️ **Lưu ý bảo mật:** Không dùng `NEXT_PUBLIC_` prefix cho Gemini/AQICN API keys. Tất cả Gemini và AQI calls đều đi qua server-side API routes để bảo vệ API key.

---

## 🔐 Bảo mật

- **API keys** không bao giờ exposed ra client — tất cả xử lý server-side qua `/api/analyze`, `/api/chat`, `/api/aqi`
- **Firebase Auth** — hỗ trợ đăng nhập Anonymous + Google Sign-In
- **Firestore Security Rules** — role-based access control (`isAdmin()`, `isOwner()`)
- **Firebase Storage Rules** — chỉ cho phép upload ảnh vi phạm (max 10MB, image/* only)
- **Chatbot topic guard** — 2 lớp bảo vệ (keyword pre-filter + system prompt)
- **Rate limiting** — per-IP trên chatbot route
- Ảnh chụp được xử lý **on-device** → chuyển thành base64 → gửi trực tiếp đến Gemini API (không lưu trên server)

---

## 📱 PWA — Progressive Web App

EcoSort hỗ trợ cài đặt như app native trên điện thoại:
- **Thêm vào màn hình chính** (iOS Safari / Android Chrome)
- **Hoạt động offline** (cached assets)
- **Camera API** — quét trực tiếp từ camera sau
- **Mobile-first design** — tối ưu cho màn hình 430px

---

## 📋 Changelog

### v3.2.2 (Hiện tại)
- 🌐 **Việt hóa toàn diện** — toàn bộ giao diện sử dụng tiếng Việt có dấu chuẩn
- 🎨 **Đồng bộ thiết kế** — thống nhất phong cách Legacy Green theme trên tất cả các tab
- 🔥 **Streak System** — chuỗi ngày liên tiếp + shield + milestone badges
- 🎁 **Cửa hàng phần thưởng** — đổi điểm lấy phần thưởng thực tế
- 🌿 **Mẹo xanh** — 80+ mẹo chia 10 nhóm với icon trực quan
- 📤 **Share card** — tạo ảnh chia sẻ đẹp mắt cho streak và QR code
- 🆔 **QR Profile** — mã QR cá nhân với avatar người dùng
- 🛡️ **Admin Dashboard** — quản lý vi phạm với tiếng Việt đầy đủ
- 🐛 **Fix share** — cải thiện html2canvas capture cho cross-origin images

### v3.2.0 — v3.2.1
- 🗺️ Bản đồ OpenStreetMap + Leaflet với POI thực từ Overpass
- 💬 Green Chatbot với topic guard 2 lớp
- ⚠️ Báo cáo vi phạm (ảnh + GPS + mô tả)
- 👨‍💼 Admin dashboard (users, scans, violations)
- 🔑 Firebase Auth (Anonymous + Google)

### v3.0.0 — v3.1.x
- 🔍 AI scan (Gemini Vision)
- 📊 Green Impact tracking (CO₂, cây xanh)
- 📰 RSS news feed + AQI widget
- 📚 Kiến thức phân loại rác
- 🏆 Leaderboard cộng đồng

---

## 🤝 Đóng góp

Mọi đóng góp đều được hoan nghênh! Vui lòng:
1. Fork repository
2. Tạo branch mới (`git checkout -b feature/ten-tinh-nang`)
3. Commit changes (`git commit -m 'feat: thêm tính năng ...'`)
4. Push branch (`git push origin feature/ten-tinh-nang`)
5. Tạo Pull Request

---

## 📞 Liên hệ

**Lương Hải Anh**  
Giáo viên Hóa học | Ủy viên BCH Đoàn trường  
THPT Chuyên Nguyễn Trãi, Hải Phòng  
📧 [luonghaianh1208@gmail.com](mailto:luonghaianh1208@gmail.com)  
🐙 [github.com/luonghaianh1208](https://github.com/luonghaianh1208)

---

## 📄 Giấy phép

Dự án này được phát hành theo giấy phép **MIT**. Xem chi tiết tại [LICENSE](LICENSE).

---

<div align="center">
  Made with ❤️ for a greener Hải Phòng 🌿
</div>
