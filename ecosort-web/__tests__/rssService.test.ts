import { describe, it, expect } from 'vitest';
import { getRelativeTime, NEWS_CATEGORIES } from '../services/rssService';

describe('getRelativeTime', () => {
  it('returns "Vừa xong" for future dates', () => {
    const future = new Date(Date.now() + 60000).toISOString();
    expect(getRelativeTime(future)).toBe('Vừa xong');
  });

  it('returns minutes for < 60 min', () => {
    const fiveMinAgo = new Date(Date.now() - 5 * 60000).toISOString();
    expect(getRelativeTime(fiveMinAgo)).toBe('5 phút trước');
  });

  it('returns hours for < 24 hours', () => {
    const threeHoursAgo = new Date(Date.now() - 3 * 3600000).toISOString();
    expect(getRelativeTime(threeHoursAgo)).toBe('3 giờ trước');
  });

  it('returns "hôm qua" for 1 day ago', () => {
    const yesterday = new Date(Date.now() - 86400000).toISOString();
    expect(getRelativeTime(yesterday)).toBe('hôm qua');
  });

  it('returns days for 2-6 days ago', () => {
    const threeDaysAgo = new Date(Date.now() - 3 * 86400000).toISOString();
    expect(getRelativeTime(threeDaysAgo)).toBe('3 ngày trước');
  });

  it('returns formatted date for 7+ days ago', () => {
    const twoWeeksAgo = new Date(Date.now() - 14 * 86400000).toISOString();
    const result = getRelativeTime(twoWeeksAgo);
    // Should be a locale date string (vi-VN format like "25/3/2026")
    expect(result).toMatch(/\d/);
    expect(result).not.toContain('trước');
  });
});

describe('NEWS_CATEGORIES', () => {
  it('has 5 categories including "all"', () => {
    expect(NEWS_CATEGORIES).toHaveLength(5);
  });

  it('first category is "all"', () => {
    expect(NEWS_CATEGORIES[0].id).toBe('all');
  });

  it('all categories have required fields', () => {
    NEWS_CATEGORIES.forEach((cat) => {
      expect(cat.id).toBeDefined();
      expect(cat.label).toBeDefined();
      expect(cat.icon).toBeDefined();
      expect(cat.color).toMatch(/^#[0-9A-F]{6}$/i);
      expect(Array.isArray(cat.keywords)).toBe(true);
    });
  });

  it('"all" has empty keywords', () => {
    const allCat = NEWS_CATEGORIES.find((c) => c.id === 'all');
    expect(allCat?.keywords).toHaveLength(0);
  });

  it('environment category exists with keywords', () => {
    const env = NEWS_CATEGORIES.find((c) => c.id === 'moi-truong');
    expect(env).toBeDefined();
    expect(env!.keywords.length).toBeGreaterThan(5);
    expect(env!.keywords).toContain('môi trường');
  });

  it('all non-"all" categories have at least 5 keywords', () => {
    NEWS_CATEGORIES.filter((c) => c.id !== 'all').forEach((cat) => {
      expect(cat.keywords.length).toBeGreaterThanOrEqual(5);
    });
  });
});
