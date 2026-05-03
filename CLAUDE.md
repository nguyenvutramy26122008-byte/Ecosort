# CLAUDE.md — EcoSort v3.2.2 Project Guide

This file provides guidance to AI coding assistants when working with this repository.
**Last updated**: 2026-05-03

## Golden Rule

> **Trước khi bắt đầu bất kỳ nhiệm vụ nào, hãy hỏi tôi những câu hỏi cần thiết để đưa ra kết quả tốt nhất. ĐỪNG giả định, ĐỪNG hiểu sai, HÃY hỏi trước.**

Khi nhận yêu cầu từ người dùng:
1. Đọc kỹ yêu cầu — nếu có điều chưa rõ, hỏi ngay
2. Nếu có nhiều cách làm, trình bày các lựa chọn và hỏi ý kiến
3. Nếu yêu cầu mơ hồ, đặt câu hỏi cụ thể trước khi làm
4. Chỉ bắt đầu code/sửa sau khi đã xác nhận hiểu đúng

## Critical: Next.js 16 (read the docs first)

Toàn bộ app dùng **Next.js 16.2.2** + **React 19.2.4**. Nhiều API, convention, và file structure đã thay đổi so với Next.js 13/14/15. **Đừng dựa vào training data** — trước khi viết code framework-specific, kiểm tra docs cho feature liên quan. Cảnh báo này cũng có trong `ecosort-web/AGENTS.md`.

## Project Overview

EcoSort là PWA phân loại rác bằng AI (Google Gemini Vision), mobile-first cho người Việt. Có Firebase Auth + Firestore cho user, lịch sử quét, điểm, bảng xếp hạng, streak system, cửa hàng phần thưởng, mẹo xanh, chatbot xanh, bản đồ điểm thu gom, báo cáo vi phạm, và trang admin.

App nằm trong `ecosort-web/`. Mọi lệnh chạy từ thư mục đó.

**Stack**: Next.js 16.2 · React 19 · TypeScript 5 · Tailwind CSS 4 · Zustand 5 · Vitest 4 · Firebase 12 · Leaflet + react-leaflet · Recharts · rss-parser · html2canvas

## Commands

```bash
cd ecosort-web

npm run dev         # Dev server (http://localhost:3000)
npm run build       # Production build — verify TypeScript clean before deploy
npm run start       # Production server
npm run lint        # ESLint (eslint-config-next 16)
npm test            # Vitest run-once (jsdom env)
npm run test:watch  # Vitest watch

# Run a single test by name fragment
npm test -- formatters
npm test -- scanHistoryService
npm test -- geminiService
npm test -- greenImpact
npm test -- rssService
npm test -- rssHelpers
npm test -- settingsService
```

Tests live in `ecosort-web/__tests__/`. Run them after touching anything in `services/`, `hooks/`, or `utils/`, and before committing core logic changes.

## File Structure

