'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import TopBar from '@/components/layout/TopBar';
import { quickTips } from '@/constants/knowledgeData';
import { useKnowledge } from '@/hooks/useKnowledge';
import { getRelativeTime } from '@/services/rssService';

function SkeletonCard() {
  return (
    <div className="bg-white rounded-xl p-4 mb-3 animate-pulse">
      <div className="flex items-center gap-2 mb-2">
        <div className="h-5 w-16 bg-gray-200 rounded" />
        <div className="h-4 w-20 bg-gray-200 rounded ml-auto" />
      </div>
      <div className="h-5 bg-gray-200 rounded mb-2 w-3/4" />
      <div className="h-4 bg-gray-200 rounded mb-1" />
      <div className="h-4 bg-gray-200 rounded mb-1 w-5/6" />
      <div className="h-4 bg-gray-200 rounded w-4/6" />
    </div>
  );
}

function AQIWidgetSkeleton() {
  return (
    <div className="bg-white rounded-xl p-4 mb-4 animate-pulse">
      <div className="flex items-center gap-3 mb-3">
        <div className="w-10 h-10 bg-gray-200 rounded-full" />
        <div className="h-5 bg-gray-200 rounded w-48" />
      </div>
      <div className="flex items-center gap-3">
        <div className="h-12 w-16 bg-gray-200 rounded" />
        <div className="h-6 w-24 bg-gray-200 rounded" />
      </div>
    </div>
  );
}

export default function KnowledgePage() {
  const {
    articles,
    aqi,
    isLoadingRSS,
    isLoadingAQI,
    isOffline,
    refresh,
    visibleCount,
    loadMore,
  } = useKnowledge();

  const [isRefreshing, setIsRefreshing] = useState(false);
  const [startY, setStartY] = useState(0);
  const [isPulling, setIsPulling] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    refresh();
    setTimeout(() => setIsRefreshing(false), 1000);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    if (scrollRef.current && scrollRef.current.scrollTop === 0) {
      setStartY(e.touches[0].clientY);
      setIsPulling(true);
    }
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isPulling || scrollRef.current?.scrollTop !== 0) return;
    const currentY = e.touches[0].clientY;
    const diff = currentY - startY;
    if (diff > 60) {
      handleRefresh();
      setIsPulling(false);
    }
  };

  const handleTouchEnd = () => {
    setIsPulling(false);
  };

  const visibleArticles = articles.slice(0, visibleCount);
  const hasMore = visibleCount < articles.length;

  return (
    <>
      <TopBar title="Kiến thức" />
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div className="p-4 pb-20">
          {/* Offline Banner */}
          {isOffline && (
            <div className="bg-amber-100 border border-amber-300 text-amber-700 text-xs px-3 py-2 rounded-lg mb-4 flex items-center gap-2">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Đang dùng dữ liệu offline
            </div>
          )}

          {/* Pull to refresh indicator */}
          {isRefreshing && (
            <div className="text-center text-sm text-green-600 mb-2 animate-pulse">
              Đang cập nhật...
            </div>
          )}

          {/* AQI Widget */}
          {isLoadingAQI ? (
            <AQIWidgetSkeleton />
          ) : aqi ? (
            <div className="bg-white rounded-xl p-4 mb-4 shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: aqi.color + '20' }}>
                  <span className="text-xl">🌬️</span>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Chất lượng không khí Hải Phòng</p>
                  <p className="text-xs text-gray-400">
                    Cập nhật: {new Date(aqi.updatedAt).toLocaleString('vi-VN')}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div
                  className="text-3xl font-bold"
                  style={{ color: aqi.color }}
                >
                  {aqi.aqi}
                </div>
                <div>
                  <span
                    className="px-3 py-1 rounded-full text-sm font-semibold text-white"
                    style={{ backgroundColor: aqi.color }}
                  >
                    {aqi.emoji} {aqi.level}
                  </span>
                  <p className="text-xs text-gray-400 mt-1">
                    Chất gây ô nhiễm chính: {aqi.dominantPollutant}
                  </p>
                </div>
              </div>
            </div>
          ) : null}

          {/* Quick Tips Section */}
          <div className="mb-6">
            <h3 className="text-base font-bold text-gray-800 mb-3">
              Hướng dẫn phân loại rác
            </h3>
            <div className="flex flex-wrap justify-between">
              {quickTips.map((tip) => (
                <Link
                  key={tip.id}
                  href={`/waste-types/${tip.id}`}
                  className="w-[48%] flex items-center gap-2 py-3 px-3 rounded-xl mb-2.5 active:scale-95 transition-transform"
                  style={{ backgroundColor: tip.color }}
                >
                  <span className="text-xl">{tip.icon}</span>
                  <span className="text-white text-xs font-semibold flex-1">{tip.title}</span>
                  <svg className="w-4 h-4 text-white/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              ))}
            </div>
          </div>

          {/* RSS News Section */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-gray-800">
                Tin tức môi trường
              </h3>
              {!isLoadingRSS && articles.length > 0 && (
                <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full font-medium">
                  {articles.length} bài
                </span>
              )}
            </div>

            {isLoadingRSS ? (
              <>
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
              </>
            ) : (
              <>
                {visibleArticles.map((article) => (
                  <a
                    key={article.id}
                    href={article.link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block bg-white rounded-xl p-4 mb-3 shadow-sm active:scale-[0.98] transition-transform"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span
                        className="text-xs font-semibold px-2 py-1 rounded"
                        style={{
                          backgroundColor: article.sourceColor + '20',
                          color: article.sourceColor,
                        }}
                      >
                        {article.source}
                      </span>
                      <span className="text-xs text-gray-400">
                        {getRelativeTime(article.pubDate)}
                      </span>
                    </div>
                    <h4 className="font-semibold text-gray-800 mb-1 line-clamp-2">
                      {article.title}
                    </h4>
                    <p className="text-sm text-gray-500 line-clamp-3">
                      {article.description}
                    </p>
                  </a>
                ))}

                {hasMore && (
                  <button
                    onClick={loadMore}
                    className="w-full py-3 text-center text-green-600 font-semibold bg-green-50 rounded-xl active:bg-green-100 transition-colors"
                  >
                    Xem thêm ({articles.length - visibleCount} bài)
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </>
  );
}
