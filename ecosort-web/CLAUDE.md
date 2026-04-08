# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

EcoSort is a Progressive Web App (PWA) for waste classification using AI (Google Gemini Vision). It helps users identify 6 waste types and provides proper disposal guidance. The app targets Vietnamese users on mobile devices.

## Development Commands

```bash
cd ecosort-web

npm run dev      # Dev server (http://localhost:3000)
npm run build    # Production build
npm run start   # Production server
npm run lint    # ESLint
```

## Tech Stack

Next.js 16.2.2 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Zustand · PWA

## Architecture

### Scan Flow (Landing → Camera → Result)

```
/scan (Landing view) → [Quét ngay] → CameraView (full-screen, BottomNav hidden)
                                           ↓
                                      capturePhoto()
                                           ↓
                               /api/analyze (server-side Gemini proxy)
                                           ↓
                                    /scan/result
```

- `app/scan/page.tsx` — orchestrates landing/camera/gallery states via `cameraActive` in Zustand
- `components/scan/CameraView.tsx` — dynamic import (`ssr: false`), full-screen fixed overlay, torch/flash support, permission-denied UI
- `components/scan/ScanLanding.tsx` — landing page with 3-step guide and CTA buttons
- `store/scanStore.ts` — Zustand store, `cameraActive` controls camera vs landing view

### API Routes (Server-side, keep keys secret)

| Route | Purpose | Key env var |
|-------|---------|-------------|
| `/api/analyze` | POST — proxies Gemini Vision, accepts `{ imageBase64 }` | `GEMINI_API_KEY` |
| `/api/aqi` | GET — proxies Waqi.info for Haiphong AQI | `AQICN_API_KEY` |
| `/api/rss` | GET — aggregates 7 RSS sources, 30-min cache | none |

Client services (`geminiService.ts`, `aqiService.ts`) call these routes — never call external APIs directly from the client.

### State Management

Zustand (`scanStore.ts`) persists scan image, result, and camera state across navigation. Cleanup via `clearBase64()` in page unmount effects.

### Navigation (6 tabs, fixed bottom)

BottomNav hides automatically when `cameraActive = true` in the store. Special handling: `/scan` route should NOT match `/scan/result` for active tab highlighting.

## Environment Variables

```bash
GEMINI_API_KEY=        # Server-only (Netlify env vars — no NEXT_PUBLIC_ prefix)
AQICN_API_KEY=         # Server-only

# Legacy (fallback only — can be removed once server routes confirmed working)
NEXT_PUBLIC_GEMINI_API_KEY=
NEXT_PUBLIC_AQICN_API_KEY=
```

## Design Tokens

- Primary: `#22C55E` (green-500), theme color in viewport/manifest
- Background: `#F0FDF4` (green-50)
- Safe areas: `env(safe-area-inset-bottom)` used on BottomNav and camera controls
- Touch targets: minimum `44px` height

## Anti-Patterns

1. **Never use `Promise.all` for RSS** — use `Promise.allSettled` so one source failure doesn't break all
2. **API keys client-side** — all external API calls must go through `/api/*` server routes
3. **`scale-98` invalid Tailwind** — use `scale-[0.98]`
4. **Mixing generateStaticParams with `'use client'`** — not allowed in Next.js App Router SSR
5. **`getUserMedia` only works on HTTPS or localhost** — camera features require secure context
6. **Windows-built Next.js to Netlify** — push to GitHub and let Netlify CI/CD build on Linux
7. **`userScalable: false` violates WCAG 1.4.4** — always allow zoom (`userScalable: true`)

## Accessibility

- Skip-to-content link in layout
- `role="dialog"`, `aria-modal="true"` on all modals
- Escape key handler on modals (copy pattern from `RSSArticleModal` in `tin-tuc/page.tsx`)
- `role="tablist"` + `role="tab"` + `role="tabpanel"` for tab patterns
- `aria-current="page"` on active BottomNav items
- `aria-label` on all interactive elements
- `focus-visible` styles on all buttons and links
- `prefers-reduced-motion` support in CSS
- `<main>` landmark for screen readers

## Build

```bash
npm run build  # 15 routes — verify TypeScript compiles clean before deploying
```

## Testing

Tests live in `ecosort-web/__tests__/` using **Vitest**.

```bash
cd ecosort-web
npm test          # Run all tests (vitest run)
npm test -- -w    # Watch mode for development
```

**Running related tests only:**
```bash
# After modifying a source file, run only its test
npm test -- formatters          # Test formatters.test.ts
npm test -- scanHistoryService # Test scanHistoryService.test.ts
npm test -- geminiService      # Test geminiService.test.ts
npm test -- greenImpact        # Test greenImpact.test.ts
npm test -- rssService         # Test rssService.test.ts
npm test -- rssHelpers         # Test rssHelpers.test.ts
npm test -- settingsService    # Test settingsService.test.ts
```

**When to run tests:**
- ✅ After modifying any `services/*.ts`, `hooks/*.ts`, or `utils/*.ts` files
- ✅ Before committing changes that touch core logic
- ✅ After running `npm run build` to ensure all changes work

**Test coverage:**
- `formatters.test.ts` — number formatting utilities (weight, CO2, trees, km)
- `greenImpact.test.ts` — CO2 calculation and impact aggregation
- `scanHistoryService.test.ts` — localStorage CRUD and CO2 constants
- `geminiService.test.ts` — JSON parsing, markdown stripping, category normalization
- `rssService.test.ts` — relative time formatting, news categories
- `rssHelpers.test.ts` — article filtering, content matching, image extraction
- `settingsService.test.ts` — app settings localStorage CRUD