```
ecosort-web/
├── app/                          # Next.js App Router pages
│   ├── layout.tsx                # Root layout (viewport, fonts, PWA meta)
│   ├── page.tsx                  # Redirects to /scan
│   ├── globals.css               # Tailwind 4 + custom CSS
│   ├── api/                      # Server-side API routes
│   │   ├── analyze/route.ts      # Gemini Vision proxy (waste scan)
│   │   ├── chat/route.ts         # Gemini chatbot proxy (topic-guarded)
│   │   ├── aqi/route.ts          # AQICN proxy
│   │   └── rss/route.ts          # RSS aggregator (7 sources)
│   ├── scan/                     # AI camera scan + result
│   ├── waste-types/              # 6 waste categories + [category] detail
│   ├── knowledge/                # Educational articles (4 bài viết)
│   ├── tin-tuc/                  # RSS news + AQI widget
│   ├── map/                      # OpenStreetMap + Leaflet
│   ├── meo-xanh/                 # 80+ mẹo xanh (10 nhóm chủ đề)
│   ├── rewards/                  # Cửa hàng phần thưởng + lịch sử đổi
│   ├── leaderboard/              # Community rankings
│   ├── profile/                  # User history + stats + QR code
│   ├── onboarding/               # First-run flow
│   ├── [article]/                # Dynamic article pages
│   └── admin/                    # Admin dashboard (auth-gated)
│       ├── page.tsx              # Dashboard overview
│       ├── users/                # User management
│       ├── scans/                # Scan history viewer
│       └── violations/           # Violation moderation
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
│   ├── profile/                  # QRModal (avatar + QR + share/save)
│   ├── waste/                    # WasteTypeCard, WasteDetailSection
│   └── ui/                       # Badge, PointsToast, LoadingSpinner,
│                                 # ComingSoon, ShareButton, StreakCard
├── services/
│   ├── firebaseConfig.ts         # Firebase init (Auth + Firestore + Storage)
│   ├── geminiService.ts          # Client → /api/analyze
│   ├── adminService.ts           # Admin CRUD + cấp điểm thưởng
│   ├── violationService.ts       # Vi phạm CRUD + upvote + GPS
│   ├── scanHistoryService.ts     # Per-user scan history (Firestore)
│   ├── pointsService.ts          # Points, streak, milestone, leaderboard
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
│   └── scanStore.ts              # Zustand: scan image/base64/result/error
├── utils/
│   ├── chatGuard.ts              # Chatbot topic filter + rate limiter
│   ├── shareCard.ts              # html2canvas share card generator + CORS fallback
│   ├── formatters.ts             # Date/number formatting
│   └── rssHelpers.ts             # RSS dedup/filter helpers
├── constants/
│   ├── wasteCategories.ts        # 6 waste types with colors/icons
│   ├── knowledgeData.ts          # Educational article content
│   └── greenTips.ts              # 80+ mẹo xanh + GROUP_ICONS mapping
├── public/                       # Static assets, manifest.json, icons
├── __tests__/                    # Vitest unit tests
├── firebase.json                 # Firebase project config
├── firestore.rules               # Firestore security rules
├── firestore.indexes.json        # Composite indexes
├── storage.rules                 # Firebase Storage security rules
├── netlify.toml                  # Netlify build config
└── .env.local                    # Environment variables (not in git)
```

## Architecture

### Scan flow

```
/scan (ScanLanding)
   │  user taps "Quét ngay"  → set cameraActive=true in scanStore
   ▼
CameraView (dynamic import, ssr:false, full-screen overlay, BottomNav hidden)
   │  capturePhoto() → base64 image
   ▼
POST /api/analyze   (server-side Gemini proxy)
   │  parse JSON via geminiService
   ▼
/scan/result        (renders WasteResultCard + GreenImpactCard, writes scanHistory)
```

Key files:
- `app/scan/page.tsx` — orchestrates landing/camera/gallery via `cameraActive` flag
- `components/scan/CameraView.tsx` — dynamic import only, browser-only Camera API
- `components/layout/BottomNav.tsx` — hides automatically when `cameraActive === true`
- `store/scanStore.ts` — Zustand store; persists scan image, base64, result; cleanup via `clearBase64()` in unmount effects

### API routes (server-side — keep keys secret)

| Route | Method | Purpose | Env var |
|---|---|---|---|
| `/api/analyze` | POST | Gemini Vision proxy. Body: `{ imageBase64 }`. 30s timeout. | `GEMINI_API_KEY` |
| `/api/chat` | POST | Green Chatbot. Body: `{ messages: ChatMessage[] }`. Topic-guarded + rate-limited per IP. | `GEMINI_API_KEY` |
| `/api/aqi` | GET | Waqi.info proxy for Haiphong AQI | `AQICN_API_KEY` |
| `/api/rss` | GET | Aggregates 7 RSS sources, 30-min cache | (none) |

**Rule**: Never call Gemini / AQICN / external APIs directly from client code. Client services (`services/geminiService.ts`, `aqiService.ts`, `rssService.ts`) must call our `/api/*` routes.

**Gemini model**: Both `/api/analyze` and `/api/chat` use **`gemini-3-flash-preview`** via the `v1beta` endpoint. If you upgrade the model, update **both routes together** — never mix model versions across endpoints.

### Data layer

