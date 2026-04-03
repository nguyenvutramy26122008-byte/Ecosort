import Parser from 'rss-parser';
import { articles, type Article } from '@/constants/knowledgeData';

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
      'môi trường', 'bảo vệ môi trường', 'ô nhiễm', 'ô nhiễm môi trường',
      'rác thải', 'tái chế', 'phân loại rác', 'rác nhựa', 'chất thải', 'khí thải', 'nước thải', 'rác hữu cơ', 'rác tái chế',
      'biến đổi khí hậu', 'khí hậu', 'nóng lên toàn cầu', 'hiệu ứng nhà kính', 'phát thải', 'giảm phát thải',
      'đa dạng sinh học', 'sinh thái', 'rừng', 'đại dương', 'băng tan', 'tuyết tan',
      'bụi mịn', 'pm2.5', 'chất lượng không khí', 'ô nhiễm không khí', 'ô nhiễm nước', 'ô nhiễm đất',
    ],
  },
  {
    id: 'chuyen-doi-xanh',
    label: 'Chuyển đổi xanh',
    icon: '♻️',
    color: '#3B82F6',
    keywords: [
      'chuyển đổi xanh', 'chuyển đổi năng lượng', 'phát triển bền vững', 'net zero', 'phát thải ròng bằng 0', 'kinh tế tuần hoàn',
      'khí hậu', 'biến đổi khí hậu', 'nóng lên toàn cầu', 'hiệp định khí hậu', 'COP', 'cam kết khí hậu', 'hành động khí hậu',
      'năng lượng sạch', 'năng lượng tái tạo', 'điện mặt trời', 'điện gió', 'thủy điện', 'hydro', 'pin', 'sạc',
      'carbon', 'giảm carbon', 'dấu chân carbon', 'phát thải', 'carbon offset', 'ESG', 'xanh hóa', 'sinh thái',
      'xanh', 'tiêu dùng xanh', 'sản xuất xanh', 'doanh nghiệp xanh', 'thành phố xanh', 'công nghệ xanh',
    ],
  },
  {
    id: 'cong-nghe',
    label: 'AI & Công nghệ',
    icon: '🤖',
    color: '#8B5CF6',
    keywords: [
      'trí tuệ nhân tạo', 'AI', 'machine learning', 'deep learning', 'neural network',
      'AI môi trường', 'AI khí hậu', 'AI xanh', 'công nghệ xanh', 'công nghệ sạch', 'clean tech', 'greentech',
      'iot', 'internet vạn vật', 'smart city', 'thành phố thông minh', 'nông nghiệp thông minh', 'tưới tiêu thông minh',
      'chuyển đổi số', 'số hóa', 'công nghệ số', 'tự động hóa', 'robot', 'tự động',
      'dữ liệu môi trường', 'giám sát môi trường', 'cảm biến', 'drone', 'viễn thám', 'AIoT',
    ],
  },
  {
    id: 'chinh-sach',
    label: 'Chính sách',
    icon: '📋',
    color: '#F97316',
    keywords: [
      'chính sách môi trường', 'luật môi trường', 'quy định môi trường', 'tiêu chuẩn môi trường', 'quy chuẩn khí thải',
      'chính sách khí hậu', 'luật khí hậu', 'cam kết COP', 'thỏa thuận paris', 'luật đồng minh', 'lệnh cấm',
      'chính phủ', 'nhà nước', 'địa phương', 'uBND', 'sở tài nguyên', 'bộ tài nguyên', 'quy hoạch', 'chiến lược',
      'luật', 'nghị định', 'thông tư', 'quyết định', 'cơ chế', 'chính sách ưu đãi', 'phạt môi trường',
      'quốc tế', 'liên hợp quốc', 'UN', 'WWF', 'GREENPEACE', 'viện môi trường', 'tổ chức môi trường',
    ],
  },
];

// 7 nguồn RSS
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
  // Công nghệ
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

// Chỉ lấy bài trong 180 ngày (6 tháng)
const MAX_ARTICLE_AGE_DAYS = 180;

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
  const imageFields = [
    item['mediaContent']?.['$']?.url,
    item['mediaThumbnail']?.['$']?.url,
    item['mediaGroup']?.['mediaContent']?.[0]?.['$']?.url,
    item['enclosure']?.['url'],
    item['image']?.['url'],
    item['itunes']?.['image'],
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
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ articles, timestamp: Date.now() }));
  } catch {
    // Storage full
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

// Fetch với timeout ngắn hơn
async function fetchWithTimeout(url: string, timeoutMs: number = 15000): Promise<string> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    // Dùng corsproxy.io - nhanh và ổn định
    const proxyUrl = `https://corsproxy.io/?${encodeURIComponent(url)}`;
    const response = await fetch(proxyUrl, {
      signal: controller.signal,
    });
    clearTimeout(timeoutId);

    if (!response.ok) throw new Error(`HTTP ${response.status}`);

    const text = await response.text();
    return text;
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
}

async function fetchRSSFromSource(source: typeof RSS_SOURCES[0]): Promise<RSSArticle[]> {
  try {
    const xmlContent = await fetchWithTimeout(source.url);
    const feed = await parser.parseString(xmlContent);
    const articles: RSSArticle[] = [];

    const categoryInfo = NEWS_CATEGORIES.find(c => c.id === source.category);
    const keywords = categoryInfo?.keywords || [];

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
  } catch (error) {
    console.warn(`Failed to fetch from ${source.name}:`, error);
    return [];
  }
}

export async function fetchRSSNews(forceRefresh = false): Promise<{
  articles: RSSArticle[];
  isOffline: boolean;
}> {
  // Luôn xóa cache khi force refresh
  if (forceRefresh) {
    clearRSSCache();
  }

  // Kiểm tra cache CHỈ khi không phải force refresh
  if (!forceRefresh) {
    const cached = getCachedData();
    if (cached && isCacheValid(cached.timestamp)) {
      return { articles: cached.articles, isOffline: false };
    }
  }

  try {
    // Fetch song song
    const results = await Promise.all(
      RSS_SOURCES.map(source => fetchRSSFromSource(source))
    );

    const allArticles: RSSArticle[] = [];

    for (const result of results) {
      if (result.length > 0) {
        allArticles.push(...result);
      }
    }

    // Nếu không có bài nào -> thử dùng cache cũ
    if (allArticles.length === 0) {
      const cached = getCachedData();
      if (cached) {
        return { articles: cached.articles, isOffline: true };
      }
      const fallback = getFallbackArticles();
      return fallback;
    }

    // Sort theo ngày mới nhất
    allArticles.sort(
      (a, b) => new Date(b.pubDate).getTime() - new Date(a.pubDate).getTime()
    );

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
