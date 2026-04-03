import { NextResponse } from 'next/server';
import Parser from 'rss-parser';
import type { NewsCategory } from '@/services/rssService';

const parser = new Parser({
  timeout: 10000,
  headers: {
    'User-Agent': 'Mozilla/5.0 (compatible; EcoSort/1.0)',
    'Accept': 'application/rss+xml, application/xml, text/xml, */*',
  },
});

const RSS_SOURCES = [
  // === Không cần filter (chuyên về môi trường) ===
  { name: 'VnExpress', url: 'https://vnexpress.net/rss/khoa-hoc.rss', color: '#E03A3A', category: 'moi-truong' as NewsCategory, filterKeywords: [] },
  { name: 'Tuổi Trẻ', url: 'https://tuoitre.vn/rss/moi-truong.rss', color: '#E87722', category: 'moi-truong' as NewsCategory, filterKeywords: [] },
  { name: 'NN&MT', url: 'https://nongnghiepmoitruong.vn/feed', color: '#22C55E', category: 'moi-truong' as NewsCategory, filterKeywords: [] },
  // === Cần filter (chủ đề chung) ===
  {
    name: 'VnExpress', url: 'https://vnexpress.net/rss/thoi-su.rss', color: '#E03A3A', category: 'chuyen-doi-xanh' as NewsCategory,
    filterKeywords: ['môi trường', 'khí hậu', 'năng lượng', 'xanh', 'tái chế', 'rác', 'carbon', 'phát thải', 'bền vững', 'tuần hoàn', 'sinh thái', 'COP', 'net zero', 'hydro', 'điện gió', 'điện mặt trời'],
  },
  { name: 'VnExpress', url: 'https://vnexpress.net/rss/so-hoa.rss', color: '#E03A3A', category: 'cong-nghe' as NewsCategory, filterKeywords: [] },
  { name: 'Tuổi Trẻ', url: 'https://tuoitre.vn/rss/cong-nghe.rss', color: '#E87722', category: 'cong-nghe' as NewsCategory, filterKeywords: [] },
  {
    name: 'VnExpress', url: 'https://vnexpress.net/rss/chinh-tri.rss', color: '#E03A3A', category: 'chinh-sach' as NewsCategory,
    filterKeywords: ['môi trường', 'khí hậu', 'năng lượng', 'xanh', 'tái chế', 'chính sách', 'COP', 'luật', 'nghị định', 'quy định', 'bộ tài nguyên', 'UBND', 'thành phố', 'chuyển đổi số', 'chuyển đổi xanh', 'biến đổi khí hậu', 'net zero', 'carbon', 'bền vững'],
  },
];

const MAX_ARTICLE_AGE_DAYS = 180; // 6 months

function isRecentArticle(pubDate: string): boolean {
  try {
    const articleDate = new Date(pubDate);
    const now = new Date();
    const diffDays = (now.getTime() - articleDate.getTime()) / (1000 * 60 * 60 * 24);
    return diffDays >= 0 && diffDays <= MAX_ARTICLE_AGE_DAYS;
  } catch {
    return false;
  }
}

function isContentMatch(content: string, keywords: string[]): boolean {
  const lower = content.toLowerCase();
  return keywords.some((kw) => lower.includes(kw.toLowerCase()));
}

function hashString(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(36);
}

function trimDescription(text: string, maxLength = 150): string {
  if (!text) return '';
  const cleaned = text.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxLength) return cleaned;
  return cleaned.substring(0, maxLength).trim() + '...';
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function extractImageUrl(item: any): string | undefined {
  const candidates = [
    item['mediaContent']?.['$']?.url,
    item['mediaThumbnail']?.['$']?.url,
    item['enclosure']?.url,
    item['image']?.url,
    (() => {
      const c = item['content'] || item['contentSnippet'] || '';
      const m = c.match(/<img[^>]+src=["']([^"']+)["']/i);
      return m?.[1];
    })(),
  ];
  for (const url of candidates) {
    if (url && typeof url === 'string' && url.startsWith('http')) return url;
  }
  return undefined;
}

export async function GET() {
  const results = await Promise.allSettled(
    RSS_SOURCES.map(async (source) => {
      const feed = await parser.parseURL(source.url);
      const articles = [];
      const keywords = source.filterKeywords;

      for (const item of feed.items || []) {
        const title = item.title || '';
        const description = item.contentSnippet || item.content || '';
        const link = item.link || '';
        const pubDate = item.pubDate || item.isoDate || new Date().toISOString();

        if (!title || !link) continue;
        if (!isRecentArticle(pubDate)) continue;
        if (keywords.length > 0 && !isContentMatch(`${title} ${description}`, keywords)) continue;

        articles.push({
          id: hashString(link),
          title,
          description: trimDescription(description),
          link,
          pubDate,
          source: source.name,
          sourceColor: source.color,
          category: source.category,
          imageUrl: extractImageUrl(item),
        });
      }
      return articles;
    })
  );

  const allArticles: object[] = [];
  for (const result of results) {
    if (result.status === 'fulfilled') {
      allArticles.push(...result.value);
    }
  }

  // Dedup by link
  const seenLinks = new Set<string>();
  const unique = allArticles.filter((a: any) => {
    if (seenLinks.has(a.link)) return false;
    seenLinks.add(a.link);
    return true;
  });

  // Sort newest first
  unique.sort((a: any, b: any) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime());

  return NextResponse.json(
    { articles: unique.slice(0, 50) },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=3600',
      },
    }
  );
}
