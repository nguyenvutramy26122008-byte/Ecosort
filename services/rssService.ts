import Parser from 'rss-parser';
import { articles, type Article } from '@/constants/knowledgeData';

const RSS_PROXIES = [
  'https://api.allorigins.win/get?url=',
  'https://corsproxy.io/?',
];
const CACHE_KEY = 'eco_rss_cache';
const CACHE_TTL = 30 * 60 * 1000; // 30 minutes

export type NewsCategory = 'all' | 'moi-truong' | 'chuyen-doi-xanh' | 'cong-nghe' | 'chinh-sach';

export interface RSSArticle {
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

export const NEWS_CATEGORIES: {
  id: NewsCategory;
  label: string;
  icon: string;
  color: string;
  keywords: string[];
}[] = [
  {
    id: 'all',
    label: 'Tất cả',
    icon: '📰',
    color: '#6B7280',
    keywords: [],
  },
  {
    id: 'moi-truong',
    label: 'Môi trường',
    icon: '🌿',
    color: '#22C55E',
    keywords: [
      // Core environment
      'môi trường', 'bảo vệ môi trường', 'ô nhiễm', 'ô nhiễm môi trường',
      // Waste
      'rác thải', 'tái chế', 'phân loại rác', 'rác nhựa', 'chất thải', 'khí thải', 'nước thải', 'rác hữu cơ', 'rác tái chế',
      // Climate
      'biến đổi khí hậu', 'khí hậu', 'nóng lên toàn cầu', 'hiệu ứng nhà kính', 'phát thải', 'giảm phát thải',
      // Nature
      'đa dạng sinh học', 'sinh thái', 'rừng', 'đại dương', 'băng tan', 'tuyết tan',
      // Pollution
      'bụi mịn', 'pm2.5', 'chất lượng không khí', 'ô nhiễm không khí', 'ô nhiễm nước', 'ô nhiễm đất',
    ],
  },
  {
    id: 'chuyen-doi-xanh',
    label: 'Chuyển đổi xanh',
    icon: '♻️',
    color: '#3B82F6',
    keywords: [
      // Green transition
      'chuyển đổi xanh', 'chuyển đổi năng lượng', 'phát triển bền vững', 'net zero', 'phát thải ròng bằng 0', 'kinh tế tuần hoàn',
      // Climate action
      'khí hậu', 'biến đổi khí hậu', 'nóng lên toàn cầu', 'hiệp định khí hậu', 'COP', 'cam kết khí hậu', 'hành động khí hậu',
      // Clean energy
      'năng lượng sạch', 'năng lượng tái tạo', 'điện mặt trời', 'điện gió', 'thủy điện', 'hydro', 'pin', 'sạc',
      // Carbon & ESG
      'carbon', 'giảm carbon', 'dấu chân carbon', 'phát thải', 'carbon offset', 'ESG', 'xanh hóa', 'sinh thái',
      // Green economy
      'xanh', 'tiêu dùng xanh', 'sản xuất xanh', 'doanh nghiệp xanh', 'thành phố xanh', 'công nghệ xanh',
    ],
  },
  {
    id: 'cong-nghe',
    label: 'AI & Công nghệ',
    icon: '🤖',
    color: '#8B5CF6',
    keywords: [
      // AI core
      'trí tuệ nhân tạo', 'AI', 'machine learning', 'deep learning', 'neural network',
      // AI + Environment
      'AI môi trường', 'AI khí hậu', 'AI xanh', 'công nghệ xanh', 'công nghệ sạch', 'clean tech', 'greentech',
      // Smart & IoT
      'iot', 'internet vạn vật', 'smart city', 'thành phố thông minh', 'nông nghiệp thông minh', 'tưới tiêu thông minh',
      // Digital transformation
      'chuyển đổi số', 'số hóa', 'công nghệ số', 'tự động hóa', 'robot', 'tự động',
      // Data & Monitoring
      'dữ liệu môi trường', 'giám sát môi trường', 'cảm biến', 'drone', 'viễn thám', 'AIoT',
    ],
  },
  {
    id: 'chinh-sach',
    label: 'Chính sách',
    icon: '📋',
    color: '#F97316',
    keywords: [
      // Environment policy
      'chính sách môi trường', 'luật môi trường', 'quy định môi trường', 'tiêu chuẩn môi trường', 'quy chuẩn khí thải',
      // Climate policy
      'chính sách khí hậu', 'luật khí hậu', 'cam kết COP', 'thỏa thuận paris', 'luật đồng minh', 'lệnh cấm',
      // Government action
      'chính phủ', 'nhà nước', 'địa phương', 'uBND', 'sở tài nguyên', 'bộ tài nguyên', 'quy hoạch', 'chiến lược',
      // Laws & regulations
      'luật', 'nghị định', 'thông tư', 'quyết định', 'cơ chế', 'chính sách ưu đãi', 'phạt môi trường',
      // International
      'quốc tế', 'liên hợp quốc', 'UN', 'WWF', 'GREENPEACE', 'viện môi trường', 'tổ chức môi trường',
    ],
  },
];

const RSS_SOURCES = [
  // Môi trường
  {
    name: 'VnExpress',
    url: 'https://vnexpress.net/rss/khoa-hoc.rss',
    color: '#E03A3A',
    category: 'moi-truong' as NewsCategory,
  },
  {
    name: 'Tuổi Trẻ',
    url: 'https://tuoitre.vn/rss/moi-truong.rss',
    color: '#E87722',
    category: 'moi-truong' as NewsCategory,
  },
  {
    name: 'NN&MT',
    url: 'https://nongnghiepmoitruong.vn/feed',
    color: '#22C55E',
    category: 'moi-truong' as NewsCategory,
  },
  // Chuyển đổi xanh
  {
    name: 'VnExpress',
    url: 'https://vnexpress.net/rss/thoi-su.rss',
    color: '#E03A3A',
    category: 'chuyen-doi-xanh' as NewsCategory,
  },
  // Công nghệ - AI
  {
    name: 'VnExpress',
    url: 'https://vnexpress.net/rss/so-hoa.rss',
    color: '#E03A3A',
    category: 'cong-nghe' as NewsCategory,
  },
  {
    name: 'Tuổi Trẻ',
    url: 'https://tuoitre.vn/rss/cong-nghe.rss',
    color: '#E87722',
    category: 'cong-nghe' as NewsCategory,
  },
  // Chính sách
  {
    name: 'VnExpress',
    url: 'https://vnexpress.net/rss/chinh-tri.rss',
    color: '#E03A3A',
    category: 'chinh-sach' as NewsCategory,
  },
];

const parser = new Parser();

// Only include articles from last 7 days
const MAX_ARTICLE_AGE_DAYS = 7;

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

function isContentMatch(content: string, keywords: string[]): boolean {
  const lowerContent = content.toLowerCase();
  return keywords.some((keyword) => lowerContent.includes(keyword));
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function extractImageUrl(item: any): string | undefined {
  // Try various RSS image fields
  const imageFields = [
    // Media RSS
    item['mediaContent']?.['$']?.url,
    item['mediaThumbnail']?.['$']?.url,
    item['mediaGroup']?.['mediaContent']?.[0]?.['$']?.url,
    item['enclosure']?.['url'],
    // Standard RSS
    item['image']?.['url'],
    // iTunes
    item['itunes']?.['image'],
    // Content with HTML img tag
    (() => {
      const content = item['content'] || item['contentSnippet'] || '';
      const match = content.match(/<img[^>]+src=["']([^"']+)["']/i);
      return match?.[1];
    })(),
  ];

  for (const url of imageFields) {
    if (url && typeof url === 'string' && (url.startsWith('http://') || url.startsWith('https://'))) {
      return url;
    }
  }

  return undefined;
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
    category: 'moi-truong' as NewsCategory,
  }));

  return { articles: fallback, isOffline: true };
}

