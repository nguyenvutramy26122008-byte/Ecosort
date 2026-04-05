# 📋 Mô Tả Dự Án - EcoSort (Phân Loại Rác Thải)

> **⚠️ QUAN TRỌNG**: File này phải được đọc mỗi phiên làm việc và cập nhật sau mỗi thay đổi.
> **Update Protocol**: Mỗi khi có thay đổi → ghi thêm vào section `Changelog` ở cuối file.

---

## 🎯 Tổng Quan Dự Án

| Thuộc Tính     | Giá Trị                                              |
| -------------- | ---------------------------------------------------- |
| **Tên**        | EcoSort - Phân Loại Rác Thải bằng AI               |
| **Mục tiêu**   | Ứng dụng web PWA giúp người dùng phân loại rác thải thông minh bằng AI (Google Gemini Vision) |
| **Tech Stack** | Next.js 16.2.2 (App Router), TypeScript, Tailwind CSS 4, Zustand |
| **Trạng thái** | ✅ Hoàn thành - đã build thành công |
| **Deploy**     | Netlify / Vercel                                     |
| **Tạo**        | 2026-04-03                                           |
| **Cập nhật**   | 2026-04-03                                           |

---

## 🏗️ Cấu Trúc Thư Mục Hiện Tại

```
Phan-loai-rac-thai/
├── .agent/                      # Antigravity Kit AI Agent System
│   ├── ARCHITECTURE.md
│   ├── agents/
│   ├── skills/
│   ├── workflows/
│   ├── rules/GEMINI.md
│   └── scripts/

├── ecosort-web/                 # ← Source code ứng dụng (Next.js PWA)
│   ├── app/                     # Next.js App Router
│   │   ├── layout.tsx           # Root layout + PWA meta tags
│   │   ├── page.tsx            # Redirect → /scan
│   │   ├── scan/
│   │   │   ├── page.tsx        # Camera + AI scan
│   │   │   └── result/
│   │   │       └── page.tsx    # Kết quả AI
│   │   ├── waste-types/
│   │   │   ├── page.tsx        # 6 loại rác
│   │   │   └── [category]/
│   │   │       └── page.tsx    # Chi tiết loại rác
│   │   ├── knowledge/
│   │   │   └── page.tsx        # Kiến thức (Quick tips + 4 bài viết)
│   │   ├── tin-tuc/            # ← MỚI: Tin tức xanh + AQI
│   │   │   └── page.tsx
│   │   ├── rewards/
│   │   │   └── page.tsx        # Gộp rewards + leaderboard
│   │   ├── leaderboard/        # (Đã gộp vào rewards)
│   │   │   └── page.tsx
│   │   ├── profile/
│   │   │   └── page.tsx        # Lịch sử quét + điểm thưởng + cuộc thi
│   │   └── api/
│   │       └── rss/
│   │           └── route.ts     # Server-side RSS proxy
│   ├── components/
│   │   ├── layout/
│   │   │   ├── MobileContainer.tsx
│   │   │   ├── BottomNav.tsx   # 6 tabs: Scan, Loại rác, Kiến thức, Tin tức, Phần thưởng, Hồ sơ
│   │   │   └── TopBar.tsx
│   │   ├── scan/
│   │   │   ├── CameraView.tsx  # Camera với overlay viewfinder 3:4
│   │   │   └── WasteResultCard.tsx
│   │   ├── waste/
│   │   │   ├── WasteTypeCard.tsx
│   │   │   └── WasteDetailSection.tsx
│   │   ├── knowledge/
│   │   │   └── ArticleCard.tsx
│   │   └── ui/
│   │       ├── ComingSoon.tsx
│   │       ├── LoadingSpinner.tsx
│   │       └── Badge.tsx
│   ├── constants/
│   │   ├── wasteCategories.ts   # Data 6 loại rác
│   │   └── knowledgeData.ts    # Data bài viết + Quick tips
│   ├── hooks/
│   │   ├── useGeminiScan.ts    # Hook xử lý scan
│   │   └── useKnowledge.ts     # Hook xử lý RSS + AQI
│   ├── services/
│   │   ├── geminiService.ts    # Gemini API integration
│   │   ├── rssService.ts       # Client-side RSS service (gọi /api/rss)
│   │   └── aqiService.ts       # AQI API service
│   ├── store/
│   │   └── scanStore.ts        # Zustand store
│   ├── public/
│   │   ├── manifest.json       # PWA manifest
│   │   └── icon-192.svg       # PWA icon
│   ├── .env.local              # API key (không commit)
│   ├── .env.local.example
│   ├── next.config.ts
│   └── package.json

├── project_description.md       # File này
└── project_rules.md             # Toàn bộ quy tắc dự án
```

