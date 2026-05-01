# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Golden Rule

> **Trước khi bắt đầu bất kỳ nhiệm vụ nào, hãy hỏi tôi những câu hỏi cần thiết để đưa ra kết quả tốt nhất. ĐỪNG giả định, ĐỪNG hiểu sai, HÃY hỏi trước.**

Khi nhận yêu cầu từ người dùng:
1. Đọc kỹ yêu cầu — nếu có điều chưa rõ, hỏi ngay
2. Nếu có nhiều cách làm, trình bày các lựa chọn và hỏi ý kiến
3. Nếu yêu cầu mơ hồ, đặt câu hỏi cụ thể trước khi làm
4. Chỉ bắt đầu code/sửa sau khi đã xác nhận hiểu đúng

## Project Overview

EcoSort is a Progressive Web App (PWA) for waste classification using AI (Google Gemini Vision). It helps users identify waste types and provides proper disposal guidance.

**Tech Stack**: Next.js 16.2.2, React 19, TypeScript, Tailwind CSS 4, Zustand, PWA

## Development Commands

```bash
cd ecosort-web

# Development
npm run dev      # Start dev server (http://localhost:3000)

# Production
npm run build    # Build for production
npm run start    # Start production server

# Code Quality
npm run lint     # Run ESLint
```

## Architecture

### App Structure (Next.js 16 App Router)

```
ecosort-web/
├── app/                    # Next.js App Router pages
│   ├── page.tsx           # Redirects to /scan
│   ├── scan/              # Camera + AI scan
│   ├── waste-types/       # 6 waste categories
│   ├── knowledge/         # Educational articles
│   ├── tin-tuc/           # RSS news + AQI widget
│   ├── rewards/           # Points + leaderboard
│   ├── profile/           # User history + stats
│   └── api/rss/          # Server-side RSS proxy
├── components/
│   ├── layout/            # BottomNav, TopBar, MobileContainer
│   ├── scan/              # CameraView, WasteResultCard
│   ├── waste/             # WasteTypeCard, WasteDetailSection
│   ├── knowledge/         # ArticleCard
│   └── ui/                # Badge, ComingSoon, LoadingSpinner
├── services/              # External API integrations
│   ├── geminiService.ts   # Google Gemini Vision API
│   ├── rssService.ts     # Client-side RSS (calls /api/rss)
│   └── aqiService.ts     # Air Quality Index API
├── hooks/                 # Custom React hooks
│   ├── useGeminiScan.ts   # AI waste analysis hook
│   └── useKnowledge.ts    # RSS + AQI data hook
├── store/                 # Zustand state management
│   └── scanStore.ts       # Scan state (image, result, errors)
└── constants/             # Static data
    ├── wasteCategories.ts  # 6 waste types with colors
    └── knowledgeData.ts    # Educational article content
```

### Navigation (6 tabs)

| Tab | Route | Description |
|-----|-------|-------------|
| Scan | `/scan` | Camera with AI waste classification |
| Loại rác | `/waste-types` | 6 waste categories guide |
| Kiến thức | `/knowledge` | Educational articles (color-coded content) |
| Tin tức | `/tin-tuc` | RSS news + AQI widget |
| Phần thưởng | `/rewards` | Points and leaderboard |
| Hồ sơ | `/profile` | User history and stats |

### Key Patterns

**RSS Fetching**: Uses server-side proxy at `/api/rss` with `Promise.allSettled` (1 source failure doesn't break others), deduplication by link, 30-min cache, 180-day article retention.

**Content Styling**: Articles use custom markers for color-coded keywords:
- `<<GREEN:text>>` - Green/bold for positive metrics
- `<<RED:text>>` - Red/bold for negative metrics
- `**text**` - Regular bold for headers

**Caching**:
- RSS: sessionStorage (30 min TTL)
- AQI: localStorage (1 hour TTL)

**State Management**: Zustand store (`scanStore`) persists scan image, base64, result, and error state across navigation.

### Environment Variables

```bash
NEXT_PUBLIC_GEMINI_API_KEY=    # Google Gemini API key
NEXT_PUBLIC_AQICN_API_KEY=     # Air Quality API key
```

## PWA Configuration

- Manifest: `public/manifest.json`
- Icons: `public/icon.png` and `public/icon-192.svg`
- Installable on Home Screen with `appleWebApp` meta tags

## API Integrations

**Gemini Vision** (`gemini-2.5-flash`):
- Endpoint: `https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent`
- Timeout: 30s, Temperature: 0.3, MaxTokens: 30000

**RSS** (7 sources):
- VnExpress (khoa-hoc, thoi-su, so-hoa, chinh-tri)
- Tuổi Trẻ (moi-truong, cong-nghe)
- NN&MT (moi-truong)
- Hybrid filter: no filter for environment-focused sources, keyword filter for general news

**AQI**: Waqi.info API for Haiphong air quality data

## Review Workflow

Before committing significant changes, use subagents for review:
- **code-reviewer**: Analyzes code for issues, best practices, and security
- **ux-reviewer**: Reviews accessibility, mobile UX, and visual design
- **research**: Deep research via web search and file exploration

Example workflow:
```bash
# Launch code review and UX review in parallel
/use code-reviewer  # Reviews all modified files
/use ux-reviewer    # Reviews UX/UI issues
```

Review reports are stored alongside code:
- `code-review-report.md` - Code quality issues
- `ux-review-report.md` - UX/UI issues
- `execution-report.md` - Summary of fixes applied

## Anti-Patterns

1. **Promise.all for RSS** - Use `Promise.allSettled` instead
2. **getUserMedia without HTTPS** - Camera only works on HTTPS or localhost
3. **.env in git** - Never commit `.env.local`
4. **Mixing generateStaticParams with 'use client'** - Not allowed in Next.js App Router SSR mode
5. **Windows-built Next.js to Netlify** - Use CI/CD (push to GitHub, Netlify auto-builds on Ubuntu)
6. **scale-98 invalid Tailwind** - Use `scale-[0.98]` not `scale-98`
7. **Empty eslint-disable comments** - Always explain why lint is disabled
