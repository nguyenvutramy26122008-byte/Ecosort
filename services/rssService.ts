import Parser from 'rss-parser';
import { articles, type Article } from '@/constants/knowledgeData';

const RSS_PROXY = 'https://api.allorigins.win/get?url=';
const CACHE_KEY = 'eco_rss_cache';
const CACHE_TTL = 30 * 60 * 1000; // 30 minutes

const RSS_SOURCES = [
  {
    name: 'VnExpress',
    url: 'https://vnexpress.net/rss/khoa-hoc.rss',
    color: '#E03A3A',
  },
  {
    name: 'Tuổi Trẻ',
    url: 'https://tuoitre.vn/rss/moi-truong.rss',
    color: '#E87722',
  },
  {
    name: 'NN&MT',
    url: 'https://nongnghiepmoitruong.vn/feed',
    color: '#22C55E',
  },
];

const ENVIRONMENT_KEYWORDS = [
  'môi trường',
  'rác thải',
  'tái chế',
  'xanh',
  'ô nhiễm',
  'chuyển đổi xanh',
  'khí thải',
  'phân loại rác',
];

export interface RSSArticle {
  id: string;
  title: string;
  description: string;
  link: string;
  pubDate: string;
  source: string;
  sourceColor: string;
}

const parser = new Parser();

function hashString(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash = hash & hash;
  }
  return Math.abs(hash).toString(36);
}

function trimDescription(text: string, maxLength: number = 120): string {
  const cleaned = text.replace(/<[^>]*>/g, '').trim();
  if (cleaned.length <= maxLength) return cleaned;
  return cleaned.substring(0, maxLength).trim() + '...';
}

function isEnvironmentRelated(title: string, description: string): boolean {
  const content = `${title} ${description}`.toLowerCase();
  return ENVIRONMENT_KEYWORDS.some((keyword) => content.includes(keyword));
}

function getRelativeTime(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 60) return `${diffMins} phút trước`;
  if (diffHours < 24) return `${diffHours} giờ trước`;
  if (diffDays === 1) return 'hôm qua';
  if (diffDays < 7) return `${diffDays} ngày trước`;
  return date.toLocaleDateString('vi-VN');
}

function getCachedData(): { articles: RSSArticle[]; timestamp: number } | null {
  if (typeof window === 'undefined') return null;
  try {
    const cached = sessionStorage.getItem(CACHE_KEY);
    if (!cached) return null;
    return JSON.parse(cached);
  } catch {
    return null;
  }
}

function setCachedData(articles: RSSArticle[]): void {
  if (typeof window === 'undefined') return;
  try {
    sessionStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ articles, timestamp: Date.now() })
    );
  } catch {
    // Storage full or unavailable
  }
}

function isCacheValid(timestamp: number): boolean {
  return Date.now() - timestamp < CACHE_TTL;
}

function getFallbackArticles(): { articles: RSSArticle[]; isOffline: true } {
  const fallback: RSSArticle[] = articles.map((article: Article) => ({
    id: hashString(article.id),
    title: article.title,
    description: trimDescription(article.content, 120),
    link: '#',
    pubDate: new Date().toISOString(),
    source: 'Offline',
    sourceColor: '#6B7280',
  }));

  return { articles: fallback, isOffline: true };
}

export async function fetchRSSNews(): Promise<{
  articles: RSSArticle[];
  isOffline: boolean;
}> {
  // Check cache first
  const cached = getCachedData();
  if (cached && isCacheValid(cached.timestamp)) {
    return { articles: cached.articles, isOffline: false };
  }

  try {
    const results = await Promise.allSettled(
      RSS_SOURCES.map(async (source) => {
        const proxyUrl = `${RSS_PROXY}${encodeURIComponent(source.url)}`;
        const response = await fetch(proxyUrl, {
          signal: AbortSignal.timeout(10000),
        });

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const data = await response.json();
        const text = data.contents;

        const feed = await parser.parseString(text);
        const articles: RSSArticle[] = [];

        for (const item of feed.items || []) {
          const title = item.title || '';
          const description = item.contentSnippet || item.content || '';
          const link = item.link || '';
          const pubDate = item.pubDate || item.isoDate || new Date().toISOString();

          if (!isEnvironmentRelated(title, description)) continue;
          if (!link) continue;

          articles.push({
            id: hashString(link),
            title,
            description: trimDescription(description),
            link,
            pubDate,
            source: source.name,
            sourceColor: source.color,
          });
        }

        return articles;
      })
    );

    const allArticles: RSSArticle[] = [];
    for (const result of results) {
      if (result.status === 'fulfilled' && result.value) {
        allArticles.push(...result.value);
      }
    }

    if (allArticles.length === 0) {
      console.warn('All RSS feeds failed, using fallback');
      const fallback = getFallbackArticles();
      return fallback;
    }

    // Sort by date, newest first
    allArticles.sort(
      (a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime()
    );

    // Limit to 20 articles
    const finalArticles = allArticles.slice(0, 20);

    // Cache the result
    setCachedData(finalArticles);

    return { articles: finalArticles, isOffline: false };
  } catch (error) {
    console.error('RSS fetch error:', error);
    const fallback = getFallbackArticles();
    return fallback;
  }
}

export function clearRSSCache(): void {
  if (typeof window === 'undefined') return;
  sessionStorage.removeItem(CACHE_KEY);
}

export { getRelativeTime };
