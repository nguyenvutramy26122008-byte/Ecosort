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

interface RSSSource {
  name: string;
  url: string;
  color: string;
  category: NewsCategory;
  filterKeywords: string[];
}

interface RSSArticleServer {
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

interface RSSFeedItem {
  title?: string;
  contentSnippet?: string;
  content?: string;
  link?: string;
  pubDate?: string;
  isoDate?: string;
  mediaContent?: { $?: { url?: string } };
  mediaThumbnail?: { $?: { url?: string } };
  enclosure?: { url?: string };
  image?: { url?: string };
  [key: string]: unknown;
}

const RSS_SOURCES: RSSSource[] = [
  // === No filter needed (environment-focused) ===
  { name: 'VnExpress', url: 'https://vnexpress.net/rss/khoa-hoc.rss', color: '#E03A3A', category: 'moi-truong' as NewsCategory, filterKeywords: [] },
  { name: 'Tuoi Tre', url: 'https://tuoitre.vn/rss/moi-truong.rss', color: '#E87722', category: 'moi-truong' as NewsCategory, filterKeywords: [] },
  { name: 'NN&MT', url: 'https://nongnghiepmoitruong.vn/feed', color: '#22C55E', category: 'moi-truong' as NewsCategory, filterKeywords: [] },
  // === Filter needed (general topics) ===
  {
    name: 'VnExpress', url: 'https://vnexpress.net/rss/thoi-su.rss', color: '#E03A3A', category: 'chuyen-doi-xanh' as NewsCategory,
    filterKeywords: ['khoa hoc', 'moi truong', 'energy', 'nang luong', 'xanh', 'recycle', 'carbon', 'phat thai', 'ben vung', 'tuan hoan', 'sinh thai', 'COP', 'net zero', 'hydro', 'dien gio', 'dien mat troi'],
  },
  { name: 'VnExpress', url: 'https://vnexpress.net/rss/so-hoa.rss', color: '#E03A3A', category: 'cong-nghe' as NewsCategory, filterKeywords: [] },
  { name: 'Tuoi Tre', url: 'https://tuoitre.vn/rss/cong-nghe.rss', color: '#E87722', category: 'cong-nghe' as NewsCategory, filterKeywords: [] },
  {
    name: 'VnExpress', url: 'https://vnexpress.net/rss/chinh-tri.rss', color: '#E03A3A', category: 'chinh-sach' as NewsCategory,
    filterKeywords: ['moi truong', 'khi hau', 'nang luong', 'xanh', 'tai che', 'chinh sach', 'COP', 'luat', 'nghi dinh', 'quy dinh', 'bo tai nguyen', 'UBND', 'thanh pho', 'chuyen doi so', 'chuyen doi xanh', 'bien doi khi hau', 'net zero', 'carbon', 'ben vung'],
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

function trimDescription(text: string, maxLength = 150): string {
  if (!text) return '';
  const cleaned = text.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxLength) return cleaned;
  return cleaned.substring(0, maxLength).trim() + '...';
}

function extractImageUrl(item: RSSFeedItem): string | undefined {
  const candidates = [
    item.mediaContent?.['$']?.url,
    item.mediaThumbnail?.['$']?.url,
    item.enclosure?.url,
    item.image?.url,
    (() => {
      const c = (item.content || item.contentSnippet || '') as string;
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
      const articles: RSSArticleServer[] = [];
      const keywords = source.filterKeywords;

      for (const item of feed.items || []) {
        const feedItem = item as RSSFeedItem;
        const title = feedItem.title || '';
        const description = feedItem.contentSnippet || feedItem.content || '';
        const link = feedItem.link || '';
        const pubDate = feedItem.pubDate || feedItem.isoDate || new Date().toISOString();

        if (!title || !link) continue;
        if (!isRecentArticle(pubDate)) continue;
        if (keywords.length > 0 && !isContentMatch(`${title} ${description}`, keywords)) continue;

        articles.push({
          id: encodeURIComponent(link),
          title,
          description: trimDescription(description as string),
          link,
          pubDate,
          source: source.name,
          sourceColor: source.color,
          category: source.category,
          imageUrl: extractImageUrl(feedItem),
        });
      }
      return articles;
    })
  );

  const allArticles: RSSArticleServer[] = [];
  for (const result of results) {
    if (result.status === 'fulfilled') {
      allArticles.push(...result.value);
    }
  }

  // Dedup by link
  const seenLinks = new Set<string>();
  const unique = allArticles.filter((a) => {
    if (seenLinks.has(a.link)) return false;
    seenLinks.add(a.link);
    return true;
  });

  // Sort newest first
  unique.sort((a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime());

  return NextResponse.json(
    { articles: unique.slice(0, 50) },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=3600',
      },
    }
  );
}
