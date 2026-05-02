// rssService.ts - Client-side service, fetches from /api/rss (server-side)

const CACHE_KEY = 'eco_rss_cache';
const CACHE_TTL = 30 * 60 * 1000; // 30 minutes
const VIETNAM_TIMEZONE = 'Asia/Ho_Chi_Minh';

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
  { id: 'all', label: 'Tất cả', icon: '📰', color: '#6B7280', keywords: [] },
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

function getRelativeTime(dateStr: string): string {
  const date = new Date(dateStr);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 1) return 'Vừa xong';
  if (diffMins < 60) return `${diffMins} phút trước`;
  if (diffHours < 24) return `${diffHours} giờ trước`;
  if (diffDays === 1) return 'hôm qua';
  if (diffDays < 7) return `${diffDays} ngày trước`;
  return date.toLocaleDateString('vi-VN', { timeZone: VIETNAM_TIMEZONE });
}

// --- Cache helpers ---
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

// --- Main fetch function: calls server-side API route ---
export async function fetchRSSNews(forceRefresh = false): Promise<{
  articles: RSSArticle[];
  isOffline: boolean;
}> {
  if (forceRefresh) {
    clearRSSCache();
  }

  if (!forceRefresh) {
    const cached = getCachedData();
    if (cached && isCacheValid(cached.timestamp)) {
      return { articles: cached.articles, isOffline: false };
    }
  }

  try {
    const res = await fetch('/api/rss', {
      signal: AbortSignal.timeout(20000),
    });

    if (!res.ok) throw new Error(`API error: ${res.status}`);

    const data = await res.json();
    const articles: RSSArticle[] = data.articles || [];

    setCachedData(articles);
    return { articles, isOffline: false };
  } catch (error) {
    console.error('RSS fetch error:', error);
    const cached = getCachedData();
    if (cached) {
      return { articles: cached.articles, isOffline: true };
    }
    return { articles: [], isOffline: true };
  }
}

export function clearRSSCache(): void {
  if (typeof window === 'undefined') return;
  sessionStorage.removeItem(CACHE_KEY);
}

export { getRelativeTime };
