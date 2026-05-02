# 🌿 EcoSort — Ứng dụng Phân loại Rác thải Thông minh

<div align="center">

<img src="ecosort-web/public/icon.png" alt="EcoSort Logo" width="80" />

**Phân loại rác đúng cách · Bảo vệ môi trường · Xây dựng thói quen xanh**

[![Deploy](https://img.shields.io/badge/Deploy-Netlify-00C7B7?logo=netlify)](https://eco-sort.netlify.app)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)](https://typescriptlang.org)
[![License](https://img.shields.io/badge/License-MIT-green)](LICENSE)

</div>

---

## 📖 Giới thiệu

**EcoSort** là ứng dụng web tiến bộ (PWA) sử dụng trí tuệ nhân tạo (Google Gemini) giúp người dùng nhận diện và phân loại rác thải chỉ bằng cách chụp ảnh. Ứng dụng được xây dựng với mục tiêu giáo dục cộng đồng tại **Hải Phòng** về phân loại rác tại nguồn, đồng thời cung cấp thông tin chất lượng không khí và tin tức môi trường.

> Dự án được khởi xướng bởi **Lương Hải Anh** — Giáo viên Hóa học, Ủy viên BCH Đoàn trường, THPT Chuyên Nguyễn Trãi, Hải Phòng.

---

## 📲 Cài đặt ứng dụng lên điện thoại (PWA)

> 💡 **EcoSort hoạt động như một app thật** — không cần tải từ App Store hay CH Play!

### 📱 Trên iPhone / iPad (iOS Safari)

1. Mở **Safari** và truy cập [https://eco-sort.netlify.app](https://eco-sort.netlify.app)
2. Nhấn nút **Chia sẻ** (biểu tượng hộp có mũi tên ↑) ở thanh dưới
3. Kéo xuống và chọn **"Thêm vào Màn hình chính"** (Add to Home Screen)
4. Đặt tên **EcoSort** → nhấn **Thêm**
5. App xuất hiện trên màn hình chính, mở như app thật! ✅

### 🤖 Trên Android (Chrome)

1. Mở **Chrome** và truy cập [https://eco-sort.netlify.app](https://eco-sort.netlify.app)
2. Nhấn menu **⋮** (3 chấm) ở góc trên phải
3. Chọn **"Thêm vào màn hình chính"** (Add to Home screen)
4. Nhấn **Thêm** để xác nhận
5. App xuất hiện trên màn hình chính! ✅

> **Ưu điểm PWA:** Mở nhanh như app native · Hoạt động offline · Không tốn dung lượng tải về · Luôn cập nhật phiên bản mới nhất tự động

---

## ✨ Tính năng chính

### 🔍 Quét & Nhận diện rác
- **Chụp ảnh trực tiếp** qua camera hoặc **tải ảnh từ thư viện**
- Phân tích bằng **Google Gemini AI** (gemini-3-flash-preview), nhận diện 6 loại rác:
  - ♻️ Tái chế (xanh dương)
  - 🌱 Hữu cơ (xanh lá)
  - 🗑️ Thông thường (xám)
  - ☣️ Nguy hại (đỏ)
  - 💻 Điện tử (cam)
  - 🪑 Cồng kềnh (vàng)
- Hướng dẫn **cách xử lý từng bước**, mẹo tái chế, tác động môi trường
- **Lịch sử quét** lưu trữ cục bộ, hiển thị lại kết quả trước đó

### 📊 Tác động xanh (Green Impact)
- Tự động tính toán **CO₂ tiết kiệm** dựa trên EPA emission factors
- Quy đổi sang số **cây xanh tương đương**
- Mini card hiển thị tác động sau mỗi lần quét

### 📰 Tin tức & Tri thức môi trường
- Feed tin tức môi trường qua **RSS Parser** (server-side, không CORS)
- Widget **AQI Hải Phòng** theo thời gian thực (AQICN API, cache 1 giờ)
- Thư viện kiến thức phân loại theo từng loại rác

### 👤 Hồ sơ & Gamification
- **Lịch sử quét** cá nhân với ảnh thumbnail
- **Hệ thống điểm** (10 điểm/lần quét)
- **Bảng xếp hạng** theo tháng
- **Phần thưởng** (Coming Soon)

---

## 🏗️ Kiến trúc kỹ thuật

```
ecosort-web/
├── app/                    # Next.js App Router
│   ├── api/
│   │   ├── analyze/        # POST /api/analyze — Gemini Vision API proxy
│   │   ├── aqi/            # GET /api/aqi — AQICN proxy (cache 1h)
│   │   └── rss/            # GET /api/rss — RSS parser server-side
│   ├── scan/               # Trang quét ảnh + kết quả
│   ├── tin-tuc/            # Trang tin tức + AQI widget
│   ├── knowledge/          # Thư viện kiến thức rác thải
│   ├── profile/            # Hồ sơ, lịch sử, điểm, bảng xếp hạng
│   ├── waste-types/        # Chi tiết từng loại rác
│   ├── leaderboard/        # Bảng xếp hạng cộng đồng
│   └── rewards/            # Phần thưởng
├── components/
│   ├── layout/             # BottomNav, TopBar, MobileContainer
│   ├── scan/               # CameraView, WasteResultCard, ScanLanding,
│   │                       # GreenImpactCard, MiniImpactCard
│   ├── knowledge/          # ArticleCard
│   └── ui/                 # Badge, ComingSoon, LoadingSpinner
├── services/
│   ├── geminiService.ts    # Parse JSON response từ Gemini
│   ├── scanHistoryService.ts # CRUD lịch sử quét (localStorage)
│   ├── aqiService.ts       # Fetch AQI với cache sessionStorage
│   └── rssService.ts       # Fetch RSS với cache sessionStorage
├── hooks/
│   ├── useGeminiScan.ts    # Hook quét + lưu lịch sử
│   ├── useGreenImpact.ts   # Hook tính tác động môi trường
│   └── useKnowledge.ts     # Hook dữ liệu kiến thức
├── store/
│   └── scanStore.ts        # Zustand store (scan state + history)
├── constants/
│   └── wasteCategories.ts  # Màu sắc, icons, labels 6 loại rác
└── utils/
    └── formatters.ts       # Format CO₂, kg, cây xanh, km
```

**Stack:**
| Công nghệ | Phiên bản | Mục đích |
|-----------|-----------|---------|
| Next.js | 16.2 | Framework, API Routes, SSR |
| React | 19 | UI |
| TypeScript | 5 | Type safety |
| Tailwind CSS | 4 | Styling |
| Zustand | 5 | State management |
| Google Gemini AI | gemini-3-flash-preview | Nhận diện rác thải + chatbot |
| AQICN API | — | Chất lượng không khí |
| Netlify | — | Hosting + Deploy |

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
# Lấy tại https://aistudio.google.com/apikey
GEMINI_API_KEY=your_gemini_api_key_here

# Lấy tại https://aqicn.org/data-platform/token/
AQICN_API_KEY=your_aqicn_token_here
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

Ứng dụng được deploy tự động qua GitHub Actions → Netlify.

**Biến môi trường cần cấu hình trên Netlify Dashboard:**
```
GEMINI_API_KEY=...
AQICN_API_KEY=...
```

> ⚠️ **Lưu ý bảo mật:** Không dùng `NEXT_PUBLIC_` prefix cho API keys trong production. Tất cả Gemini và AQI calls đều đi qua server-side API routes để bảo vệ API key.

---

## 🔐 Bảo mật

- **API keys** không bao giờ exposed ra client — tất cả xử lý server-side qua `/api/analyze` và `/api/aqi`
- **Dữ liệu lịch sử** lưu hoàn toàn cục bộ trên thiết bị người dùng (localStorage), không gửi lên server
- Ảnh chụp được xử lý **on-device** → chuyển thành base64 → gửi trực tiếp đến Gemini API (không lưu trên server)
- `isValidScanHistoryItem()` type guard bảo vệ khi parse localStorage bị corrupt

---

## 📱 PWA — Progressive Web App

EcoSort hỗ trợ cài đặt như app native trên điện thoại:
- **Thêm vào màn hình chính** (iOS Safari / Android Chrome)
- **Hoạt động offline** (cached assets)
- **Camera API** — quét trực tiếp từ camera sau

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
