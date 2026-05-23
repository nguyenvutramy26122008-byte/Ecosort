import { NextResponse } from 'next/server';
import Parser from 'rss-parser';
import type { NewsCategory } from '@/services/rssService';
import { isRecentArticle, isContentMatch, trimDescription, extractImageUrl, type RSSFeedItem } from '@/utils/rssHelpers';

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

const RSS_SOURCES: RSSSource[] = [
  // === No filter needed (dedicated environment sections) ===
  { name: 'Tuoi Tre', url: 'https://tuoitre.vn/rss/moi-truong.rss', color: '#E87722', category: 'moi-truong' as NewsCategory, filterKeywords: [] },
  { name: 'NN&MT', url: 'https://nongnghiepmoitruong.vn/feed', color: '#22C55E', category: 'moi-truong' as NewsCategory, filterKeywords: [] },
  // === Filter needed (general science/news — keep only environment topics) ===
  {
    name: 'VnExpress', url: 'https://vnexpress.net/rss/khoa-hoc.rss', color: '#E03A3A', category: 'moi-truong' as NewsCategory,
    filterKeywords: [
      'môi trường', 'biến đổi khí hậu', 'khí hậu', 'rác thải', 'rác', 'xả thải',
      'ô nhiễm', 'chất thải', 'khí thải', 'nước thải', 'phát thải', 'carbon',
      'khí nhà kính', 'tái chế', 'rác nhựa', 'bền vững', 'sinh thái',
      'đa dạng sinh học', 'rừng', 'lũ lụt', 'hạn hán', 'bụi mịn', 'pm2.5',
      'năng lượng tái tạo', 'đại dương', 'biển', 'băng tan', 'nóng lên toàn cầu',
      'net zero', 'COP', 'kinh tế tuần hoàn',
    ],
  },
  {
    name: 'VnExpress', url: 'https://vnexpress.net/rss/thoi-su.rss', color: '#E03A3A', category: 'chuyen-doi-xanh' as NewsCategory,
    filterKeywords: [
      'môi trường', 'biến đổi khí hậu', 'khí hậu', 'năng lượng tái tạo',
      'điện gió', 'điện mặt trời', 'xanh', 'tái chế', 'carbon', 'phát thải',
      'bền vững', 'kinh tế tuần hoàn', 'sinh thái', 'COP', 'net zero', 'hydro',
      'rác thải', 'ô nhiễm', 'xả thải', 'chuyển đổi xanh', 'năng lượng sạch',
      'xe điện', 'khí thải', 'rác nhựa', 'nước thải', 'chất thải',
    ],
  },
  {
    name: 'VnExpress', url: 'https://vnexpress.net/rss/so-hoa.rss', color: '#E03A3A', category: 'cong-nghe' as NewsCategory,
    filterKeywords: [
      'môi trường', 'xanh', 'bền vững', 'tái chế', 'năng lượng tái tạo',
      'điện mặt trời', 'điện gió', 'xe điện', 'công nghệ xanh', 'clean tech',
      'greentech', 'smart city', 'thành phố thông minh', 'nông nghiệp thông minh',
      'AI môi trường', 'giám sát môi trường', 'IoT', 'drone', 'biến đổi khí hậu',
      'ô nhiễm', 'rác thải',
    ],
  },
  {
    name: 'Tuoi Tre', url: 'https://tuoitre.vn/rss/cong-nghe.rss', color: '#E87722', category: 'cong-nghe' as NewsCategory,
    filterKeywords: [
      'môi trường', 'xanh', 'bền vững', 'tái chế', 'năng lượng tái tạo',
      'điện mặt trời', 'điện gió', 'xe điện', 'công nghệ xanh', 'clean tech',
      'greentech', 'smart city', 'thành phố thông minh', 'nông nghiệp thông minh',
      'AI môi trường', 'giám sát môi trường', 'IoT', 'drone', 'biến đổi khí hậu',
      'ô nhiễm', 'rác thải',
    ],
  },
  {
    name: 'VnExpress', url: 'https://vnexpress.net/rss/chinh-tri.rss', color: '#E03A3A', category: 'chinh-sach' as NewsCategory,
    filterKeywords: [
      'môi trường', 'khí hậu', 'biến đổi khí hậu', 'năng lượng', 'xanh',
      'tái chế', 'chính sách', 'COP', 'luật', 'nghị định', 'quy định',
      'bộ tài nguyên', 'UBND', 'chuyển đổi xanh', 'net zero', 'carbon',
      'bền vững', 'rác thải', 'ô nhiễm', 'xả thải', 'phát thải',
      'khí thải', 'nước thải', 'chất thải', 'rác nhựa', 'kinh tế tuần hoàn',
    ],
  },
];

function normalizeUrl(url: string): string {
  try {
    const parsed = new URL(url);
    ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid', 'gclid']
      .forEach((param) => parsed.searchParams.delete(param));
    return parsed.toString();
  } catch {
    return url;
  }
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
        const link = normalizeUrl(feedItem.link || '');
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
