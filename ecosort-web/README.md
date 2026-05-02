# EcoSort - Ứng dụng phân loại rác thải bằng AI

![EcoSort](https://img.shields.io/badge/EcoSort-v1.0.0-22C55E)
![Platform](https://img.shields.io/badge/platform-Next.js%2015-000000)
![License](https://img.shields.io/badge/license-MIT-blue)

**EcoSort** là ứng dụng web giúp người dùng phân loại rác thải một cách thông minh bằng công nghệ AI (Google Gemini Vision). Ứng dụng được tối ưu cho mobile browser và có thể cài đặt như PWA (Progressive Web App).

## Tính năng chính

### 📷 Tab Scan - Nhận diện rác bằng AI
- Camera realtime với khung hướng dẫn (Web Camera API)
- Chụp ảnh hoặc chọn từ thư viện
- Phân tích bằng Google Gemini Vision API
- Hiển thị kết quả chi tiết với cách xử lý

### ♻️ Tab Loại rác - 6 loại rác chi tiết
1. **Rác tái chế** (xanh dương) - Giấy, nhựa, kim loại, thủy tinh
2. **Rác hữu cơ** (xanh lá) - Thức ăn, rau củ, lá cây
3. **Rác thông thường** (xám) - Túi nilon, bỉm, khẩu trang
4. **Rác nguy hại** (đỏ) - Pin, hóa chất, thuốc
5. **Rác điện tử** (cam) - Điện thoại, laptop, TV
6. **Rác cồng kềnh** (tím) - Bàn ghế, tủ, sofa

### 📚 Tab Kiến thức - Tin tức môi trường thực
- Widget AQI Hải Phòng (cập nhật theo thời gian thực)
- Tin tức môi trường từ RSS VnExpress, Tuổi Trẻ, Nông nghiệp & Môi trường
- Hướng dẫn phân loại rác (liên kết đến 6 loại rác)
- Fallback dữ liệu tĩnh khi không có mạng

### 🎁 Tab Phần thưởng (Đang phát triển)
### 🏆 Tab Bảng xếp hạng (Đang phát triển)
### 👤 Tab Hồ sơ (Đang phát triển)

## Yêu cầu

- Node.js 18+
- npm hoặc yarn
- Gemini API Key (Google AI Studio) - nhận diện rác bằng AI
- AQICN API Token (miễn phí) - xem chất lượng không khí Hải Phòng

## Cài đặt

### 1. Clone/Download project

```bash
cd ecosort-web
```

### 2. Cài đặt dependencies

```bash
npm install
```

### 3. Lấy Gemini API Key

1. Truy cập [Google AI Studio](https://aistudio.google.com/apikey)
2. Đăng nhập với tài khoản Google
3. Tạo API Key mới
4. Copy API Key

### 4. Cấu hình Environment Variables

Tạo file `.env.local` trong thư mục gốc của project:

```bash
cp .env.local.example .env.local
```

Sạo đó chỉnh sửa file `.env.local`:

```env
NEXT_PUBLIC_GEMINI_API_KEY=your_gemini_api_key_here
NEXT_PUBLIC_AQICN_API_KEY=your_aqicn_token_here
```

### 5. Chạy ứng dụng

```bash
# Development
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

### 6. Mở trên trình duyệt

- Truy cập `http://localhost:3000`
- Mở DevTools → Device Toolbar → chọn iPhone 14 Pro hoặc Pixel 7

### 7. Cài đặt PWA (Optional)

- Trên Chrome/Edge: Nhấn "Install" từ thanh address bar
- Trên iOS Safari: Nhấn "Share" → "Add to Home Screen"
- Trên Android Chrome: Nhấn "Install" từ menu

## Cấu trúc thư mục

```
ecosort-web/
├── app/
│   ├── layout.tsx              # Root layout + PWA meta tags
│   ├── page.tsx                # Redirect → /scan
│   ├── scan/
│   │   ├── page.tsx            # Camera + AI scan
│   │   └── result/
│   │       └── page.tsx       # Kết quả AI
│   ├── waste-types/
│   │   ├── page.tsx           # 6 loại rác
│   │   └── [category]/
│   │       └── page.tsx       # Chi tiết loại rác
│   ├── knowledge/
│   │   ├── page.tsx           # Kiến thức xanh
│   │   └── [article]/
│   │       └── page.tsx       # Chi tiết bài viết
│   ├── rewards/
│   │   └── page.tsx           # Placeholder
│   ├── leaderboard/
│   │   └── page.tsx           # Placeholder
│   └── profile/
│       └── page.tsx            # Placeholder
├── components/
│   ├── layout/
│   │   ├── MobileContainer.tsx # Wrapper max-width 430px
│   │   ├── BottomNav.tsx      # 6 tabs navigation
│   │   └── TopBar.tsx        # Header
│   ├── scan/
│   │   ├── CameraView.tsx     # Web Camera API
│   │   └── WasteResultCard.tsx # Kết quả scan
│   ├── waste/
│   │   ├── WasteTypeCard.tsx
│   │   └── WasteDetailSection.tsx
│   ├── knowledge/
│   │   └── ArticleCard.tsx
│   └── ui/
│       ├── ComingSoon.tsx
│       ├── LoadingSpinner.tsx
│       └── Badge.tsx
├── constants/
│   ├── wasteCategories.ts      # Data 6 loại rác
│   └── knowledgeData.ts       # Data bài viết
├── hooks/
│   └── useGeminiScan.ts        # Hook xử lý scan
├── services/
│   └── geminiService.ts        # Gemini API integration
├── store/
│   └── scanStore.ts            # Zustand store
└── public/
    ├── manifest.json           # PWA manifest
    └── icon-192.svg           # PWA icon
```

## Công nghệ sử dụng

- **Framework**: Next.js 15 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS 4
- **State Management**: Zustand
- **AI**: Google Gemini Vision API (gemini-3-flash-preview)
- **Camera**: Web Camera API (getUserMedia)
- **PWA**: Next.js PWA support

## Color Scheme

| Màu | Hex | Sử dụng |
|-----|-----|---------|
| Primary | #22C55E | Xanh lá - Primary actions |
| Secondary | #3B82F6 | Xanh dương - Secondary elements |
| Background | #F0FDF4 | Nền chính |
| Text 1 | #1F2937 | Văn bản chính |
| Text 2 | #6B7280 | Văn bản phụ |

## Waste Category Colors

| Loại rác | Màu |
|----------|-----|
| Rác tái chế | #3B82F6 (Xanh dương) |
| Rác hữu cơ | #22C55E (Xanh lá) |
| Rác thông thường | #6B7280 (Xám) |
| Rác nguy hại | #EF4444 (Đỏ) |
| Rác điện tử | #F97316 (Cam) |
| Rác cồng kềnh | #8B5CF6 (Tím) |

## Troubleshooting

### Lỗi "Camera permission denied"
- Kiểm tra trình duyệt có hỗ trợ camera
- Cho phép truy cập camera khi được hỏi
- Trên HTTPS mới hoạt động (hoặc localhost)

### Lỗi "Gemini API key not configured"
- Đảm bảo file `.env.local` tồn tại trong thư mục gốc
- Kiểm tra API key đã được copy đúng
- Khởi động lại dev server

### Lỗi timeout khi scan
- Kiểm tra kết nối internet
- Thử lại với ảnh có độ phân giải thấp hơn
- Đảm bảo ánh sáng tốt khi chụp

## Deploy lên Netlify

1. Push code lên GitHub repo mới
2. Vào [netlify.com](https://netlify.com) → Import from Git
3. Build command: `npm run build`
4. Publish directory: `.next`
5. Thêm environment variable: `NEXT_PUBLIC_GEMINI_API_KEY`
6. Deploy → nhận link dạng `your-app.netlify.app`

## Deploy lên Vercel

1. Push code lên GitHub repo mới
2. Vào [vercel.com](https://vercel.com) → Import project
3. Framework: Next.js (auto-detected)
4. Thêm environment variable: `NEXT_PUBLIC_GEMINI_API_KEY`
5. Deploy → nhận link dạng `your-app.vercel.app`

## Contributing

Pull requests are welcome! For major changes, please open an issue first.

## License

MIT License.

---

Made with 💚 for a greener Vietnam
