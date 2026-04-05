# 📏 Project Rules - EcoSort (Phân Loại Rác Thải)

> **⚠️ BẮT BUỘC**: Đọc file này và `project_description.md` TRƯỚC KHI code hoặc khi thiếu context.

---

## 🔴 QUY TẮC BẮT BUỘC

1. **Đọc 2 file trước khi làm việc**:
   - `project_description.md` – Trạng thái & cấu trúc dự án
   - `project_rules.md` – File này

2. **Cập nhật `project_description.md`** sau mỗi thay đổi (thêm vào Changelog)

3. **Tuân thủ GEMINI.md** tại `.agent/rules/GEMINI.md` – đây là nguồn quy tắc gốc của Agent Kit

4. **Tuân thủ ARCHITECTURE.md** tại `.agent/ARCHITECTURE.md` – kiến trúc agents/skills/workflows

---

## 🧩 Project-Specific Rules

### Tech Stack
- **Framework**: Next.js 16 (App Router) - KHÔNG dùng React Native/Expo
- **Styling**: Tailwind CSS 4
- **State Management**: Zustand
- **AI**: Google Gemini Vision API (gemini-2.5-flash)
- **PWA**: Progressive Web App với manifest.json

### Environment Variables
- API Key Gemini: `NEXT_PUBLIC_GEMINI_API_KEY` (trong `.env.local`)
- API Key AQI: `NEXT_PUBLIC_AQICN_API_KEY` (trong `.env.local`)
- KHÔNG commit `.env.local` lên git

### Mobile-First Design
- Wrapper max-width: 430px (mô phỏng khung điện thoại)
- Sử dụng `MobileContainer.tsx` component
- PWA có thể cài đặt trên Home Screen

### Bottom Navigation (6 tabs)
1. `/scan` - Scan
2. `/waste-types` - Loại rác
3. `/knowledge` - Kiến thức
4. `/tin-tuc` - Tin tức (MỚI)
5. `/rewards` - Phần thưởng (gộp leaderboard)
6. `/profile` - Hồ sơ

### API Integration
- **Gemini Vision**: `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent`
  - Timeout: 30 giây
  - Temperature: 0.3, topK: 32, topP: 0.8, maxOutputTokens: 30000
- **RSS**: Server-side `/api/rss` route
  - Cache 30 phút (s-maxage)
  - Dùng Promise.allSettled
  - Deduplicate by link
- **AQI**: `https://api.waqi.info/feed/haiphong/`
  - Cache 1 giờ

### RSS Feed Sources (7 nguồn)
- VnExpress khoa-hoc (không filter)
- Tuổi Trẻ moi-truong (không filter)
- NN&MT (không filter)
- VnExpress thoi-su (filter keywords: môi trường, khí hậu, năng lượng, xanh, tái chế, rác...)
- VnExpress so-hoa (không filter)
- Tuổi Trẻ cong-nghe (không filter)
- VnExpress chinh-tri (filter keywords: môi trường, khí hậu, chuyển đổi số, chuyển đổi xanh, biến đổi khí hậu...)

---

## 🚫 Anti-Patterns Cụ Thể Của Dự Án

1. **KHÔNG dùng Expo**: Đã chuyển sang Next.js, không quay lại Expo
2. **KHÔNG dùng React Native**: Mobile UI được xử lý bằng web (Tailwind CSS)
3. **KHÔNG commit API key**: File `.env.local` phải được ignore
4. **KHÔNG dùng getUserMedia trên production** nếu không HTTPS: Camera chỉ hoạt động trên HTTPS hoặc localhost
5. **KHÔNG mix `generateStaticParams` và `'use client'`**: Next.js App Router không cho phép export `generateStaticParams` trong cùng file chứa `'use client'` ở chế độ SSR. Nếu dùng SSR, hãy lấy params trực tiếp.
6. **KHÔNG upload Next.js folder từ Windows lên Netlify thủ công**: Next.js cache folder có dính hardcode path của Windows. Push mã nguồn lên Github và cấu hình `netlify.toml` để Netlify tự động build trên server Ubuntu Linux của họ (CI/CD) tránh lỗi module not found `\var\taskecosort-web`.
7. **KHÔNG dùng Promise.all cho multiple RSS sources**: Dùng `Promise.allSettled` để 1 source fail không ảnh hưởng các source khác
8. **KHÔNG bỏ keyword filter hoàn toàn**: Dùng hybrid approach - có filter cho thoi-su/chinh-tri, không filter cho chuyên về môi trường

---

## 📋 Conventions

### Naming
- **Components**: PascalCase (VD: `WasteResultCard.tsx`)
- **Hooks**: camelCase với prefix `use` (VD: `useGeminiScan.ts`)
- **Services**: camelCase (VD: `geminiService.ts`)
- **Stores**: camelCase (VD: `scanStore.ts`)
- **Constants**: camelCase hoặc PascalCase cho types (VD: `wasteCategories.ts`, `WasteAnalysisResult`)

### Folder Structure
- **app/**: Next.js App Router pages
- **components/**: React components (chia theo domain: layout, scan, waste, knowledge, ui)
- **constants/**: Static data và types
- **hooks/**: Custom React hooks
- **services/**: External API integrations
- **store/**: Zustand stores

### API Design
- Gemini API call từ `services/geminiService.ts`
- RSS proxy từ `app/api/rss/route.ts`
- Parse JSON response với error handling
- Timeout 30s với AbortController
- Validate response structure trước khi return

---

## 🔧 Development Commands

```bash
# Development
cd ecosort-web && npm run dev

# Build for production
cd ecosort-web && npm run build

# Start production server
cd ecosort-web && npm start
```

---

## 🚀 Deploy

### Netlify
1. Push code lên GitHub repo
2. Import project trên Netlify
3. Build command: `npm run build`
4. Publish directory: `.next`
5. Thêm environment variables:
   - `NEXT_PUBLIC_GEMINI_API_KEY`
   - `NEXT_PUBLIC_AQICN_API_KEY`

### Vercel
1. Push code lên GitHub repo
2. Import project trên Vercel
3. Framework: Next.js (auto-detected)
4. Thêm environment variables:
   - `NEXT_PUBLIC_GEMINI_API_KEY`
   - `NEXT_PUBLIC_AQICN_API_KEY`

---

*Rules version: 1.2.0 | Cập nhật: 2026-04-03*
