/**
 * RSS helper functions extracted from /api/rss/route.ts for testability
 */

export const MAX_ARTICLE_AGE_DAYS = 180; // 6 months

export function isRecentArticle(pubDate: string, now?: Date): boolean {
  try {
    const articleDate = new Date(pubDate);
    const reference = now || new Date();
    const diffDays = (reference.getTime() - articleDate.getTime()) / (1000 * 60 * 60 * 24);
    return diffDays >= -1 && diffDays <= MAX_ARTICLE_AGE_DAYS;
  } catch {
    return false;
  }
}

export function isContentMatch(content: string, keywords: string[]): boolean {
  const lower = content.toLowerCase();
  return keywords.some((kw) => lower.includes(kw.toLowerCase()));
}

export function trimDescription(text: string, maxLength = 150): string {
  if (!text) return '';
  const cleaned = text.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
  if (cleaned.length <= maxLength) return cleaned;
  return cleaned.substring(0, maxLength).trim() + '...';
}

export interface RSSFeedItem {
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

export function extractImageUrl(item: RSSFeedItem): string | undefined {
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
    if (!url || typeof url !== 'string') continue;
    if (url.startsWith('//')) return `https:${url}`;
    if (url.startsWith('http')) return url;
  }
  if (process.env.NODE_ENV !== 'production') {
    console.warn('[RSS] no image for', item.link || item.title || 'unknown item');
  }
  return undefined;
}