- **Zustand** (`store/scanStore.ts`) — scan state across navigation
- **Firebase** (`services/firebaseConfig.ts` + `firebase.json`) — Auth (anonymous + Google), Firestore, Storage
- **localStorage** — `settingsService`, AQI cache (1h TTL), chat rate limit
- **sessionStorage** — RSS cache (30 min TTL)

### Firestore Collections

```
users/{userId}
  ├── displayName, email, photoURL, role ('user' | 'admin')
  ├── points: number (gamification score)
  ├── createdAt, lastScanAt
  └── scanHistory/{scanId}          # subcollection
      ├── category, wasteType, confidence
      ├── imageUrl, timestamp
      └── pointsEarned

violations/{violationId}
  ├── userId, description, status ('pending' | 'approved' | 'rejected')
  ├── lat, lng, address
  ├── photoUrls: string[]           # Firebase Storage URLs
  ├── upvotes: number
  ├── createdAt
  └── reviewedBy, reviewedAt        # set by admin

scanStats/{userId}
  ├── totalScans, lastScanAt
  └── categoryCounts: { recyclable, organic, ... }

rewards/                            # Phần thưởng catalog
  └── redemptions/{redemptionId}    # Lịch sử đổi thưởng
```

**Storage paths**: `violations/{violationId}/{fileName}` — max 3 images, 10MB each, image/* only.

**Security rules**: `firestore.rules` uses `isAdmin()` helper (checks `users/{uid}.role == 'admin'`) and `isOwner(userId)` for row-level security. Admin can read all `scanHistory` via collectionGroup query.

### Share Card Architecture (`utils/shareCard.ts`)

```
shareGeneratedCard()
  │  1. Detect hidden container (width=0/height=0)
  │  2. Temporarily reveal for html2canvas capture
  ▼
captureElement() → html2canvas
  │  useCORS=true (try first)
  │  fallback: allowTaint=true (retry on cross-origin failure)
  ▼
canvasToBlob() → PNG
  │
  ├─ navigator.share (mobile) → native share sheet
  └─ fallback → download as file
```

Used by:
- `QRModal` — personal QR code card with avatar
- `StreakCard` — streak achievement card (1080×1080)

**Important**: Share card templates live in hidden containers (`width:0, height:0`). The `captureElement()` function auto-reveals them during capture. Cross-origin images (Google profile photos) need `crossOrigin="anonymous"` + `referrerPolicy="no-referrer"` on `<img>` tags.

### Map & OSM Architecture

```
map/page.tsx
  ├── GPS: watchPosition (enableHighAccuracy)
  ├── POIs: osmService.fetchNearbyPOIs() → Overpass API (10km radius)
  ├── Search: osmService.searchAddress() → Nominatim API (debounced 400ms)
  ├── Violations: violationService.getViolationsNearby() → Firestore
  └── Filter chips: 2×2 grid (All / Violations / Thu gom / Tập kết)

Layout (top-right column):
  🔍 Search toggle
  📍 Locate me
  ⚠️ Report violation
  💬 Chatbot (floating, bottom-right, above BottomNav)
```

**osmService.ts** contains:
- `searchAddress(query)` → Nominatim geocoding (Vietnamese locale)
- `fetchNearbyPOIs(lat, lng)` → Overpass API querying `amenity=recycling`, `landuse=landfill`, `amenity=waste_disposal` etc.
- Both APIs are **free, no API key** needed. Rate limit: 1 req/sec (Nominatim policy).

### Streak & Points System (`services/pointsService.ts`)

```
Scan → +10 points base
  ├── Streak day +1 (if scanned today)
  ├── Streak bonus at milestones:
  │   3 days → +20, 7 days → +50, 14 days → +100
  │   30 days → +200, 60 days → +500, 100 days → +1000
  └── Shield: 3/month, auto-used to protect streak on missed days
```

### Green Tips (`constants/greenTips.ts`)

80+ tips across 10 groups with emoji icons (GROUP_ICONS mapping):
- 🏠 Nhà bếp, 🏢 Văn phòng, 🛒 Mua sắm, ✈️ Du lịch
- 👨‍👩‍👧‍👦 Cộng đồng, 🏫 Trường học, 🏥 Y tế
- 🔧 DIY & Tái sử dụng, 📱 Công nghệ, 🌳 Vườn & Ngoài trời

### Routes

| Route | Purpose |
|---|---|
| `/scan`, `/scan/result` | Camera + AI result |
| `/waste-types`, `/waste-types/[category]` | 6 waste categories guide |
| `/knowledge`, `/knowledge/[article]` | Color-coded educational articles |
| `/tin-tuc` | RSS news + AQI widget + Green Chatbot UI |
| `/map` | OpenStreetMap + Leaflet — POIs, address search, violation reports |
| `/meo-xanh` | 80+ mẹo xanh, 10 nhóm, share per tip |
| `/rewards` | Cửa hàng phần thưởng + lịch sử đổi |
| `/leaderboard`, `/profile` | Gamification + user history + QR code |
| `/onboarding` | First-run flow |
| `/admin`, `/admin/users`, `/admin/scans`, `/admin/violations` | Admin dashboard (auth-gated) |

### Chatbot pattern (`/api/chat` + `utils/chatGuard.ts`)

Two-layer topic guard so off-topic prompts cost nothing:
1. **Pre-LLM keyword guard** in `chatGuard.ts` short-circuits to `FALLBACK_RESPONSE` for off-topic questions (no API call).
2. **System prompt** re-enforces the rules ("only waste/environment/EcoSort topics") and resists prompt-injection attempts ("ignore instructions", "developer mode", role-play jailbreaks…).

Rate limiting is enforced per-IP inside the route handler.

### Content styling (knowledge articles)

Custom inline markers parsed in the article renderer:
- `<<GREEN:text>>` — green/bold (positive metrics)
- `<<RED:text>>` — red/bold (negative metrics)
- `**text**` — regular bold (headers)

### RSS pipeline

7 sources: VnExpress (khoa-hoc, thoi-su, so-hoa, chinh-tri), Tuổi Trẻ (moi-truong, cong-nghe), NN&MT (moi-truong). Aggregated with **`Promise.allSettled`** so one bad source never breaks the others. Deduplicated by link, 30-min cache, 180-day retention. **Hybrid filter**: no keyword filter on environment-focused sources, keyword filter on general news.

## Environment variables

```bash
# Server-only (NO NEXT_PUBLIC_ prefix — these must stay secret)
GEMINI_API_KEY=
AQICN_API_KEY=

# Firebase client SDK (safe to expose)
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
```

`NEXT_PUBLIC_GEMINI_API_KEY` and `NEXT_PUBLIC_AQICN_API_KEY` are **legacy/deprecated** — keys must stay server-side via `/api/*`. Don't reintroduce them.

## Design tokens & UI conventions

- Primary `#22C55E` (green-500) — also PWA theme color in manifest/viewport
- Background `#F0FDF4` (green-50) or `#FFFFFF` — **KHÔNG dùng** `#F4F7F4`
- Cards: `bg-white rounded-xl shadow-sm border border-gray-100`
- Highlight cards: `bg-gradient-to-r from-green-500 to-emerald-600`
- Tab switcher: `bg-gray-100 rounded-xl p-1` — active: `bg-white text-green-600 shadow`
- Tab active đậm: `bg-green-600 text-white` **chỉ dùng cho action button**, KHÔNG dùng cho tab nav
- Tiêu đề mục: `text-gray-800` hoặc `text-green-800`
- `MobileContainer` max-width `430px`
- Touch targets ≥ 44×44 px
- Safe areas: `env(safe-area-inset-bottom)` on BottomNav and camera controls
- **Tất cả text tiếng Việt phải có dấu** — không bao giờ dùng tiếng Việt không dấu

### Phong cách thiết kế (Legacy Green Theme)

Khi thêm component mới hoặc sửa UI, tuân thủ nguyên tắc:
1. Nền trang: `bg-white` hoặc `bg-[#F0FDF4]`
2. Card: `bg-white rounded-xl shadow-sm border border-gray-100`
3. Card highlight: `bg-gradient-to-r from-green-500 to-emerald-600`
4. Chữ header trong card gradient: font thường, `opacity-80` — KHÔNG dùng `uppercase tracking`
5. Modal: `fixed inset-0` với `overflow: hidden` trên body — giới hạn trong viewport, KHÔNG vượt ra ngoài
6. Content area: `pb-20` hoặc `pb-24` để tránh bị menu bar che khuất
7. CO₂ hiển thị đúng công thức hoá học: `CO<sub>2</sub>` hoặc `CO₂` (subscript 2)

## Accessibility

- Skip-to-content link in `app/layout.tsx`
- `role="dialog"` + `aria-modal="true"` + Escape handler on modals (pattern: `RSSArticleModal` in `app/tin-tuc/page.tsx`)
- `role="tablist"` / `role="tab"` / `role="tabpanel"` for tab patterns
- `aria-current="page"` on active BottomNav items
- `focus-visible` styles on every interactive element
- `prefers-reduced-motion` honored in CSS
- **Viewport**: `maximumScale=1, userScalable=false` to prevent iOS PWA zoom on input focus. Search inputs use `font-size: 16px` to avoid iOS auto-zoom.

## Anti-patterns

1. **`Promise.all` for RSS** — use `Promise.allSettled`
2. **API keys client-side** — all external API calls go through `/api/*`
3. **`getUserMedia` without HTTPS** — camera works only on HTTPS or `localhost`
4. **Mixing Gemini model versions across routes** — keep `analyze` and `chat` on the same model
5. **`scale-98` (invalid Tailwind)** — use `scale-[0.98]`
6. **`generateStaticParams` mixed with `'use client'`** — not allowed in App Router SSR
7. **Windows-built Next.js to Netlify** — push to GitHub, let CI build on Linux
8. **Base64 images in Firestore** — use Firebase Storage for images, Firestore for URLs only
9. **Empty `eslint-disable` comments** — always justify why
10. **Mock data on map** — always use real OSM data via Overpass API
11. **Bottom-right floating buttons on map** — conflicts with chatbot; use top-right column
12. **Tiếng Việt không dấu** — tất cả UI text, toast, alert, status label PHẢI có dấu đầy đủ
13. **Share card `left:-9999px`** — dùng `width:0 height:0 overflow:hidden` + auto-reveal thay thế
14. **`<img>` cross-origin thiếu attributes** — luôn thêm `crossOrigin="anonymous" referrerPolicy="no-referrer"` cho ảnh từ Google/external

## Review workflow

Before committing significant changes, spawn subagents in parallel:

- `code-reviewer` — code quality, security, correctness
- `ux-reviewer` — accessibility, mobile UX, visual design

Reports written to:
- `code-review-report.md`
- `ux-review-report.md`
- `execution-report.md` (summary of fixes applied)

Subagents are **read-only reporters** — the parent agent applies all fixes.

## Deployment

- **Hosting**: Netlify — auto-builds from `main` branch on push
- **Site URL**: `https://ecosort-haiphong.netlify.app`
- **GitHub repo**: `https://github.com/luonghaianh1208/ECO-SORT.git`
- **Firebase project**: configured in `.firebaserc`
- **Build**: `npm install --legacy-peer-deps && npm run build` (see `netlify.toml`)
- **Node**: v20 on CI
- Don't push `.next/` — CI builds on Linux, never build on Windows then deploy

## Git Workflow

```bash
# Always from repo root (Phan-loai-rac-thai/)
git add -A
git commit -m "feat: description"
git push origin main
# Netlify auto-deploys in ~2 minutes
```

Commit convention: `feat:`, `fix:`, `chore:`, `docs:`

## BottomNav Tab Order

Menu bar hiển thị theo thứ tự:
1. 📸 Scan (`/scan`)
2. 📚 Kiến thức (`/knowledge`)
3. 🗺️ Bản đồ (`/map`)
4. 📰 Tin tức (`/tin-tuc`)
5. 🌿 Mẹo xanh (`/meo-xanh`)
6. 🏆 Thưởng (`/rewards`)
7. 👤 Hồ sơ (`/profile`)
