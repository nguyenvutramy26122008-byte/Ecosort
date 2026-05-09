'use client';

import { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { fetchRSSNews, type RSSArticle, type NewsCategory, NEWS_CATEGORIES } from '@/services/rssService';
import { fetchAQIData, clearAQICache, type AQIData } from '@/services/aqiService';
import { fetchWeatherData, clearWeatherCache, type WeatherData } from '@/services/weatherService';

const INITIAL_VISIBLE_COUNT = 6;
const LOAD_MORE_COUNT = 6;

export function useKnowledge() {
  const [articles, setArticles] = useState<RSSArticle[]>([]);
  const [aqi, setAqi] = useState<AQIData | null>(null);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [isLoadingWeather, setIsLoadingWeather] = useState(true);
  const [isLoadingRSS, setIsLoadingRSS] = useState(true);
  const [isLoadingAQI, setIsLoadingAQI] = useState(true);
  const [errorRSS, setErrorRSS] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState(false);
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_COUNT);
  const [selectedCategory, setSelectedCategory] = useState<NewsCategory>('all');

  const hasLoadedRef = useRef(false);
  const isFetchingRef = useRef(false);

  const loadRSS = useCallback(async (forceRefresh = false) => {
    if (isFetchingRef.current && !forceRefresh) return;

    isFetchingRef.current = true;
    setIsLoadingRSS(true);
    setErrorRSS(null);

    try {
      const result = await fetchRSSNews(forceRefresh);
      setArticles(result.articles);
      setIsOffline(result.isOffline);
    } catch (error) {
      console.error('Failed to load RSS:', error);
      setErrorRSS('Không thể tải tin tức');
    } finally {
      setIsLoadingRSS(false);
      isFetchingRef.current = false;
    }
  }, []);

  const loadAQI = useCallback(async () => {
    setIsLoadingAQI(true);

    try {
      const result = await fetchAQIData();
      if (result) {
        setAqi(result);
      }
    } catch (error) {
      console.error('Failed to load AQI:', error);
    } finally {
      setIsLoadingAQI(false);
    }
  }, []);

  const loadWeather = useCallback(async () => {
    setIsLoadingWeather(true);
    try {
      const result = await fetchWeatherData();
      if (result) setWeather(result);
    } catch (error) {
      console.error('Failed to load weather:', error);
    } finally {
      setIsLoadingWeather(false);
    }
  }, []);

  const refresh = useCallback(() => {
    clearAQICache();
    clearWeatherCache();
    loadRSS(true);
    loadAQI();
    loadWeather();
  }, [loadRSS, loadAQI, loadWeather]);

  const loadMore = useCallback(() => {
    setVisibleCount((prev) => prev + LOAD_MORE_COUNT);
  }, []);

  const changeCategory = useCallback((category: NewsCategory) => {
    setSelectedCategory(category);
    setVisibleCount(INITIAL_VISIBLE_COUNT);
  }, []);

  // Filter articles by selected category
  const filteredArticles = useMemo(() => {
    if (selectedCategory === 'all') {
      return articles;
    }
    return articles.filter((article) => article.category === selectedCategory);
  }, [articles, selectedCategory]);

  const visibleArticles = useMemo(() => {
    return filteredArticles.slice(0, visibleCount);
  }, [filteredArticles, visibleCount]);

  const hasMore = visibleCount < filteredArticles.length;

  // Get article counts per category
  const categoryCounts = useMemo(() => {
    const counts: Record<NewsCategory | 'other', number> = {
      'all': articles.length,
      'moi-truong': 0,
      'chuyen-doi-xanh': 0,
      'cong-nghe': 0,
      'chinh-sach': 0,
      'other': 0,
    };

    articles.forEach((article) => {
      if (counts[article.category] !== undefined) {
        counts[article.category]++;
      } else {
        counts.other++;
      }
    });

    return counts;
  }, [articles]);

  useEffect(() => {
    if (hasLoadedRef.current) return;
    hasLoadedRef.current = true;
    loadRSS();
    loadAQI();
    loadWeather();
  }, [loadRSS, loadAQI, loadWeather]);

  return {
    articles: visibleArticles,
    allArticles: articles,
    aqi,
    weather,
    isLoadingRSS,
    isLoadingAQI,
    isLoadingWeather,
    errorRSS,
    isOffline,
    refresh,
    visibleCount,
    loadMore,
    selectedCategory,
    changeCategory,
    filteredArticles,
    hasMore,
    categoryCounts,
    categories: NEWS_CATEGORIES,
  };
}