---

## 🌐 Tech Stack

| Công nghệ       | Mục đích                                      |
| --------------- | --------------------------------------------- |
| Next.js 16.2.2  | Framework (App Router)                        |
| TypeScript      | Ngôn ngữ                                      |
| Tailwind CSS 4  | Styling                                       |
| Zustand         | State management                              |
| Google Gemini Vision API | AI (gemini-2.5-flash model)          |
| Web Camera API  | Camera (getUserMedia)                         |
| PWA             | Progressive Web App (Install on Home Screen)   |

---

## 📱 Tính Năng Chính

### Tab Scan (/)
- Camera realtime với khung hướng dẫn (viewfinder 3:4)
- Chụp ảnh hoặc chọn từ thư viện
- Phân tích bằng Google Gemini Vision API
- Hiển thị kết quả chi tiết với cách xử lý

### Tab Loại rác (/waste-types)
1. **Rác tái chế** (xanh dương #3B82F6) - Giấy, nhựa, kim loại, thủy tinh
2. **Rác hữu cơ** (xanh lá #22C55E) - Thức ăn, rau củ, lá cây
3. **Rác thông thường** (xám #6B7280) - Túi nilon, bỉm, khẩu trang
4. **Rác nguy hại** (đỏ #EF4444) - Pin, hóa chất, thuốc
5. **Rác điện tử** (cam #F97316) - Điện thoại, laptop, TV
6. **Rác cồng kềnh** (tím #8B5CF6) - Bàn ghế, tủ, sofa

### Tab Kiến thức (/knowledge)
- Hướng dẫn phân loại rác (Quick tips - liên kết đến 6 loại rác)
- 4 bài viết về chuyển đổi xanh và bảo vệ môi trường (list/grid view)
- Xem toàn bộ nội dung bài viết trong modal

### Tab Tin tức (/tin-tuc) - MỚI
- Widget AQI Hải Phòng (chỉ số không khí)
- Tin tức xanh từ 7 nguồn RSS (grid view mặc định)
- Category tabs: Tất cả, Môi trường, Chuyển đổi xanh, AI & Công nghệ, Chính sách
- 7 nguồn RSS: VnExpress (khoa-hoc, thoi-su, so-hoa, chinh-tri), Tuổi Trẻ (moi-truong, cong-nghe), NN&MT

### Tab Phần thưởng (/rewards) - CẬP NHẬT
- Tab "Đổi quà": Danh sách voucher/điểm
- Tab "BXH": Bảng xếp hạng top 3 + danh sách

### Tab Hồ sơ (/profile) - CẬP NHẬT
- Thông tin user + tổng điểm tích lũy
- Tab "Lịch sử quét": Hình ảnh đã quét + kết quả
- Tab "Điểm thưởng": Lịch sử tích/đổi điểm
- Tab "Cuộc thi": Các cuộc thi đã tham gia

---

## 🔌 API Endpoints

### Gemini Vision API
```
POST https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent
```

**Environment Variable:**
```
NEXT_PUBLIC_GEMINI_API_KEY=AIzaSyBYcVOB1wlUrwfhkG6CcEHnDoDG0cWCKJo
```

**Request Body:**
```json
{
  "contents": [{
    "parts": [
      { "text": "<GEMINI_PROMPT>" },
      { "inlineData": { "mimeType": "image/jpeg", "data": "<base64>" } }
    ]
  }],
  "generationConfig": {
    "temperature": 0.3,
    "topK": 32,
    "topP": 0.8,
    "maxOutputTokens": 30000
  }
}
```

**Response (WasteAnalysisResult):**
```typescript
interface WasteAnalysisResult {
  detected: boolean;
  waste_type?: string;
  category?: 'recyclable' | 'organic' | 'general' | 'hazardous' | 'electronic' | 'bulky';
  confidence?: number;
  bin_color?: string;
  bin_instruction?: string;
  handling_steps?: string[];
  recycle_tips?: string;
  environmental_impact?: string;
  examples?: string[];
}
```

### RSS Feed (Server-side)
```
GET /api/rss
```
- Server-side proxy cho 7 nguồn RSS
- Hybrid filter: có filter keywords cho thoi-su/chinh-tri, không filter cho moi-truong
- Deduplicate by link
- Cache: 30 phút (s-maxage)

### AQI API
```
GET https://api.waqi.info/feed/haiphong/?token=<API_KEY>
```

---

## 🎨 Color Scheme

| Màu | Hex | Sử dụng |
|-----|-----|---------|
| Primary | #22C55E | Xanh lá - Primary actions |
| Secondary | #3B82F6 | Xanh dương - Secondary elements |
| Background | #F0FDF4 | Nền chính |
| Text 1 | #1F2937 | Văn bản chính |
| Text 2 | #6B7280 | Văn bản phụ |

---

## 🗂️ Data Models

### WasteCategory
```typescript
interface WasteCategory {
  id: string;
  name: string;
  color: string;
  icon: string;
  description: string;
  examples: string[];
  binColor: string;
  disposalInstructions: string[];
}
```

### Article
```typescript
interface Article {
  id: string;
  title: string;
  subtitle: string;
  gradientColors: string[];
  icon: string;
  content: string;
  readTime: string;
  category: 'moi-truong' | 'chuyen-doi-xanh' | 'cong-nghe' | 'chinh-sach';
}
```

### QuickTip
```typescript
interface QuickTip {
  id: string;
  title: string;
  icon: string;
  color: string;
}
```

### RSSArticle
```typescript
interface RSSArticle {
  id: string;
  title: string;
  description: string;
  link: string;
  pubDate: string;
  source: string;
  sourceColor: string;
  category: NewsCategory;
  imageUrl?: string;
}
```

### AQIData
```typescript
interface AQIData {
  aqi: number;
  level: 'Tốt' | 'Trung bình' | 'Kém' | 'Xấu' | 'Rất xấu' | 'Nguy hiểm';
  color: string;
  emoji: string;
  dominantPollutant: string;
  updatedAt: string;
}
```

---

## 📝 Changelog

### [2026-04-03] - Cập nhật lớn về UI/UX và RSS
- **BottomNav**: Đổi 6 tabs - thêm "Tin tức" (/tin-tuc), bỏ "BXH" riêng
- **Tab Kiến thức (/knowledge)**: Chỉ còn Quick tips + 4 bài viết (không AQI/RSS nữa)
- **Tab Tin tức (/tin-tuc) - MỚI**: AQI widget + Tin tức xanh (grid view, 7 nguồn RSS)
- **Tab Phần thưởng (/rewards)**: Gộp rewards + leaderboard (2 tabs con)
- **Tab Hồ sơ (/profile)**: Thêm 3 tabs - Lịch sử quét, Điểm thưởng, Cuộc thi
- **Camera overlay**: Viewfinder 3:4 với dark overlay, góc trắng, chấm tròn căn chỉnh
- **RSS Service**: Promise.allSettled, deduplicate by link, hybrid filter keywords
- **RSS API (/api/rss)**: Server-side proxy, cache 30 phút, MAX_ARTICLE_AGE_DAYS = 180

### [2026-04-03] - Hoàn thành dự án EcoSort
- Clone Antigravity Kit v2.0.1
- Xây dựng ứng dụng EcoSort (Next.js 15 PWA)
- Tích hợp Google Gemini Vision API (gemini-2.5-flash)
- Build thành công với `npm run build`
- Xóa các folder thừa: ecosort/, ecosort-rn/, web_docs/
- Cập nhật model Gemini: gemini-2.5-flash, maxTokens: 30000
- Cập nhật API key: NEXT_PUBLIC_GEMINI_API_KEY

### [2026-04-03] - Khởi tạo dự án
- Clone Antigravity Kit v2.0.1 từ `https://github.com/vudovn/antigravity-kit.git`
- Tạo `project_description.md` và `project_rules.md`
