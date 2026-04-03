'use client';

import { useState, useEffect, useCallback } from 'react';
import { fetchRSSNews, clearRSSCache, type RSSArticle } from '@/services/rssService';
import { fetchAQIData, clearAQICache, type AQIData } from '@/services/aqiService';

const INITIAL_VISIBLE_COUNT = 6;
const LOAD_MORE_COUNT = 6;

export function useKnowledge() {
  const [articles, setArticles] = useState<RSSArticle[]>([]);
  const [aqi, setAqi] = useState<AQIData | null>(null);
  const [isLoadingRSS, setIsLoadingRSS] = useState(true);
  const [isLoadingAQI, setIsLoadingAQI] = useState(true);
  const [errorRSS, setErrorRSS] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState(false);
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_COUNT);

  const loadRSS = useCallback(async (forceRefresh = false) => {
    setIsLoadingRSS(true);
    setErrorRSS(null);

    if (forceRefresh) {
      clearRSSCache();
    }

    try {
      const result = await fetchRSSNews();
      setArticles(result.articles);
      setIsOffline(result.isOffline);
    } catch (error) {
      console.error('Failed to load RSS:', error);
      setErrorRSS('Không thể tải tin tức');
    } finally {
      setIsLoadingRSS(false);
    }
  }, []);

  const loadAQI = useCallback(async () => {
    setIsLoadingAQI(true);

    try {
      const result = await fetchAQIData();
      setAqi(result);
    } catch (error) {
      console.error('Failed to load AQI:', error);
    } finally {
      setIsLoadingAQI(false);
    }
  }, []);

  const refresh = useCallback(() => {
    clearRSSCache();
    loadRSS(true);
    loadAQI();
  }, [loadRSS, loadAQI]);

  const loadMore = useCallback(() => {
    setVisibleCount((prev) => prev + LOAD_MORE_COUNT);
  }, []);

  useEffect(() => {
    loadRSS();
    loadAQI();
  }, [loadRSS, loadAQI]);

  return {
    articles,
    aqi,
    isLoadingRSS,
    isLoadingAQI,
    errorRSS,
    isOffline,
    refresh,
    visibleCount,
    loadMore,
  };
}