async function fetchWithProxy(url: string, proxyIndex: number = 0): Promise<string> {
  const proxy = RSS_PROXIES[proxyIndex];
  const targetUrl = proxy === 'https://corsproxy.io/?'
    ? encodeURIComponent(url)
    : encodeURIComponent(url);

  const response = await fetch(proxy + targetUrl, {
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }

  const data = await response.json();

  if (data.contents) {
    return data.contents;
  }

  if (typeof data === 'string') {
    return data;
  }

  throw new Error('Invalid proxy response');
}

async function fetchRSSFromSource(source: typeof RSS_SOURCES[0]): Promise<RSSArticle[]> {
  let lastError: Error | null = null;

  for (let i = 0; i < RSS_PROXIES.length; i++) {
    try {
      const xmlContent = await fetchWithProxy(source.url, i);
      const feed = await parser.parseString(xmlContent);
      const articles: RSSArticle[] = [];

      // Get keywords for this source's category
      const categoryInfo = NEWS_CATEGORIES.find(c => c.id === source.category);
      const keywords = categoryInfo?.keywords || [];

      for (const item of feed.items || []) {
        const title = item.title || '';
        const description = item.contentSnippet || item.content || '';
        const link = item.link || '';
        const pubDate = item.pubDate || item.isoDate || new Date().toISOString();

        if (!title || !link) continue;

        // Skip old articles (older than 7 days)
        if (!isRecentArticle(pubDate)) continue;

        // Only include if content matches category keywords (or if 'all' category keywords is empty)
        if (keywords.length > 0 && !isContentMatch(`${title} ${description}`, keywords)) {
          continue;
        }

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
    } catch (error) {
      lastError = error as Error;
      console.warn(`Proxy ${i} failed for ${source.name}:`, error);
    }
  }

  throw lastError || new Error('All proxies failed');
}

export async function fetchRSSNews(forceRefresh = false): Promise<{
  articles: RSSArticle[];
  isOffline: boolean;
}> {
  if (!forceRefresh) {
    const cached = getCachedData();
    if (cached && isCacheValid(cached.timestamp)) {
      return { articles: cached.articles, isOffline: false };
    }
  }

  try {
    const results = await Promise.allSettled(
      RSS_SOURCES.map((source) => fetchRSSFromSource(source))
    );

    const allArticles: RSSArticle[] = [];

    for (let i = 0; i < results.length; i++) {
      const result = results[i];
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

    // Limit to 50 articles (increased to compensate for date filtering)
    const finalArticles = allArticles.slice(0, 50);

    setCachedData(finalArticles);

    return { articles: finalArticles, isOffline: false };
  } catch (error) {
    console.error('RSS fetch error:', error);
    const cached = getCachedData();
    if (cached) {
      return { articles: cached.articles, isOffline: true };
    }
    const fallback = getFallbackArticles();
    return fallback;
  }
}

export function clearRSSCache(): void {
  if (typeof window === 'undefined') return;
  sessionStorage.removeItem(CACHE_KEY);
}

export { getRelativeTime };
