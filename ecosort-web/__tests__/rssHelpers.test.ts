import { describe, it, expect } from 'vitest';
import {
  isRecentArticle,
  isContentMatch,
  trimDescription,
  extractImageUrl,
  type RSSFeedItem,
} from '../utils/rssHelpers';

describe('isRecentArticle', () => {
  const now = new Date('2026-04-08T12:00:00Z');

  it('returns true for article published today', () => {
    expect(isRecentArticle('2026-04-08T10:00:00Z', now)).toBe(true);
  });

  it('returns true for article published 30 days ago', () => {
    expect(isRecentArticle('2026-03-09T12:00:00Z', now)).toBe(true);
  });

  it('returns true for article published exactly 180 days ago', () => {
    const date180DaysAgo = new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000);
    expect(isRecentArticle(date180DaysAgo.toISOString(), now)).toBe(true);
  });

  it('returns true for article slightly in the future because of feed clock skew', () => {
    expect(isRecentArticle('2026-04-08T18:00:00Z', now)).toBe(true);
  });

  it('returns false for article published 181 days ago', () => {
    const date181DaysAgo = new Date(now.getTime() - 181 * 24 * 60 * 60 * 1000);
    expect(isRecentArticle(date181DaysAgo.toISOString(), now)).toBe(false);
  });

  it('returns false for future articles', () => {
    expect(isRecentArticle('2027-01-01T00:00:00Z', now)).toBe(false);
  });

  it('returns false for invalid date string', () => {
    expect(isRecentArticle('not-a-date', now)).toBe(false);
  });

  it('returns false for empty string', () => {
    expect(isRecentArticle('', now)).toBe(false);
  });
});

describe('isContentMatch', () => {
  const keywords = ['môi trường', 'tái chế', 'xanh'];

  it('matches exact keyword', () => {
    expect(isContentMatch('Bảo vệ môi trường xanh', keywords)).toBe(true);
  });

  it('matches keyword case-insensitively', () => {
    expect(isContentMatch('TÁI CHẾ nhựa', keywords)).toBe(true);
  });

  it('matches partial word containing keyword', () => {
    expect(isContentMatch('Chuyển đổi xanh hóa', keywords)).toBe(true);
  });

  it('returns false when no keywords match', () => {
    expect(isContentMatch('Thể thao bóng đá', keywords)).toBe(false);
  });

  it('returns true with empty keywords array', () => {
    // empty keywords = no filter = should match nothing
    expect(isContentMatch('anything', [])).toBe(false);
  });

  it('handles empty content', () => {
    expect(isContentMatch('', keywords)).toBe(false);
  });
});

describe('trimDescription', () => {
  it('returns text as-is when shorter than maxLength', () => {
    expect(trimDescription('Short text')).toBe('Short text');
  });

  it('trims long text and adds ellipsis', () => {
    const long = 'A'.repeat(200);
    const result = trimDescription(long);
    expect(result.length).toBeLessThanOrEqual(153); // 150 + '...'
    expect(result.endsWith('...')).toBe(true);
  });

  it('strips HTML tags', () => {
    expect(trimDescription('<p>Hello <b>world</b></p>')).toBe('Hello world');
  });

  it('collapses whitespace', () => {
    expect(trimDescription('Hello    world   test')).toBe('Hello world test');
  });

  it('returns empty string for empty input', () => {
    expect(trimDescription('')).toBe('');
  });

  it('respects custom maxLength', () => {
    const result = trimDescription('Hello World', 5);
    expect(result).toBe('Hello...');
  });

  it('handles text with newlines', () => {
    expect(trimDescription('Line 1\nLine 2\nLine 3')).toBe('Line 1 Line 2 Line 3');
  });
});

describe('extractImageUrl', () => {
  it('extracts from mediaContent', () => {
    const item: RSSFeedItem = {
      mediaContent: { $: { url: 'https://example.com/image.jpg' } },
    };
    expect(extractImageUrl(item)).toBe('https://example.com/image.jpg');
  });

  it('extracts from mediaThumbnail', () => {
    const item: RSSFeedItem = {
      mediaThumbnail: { $: { url: 'https://example.com/thumb.jpg' } },
    };
    expect(extractImageUrl(item)).toBe('https://example.com/thumb.jpg');
  });

  it('extracts from enclosure', () => {
    const item: RSSFeedItem = {
      enclosure: { url: 'https://example.com/enc.jpg' },
    };
    expect(extractImageUrl(item)).toBe('https://example.com/enc.jpg');
  });

  it('extracts from img tag in content', () => {
    const item: RSSFeedItem = {
      content: '<p>Text <img src="https://example.com/inline.jpg" /> more</p>',
    };
    expect(extractImageUrl(item)).toBe('https://example.com/inline.jpg');
  });

  it('prioritizes mediaContent over other sources', () => {
    const item: RSSFeedItem = {
      mediaContent: { $: { url: 'https://example.com/priority.jpg' } },
      enclosure: { url: 'https://example.com/fallback.jpg' },
    };
    expect(extractImageUrl(item)).toBe('https://example.com/priority.jpg');
  });

  it('returns undefined when no image found', () => {
    const item: RSSFeedItem = {};
    expect(extractImageUrl(item)).toBeUndefined();
  });

  it('skips non-http URLs', () => {
    const item: RSSFeedItem = {
      enclosure: { url: 'data:image/png;base64,xxx' },
    };
    expect(extractImageUrl(item)).toBeUndefined();
  });

  it('normalizes protocol-relative image URLs', () => {
    const item: RSSFeedItem = {
      enclosure: { url: '//example.com/image.jpg' },
    };
    expect(extractImageUrl(item)).toBe('https://example.com/image.jpg');
  });
});
