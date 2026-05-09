'use client';

import { useRef, useState, useEffect } from 'react';
import TopBar from '@/components/layout/TopBar';
import { useKnowledge } from '@/hooks/useKnowledge';
import { getRelativeTime, type RSSArticle, NEWS_CATEGORIES, type NewsCategory } from '@/services/rssService';

const VIETNAM_TIMEZONE = 'Asia/Ho_Chi_Minh';

function SkeletonGridCard() {
  return (
    <div className="bg-white rounded-xl overflow-hidden">
      <div className="h-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-[#f0fdf4] via-[#dcfce7] to-[#f0fdf4] bg-[length:200%_100%] animate-shimmer" />
      </div>
      <div className="p-3">
        <div className="h-5 rounded mb-2 w-3/4 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-[#f0fdf4] via-[#dcfce7] to-[#f0fdf4] bg-[length:200%_100%] animate-shimmer" />
        </div>
        <div className="h-4 rounded mb-1 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-[#f0fdf4] via-[#dcfce7] to-[#f0fdf4] bg-[length:200%_100%] animate-shimmer" />
        </div>
        <div className="h-4 rounded w-4/6 relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-[#f0fdf4] via-[#dcfce7] to-[#f0fdf4] bg-[length:200%_100%] animate-shimmer" />
        </div>
      </div>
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

// Modal for RSS articles (preview + open original)
function RSSArticleModal({
  article,
  onClose,
}: {
  article: RSSArticle;
  onClose: () => void;
}) {
  const category = NEWS_CATEGORIES.find(c => c.id === article.category);

  // Escape key support
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', handleKey);
    return () => document.removeEventListener('keydown', handleKey);
  }, [onClose]);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => { document.body.style.overflow = ''; };
  }, []);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center"
      role="dialog"
      aria-modal="true"
      aria-label={article.title}
    >
      <div
        className="fixed inset-0 bg-black/50"
        onClick={onClose}
        role="button"
        aria-label="Close dialog"
        tabIndex={-1}
      />
      <div className="relative bg-white w-full max-w-lg sm:rounded-2xl rounded-t-2xl max-h-[calc(100dvh-80px)] overflow-y-auto mb-[60px] sm:mb-0">
        <div className="h-2 bg-gradient-to-r" style={{ backgroundColor: category?.color || '#6B7280' }} />
        <div className="p-4">
          <div className="flex items-center justify-between mb-3">
            <span
              className="text-xs font-semibold px-2 py-1 rounded"
              style={{ backgroundColor: article.sourceColor + '20', color: article.sourceColor }}
            >
              {article.source}
            </span>
            <span className="text-xs text-gray-400">
              {new Date(article.pubDate).toLocaleString('vi-VN', { timeZone: VIETNAM_TIMEZONE })}
            </span>
          </div>
          <h2 className="text-lg font-bold text-gray-800 mb-3">{article.title}</h2>
          <div className="bg-gray-50 rounded-xl p-4 mb-4">
            <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
              {article.description}
            </p>
          </div>

          <a
            href={article.link}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full py-3.5 rounded-full bg-green-500 text-white font-bold text-center mb-3 active:scale-[0.98] transition-transform shadow-md hover:bg-green-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
            aria-label={`Đọc thêm: ${article.title}`}
          >
            <span aria-hidden="true">&#x1F4D6;</span> Đọc bài đầy đủ
          </a>

          <div className="flex gap-3">
            <button
              onClick={onClose}
              aria-label="Đóng bài"
              className="flex-1 py-3 rounded-full bg-gray-100 text-gray-700 font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
            >
              Đóng
            </button>
            <a
              href={article.link}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-3 rounded-full bg-green-500 text-white font-semibold text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
              aria-label={`Xem bài gốc: ${article.title}`}
            >
              Xem bài gốc
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

function CategoryTabs({
  categories,
  selectedCategory,
  onSelect,
  counts,
}: {
  categories: typeof NEWS_CATEGORIES;
  selectedCategory: string;
  onSelect: (id: string) => void;
  counts: Record<string, number>;
}) {
  return (
    <div className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-hide" role="tablist" aria-label="News categories">
      {categories.map((cat) => (
        <button
          key={cat.id}
          onClick={() => onSelect(cat.id)}
          role="tab"
          id={`tab-${cat.id}`}
          aria-selected={selectedCategory === cat.id}
          aria-controls={`tabpanel-${cat.id}`}
          aria-label={cat.label}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-full whitespace-nowrap text-sm font-medium transition-all active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 ${
            selectedCategory === cat.id ? 'text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
          style={selectedCategory === cat.id ? { backgroundColor: cat.color } : {}}
        >
          <span aria-hidden="true">{cat.icon}</span>
          <span>{cat.label}</span>
          {counts[cat.id] > 0 && (
            <span className={`text-xs px-1.5 py-0.5 rounded-full ${
              selectedCategory === cat.id ? 'bg-white/20' : 'bg-gray-200'
            }`}>
              {counts[cat.id]}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

function getPlaceholderGradient(category: string): string {
  const gradients: Record<string, string> = {
    'moi-truong': 'from-green-400 to-emerald-600',
    'chuyen-doi-xanh': 'from-blue-400 to-blue-600',
    'cong-nghe': 'from-purple-400 to-purple-600',
    'chinh-sach': 'from-orange-400 to-orange-600',
    'all': 'from-gray-400 to-gray-600',
  };
  return gradients[category] || gradients['all'];
}

function RSSGridCard({ article, onClick }: { article: RSSArticle; onClick: () => void }) {
  const category = NEWS_CATEGORIES.find(c => c.id === article.category);
  const gradient = getPlaceholderGradient(article.category);
  const hasImage = article.imageUrl && article.imageUrl.startsWith('http');
  const [imageError, setImageError] = useState(false);

  return (
    <button
      onClick={onClick}
      className="w-full text-left bg-white rounded-xl overflow-hidden shadow-sm active:scale-[0.98] transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
    >
      <div className="h-32 relative">
        {hasImage && !imageError ? (
          <img
            src={article.imageUrl}
            alt={article.title}
            className="w-full h-full object-cover"
            loading="lazy"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className={`h-32 bg-gradient-to-br ${gradient} flex items-center justify-center`}>
            <span className="text-4xl opacity-50">{category?.icon || '&#x1F4F0;'}</span>
          </div>
        )}
        <div className="absolute top-2 left-2">
          <span
            className="text-xs font-semibold px-2 py-1 rounded"
            style={{ backgroundColor: 'rgba(255,255,255,0.9)', color: article.sourceColor }}
          >
            {article.source}
          </span>
        </div>
      </div>
      <div className="p-3">
        <h4 className="font-semibold text-gray-800 mb-1 line-clamp-2 text-sm">{article.title}</h4>
        <div className="flex items-center justify-between">
          <span className="text-xs text-gray-400">{getRelativeTime(article.pubDate)}</span>
          {category && <span className="text-xs text-gray-400">{category.icon}</span>}
        </div>
      </div>
    </button>
  );
}

import { getWeatherIcon, getUVLevel, getWeatherEcoTip } from '@/services/weatherService';

export default function TinTucPage() {
  const {
    articles: rssArticles,
    aqi,
    weather,
    isLoadingRSS,
    isLoadingAQI,
    isLoadingWeather,
    errorRSS,
    isOffline,
    refresh,
    loadMore,
    selectedCategory,
    changeCategory,
    filteredArticles,
    hasMore,
    categoryCounts,
    categories,
  } = useKnowledge();

  // View mode fixed as grid
  const [selectedRSSArticle, setSelectedRSSArticle] = useState<RSSArticle | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  
  return (
    <>
      <TopBar title="Tin tức" />
      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        <div className="p-4 pb-20">
          {/* Offline indicator */}
          {isOffline && (
            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 mb-4 flex items-center gap-2" role="alert">
              <span aria-hidden="true">&#x1F4F4;</span>
              <p className="text-sm text-amber-700">Bạn đang offline. Hiển thị dữ liệu đã lưu.</p>
            </div>
          )}

          {/* RSS error banner */}
          {errorRSS && !isLoadingRSS && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3 mb-4 flex items-center gap-2" role="alert">
              <span aria-hidden="true">&#x26A0;&#xFE0F;</span>
              <p className="text-sm text-red-700">{errorRSS}</p>
            </div>
          )}

          {/* AQI Widget */}
          {isLoadingAQI ? (
            <AQIWidgetSkeleton />
          ) : aqi ? (
            <div className="bg-white rounded-xl p-4 mb-4 shadow-sm" aria-label={`Air quality in Hai Phong: ${aqi.level}, AQI ${aqi.aqi}`}>
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: aqi.color + '20' }}>
                  <span className="text-xl" aria-hidden="true">&#x1F32C;&#xFE0F;</span>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-500">Chất lượng không khí - Hải Phòng</p>
                  <p className="text-xs text-gray-400">
                    Cập nhật: {new Date(aqi.updatedAt).toLocaleString('vi-VN', { timeZone: VIETNAM_TIMEZONE })}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-3xl font-bold" style={{ color: aqi.color }}>{aqi.aqi}</div>
                <div>
                  <span className="px-3 py-1 rounded-full text-sm font-semibold text-white" style={{ backgroundColor: aqi.color }}>
                    {aqi.emoji} {aqi.level}
                  </span>
                  <p className="text-xs text-gray-400 mt-1">Chất gây ô nhiễm: {aqi.dominantPollutant}</p>
                </div>
              </div>
            </div>
          ) : null}

          {/* Weather Widget */}
          {isLoadingWeather ? (
            <div className="bg-white rounded-xl p-4 mb-4 animate-pulse">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 bg-gray-200 rounded-full" />
                <div className="h-5 bg-gray-200 rounded w-48" />
              </div>
              <div className="flex gap-2">
                {[1,2,3,4,5].map(i => (
                  <div key={i} className="flex-1 h-16 bg-gray-200 rounded-lg" />
                ))}
              </div>
            </div>
          ) : weather ? (
            <div className="bg-white rounded-xl p-4 mb-4 shadow-sm">
              {/* Current weather */}
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center">
                  <span className="text-2xl">{getWeatherIcon(weather.current.icon)}</span>
                </div>
                <div className="flex-1">
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold text-gray-800">{weather.current.temp}°C</span>
                    <span className="text-sm text-gray-400">Cảm giác {weather.current.feels_like}°</span>
                  </div>
                  <p className="text-sm text-gray-500 capitalize">{weather.current.description}</p>
                </div>
              </div>

              {/* Quick stats */}
              <div className="flex gap-3 mb-3 text-xs text-gray-500">
                <span>💧 {weather.current.humidity}%</span>
                <span>💨 {weather.current.wind_speed} m/s</span>
                {weather.current.uvi > 0 && (
                  <span style={{ color: getUVLevel(weather.current.uvi).color }}>
                    ☀️ UV {weather.current.uvi} ({getUVLevel(weather.current.uvi).label})
                  </span>
                )}
              </div>

              {/* 5-day forecast */}
              {weather.daily.length > 0 && (
                <div className="flex gap-1.5 overflow-x-auto scrollbar-hide">
                  {weather.daily.map((day, i) => {
                    const date = new Date(day.dt * 1000);
                    const dayLabel = i === 0 ? 'Nay' : date.toLocaleDateString('vi-VN', { weekday: 'short' }).replace('Th ', 'T');
                    return (
                      <div key={day.dt} className="flex-1 min-w-[52px] bg-gray-50 rounded-lg p-1.5 text-center">
                        <p className="text-[10px] font-medium text-gray-400">{dayLabel}</p>
                        <p className="text-base my-0.5">{getWeatherIcon(day.icon)}</p>
                        <p className="text-[11px] font-semibold text-gray-700">{day.temp_max}°</p>
                        <p className="text-[10px] text-gray-400">{day.temp_min}°</p>
                        {day.pop > 0 && (
                          <p className="text-[9px] text-blue-500">🌧 {day.pop}%</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Eco tip */}
              <div className="mt-3 px-3 py-2 bg-green-50 rounded-lg">
                <p className="text-xs text-green-700">{getWeatherEcoTip(weather.current)}</p>
              </div>
            </div>
          ) : null}

          {/* Disaster Alerts Banner */}
          {weather?.alerts && weather.alerts.length > 0 && (
            <div className="mb-4 space-y-2">
              {weather.alerts.map((alert, i) => (
                <div
                  key={i}
                  className="bg-red-50 border border-red-200 rounded-xl p-3 flex items-start gap-2"
                  role="alert"
                >
                  <span className="text-lg mt-0.5">🚨</span>
                  <div className="flex-1">
                    <p className="text-sm font-bold text-red-700">{alert.event}</p>
                    <p className="text-xs text-red-600 mt-0.5 line-clamp-2">{alert.description}</p>
                    <p className="text-xs text-red-400 mt-1">
                      {new Date(alert.start * 1000).toLocaleString('vi-VN', { timeZone: VIETNAM_TIMEZONE })} →{' '}
                      {new Date(alert.end * 1000).toLocaleString('vi-VN', { timeZone: VIETNAM_TIMEZONE })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-gray-800">Tin mới nhất</h3>
              <button
                onClick={refresh}
                aria-label="Refresh news"
                className="w-12 h-12 flex items-center justify-center rounded-full hover:bg-gray-100 active:scale-95 transition-transform focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
                title="Refresh"
              >
                <svg className={`w-4 h-4 text-gray-500 ${isLoadingRSS ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              </button>
            </div>

            {/* Category Tabs */}
            <CategoryTabs
              categories={categories}
              selectedCategory={selectedCategory}
              onSelect={(id) => changeCategory(id as NewsCategory)}
              counts={categoryCounts}
            />

            {/* Articles - Grid View by default */}
            <div
              id={`tabpanel-${selectedCategory}`}
              role="tabpanel"
              aria-labelledby={`tab-${selectedCategory}`}
            >
              {isLoadingRSS ? (
                <div className="grid grid-cols-2 gap-3">
                  <SkeletonGridCard />
                  <SkeletonGridCard />
                  <SkeletonGridCard />
                  <SkeletonGridCard />
                </div>
              ) : filteredArticles.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  <p className="text-lg mb-2" aria-hidden="true">&#x1F4ED;</p>
                  <p>Không có bài nào</p>
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    {rssArticles.map((article) => (
                      <RSSGridCard
                        key={article.id}
                        article={article}
                        onClick={() => setSelectedRSSArticle(article)}
                      />
                    ))}
                  </div>

                  {hasMore && (
                    <button
                      onClick={loadMore}
                      className="w-full py-3 mt-3 text-center text-green-600 font-semibold bg-green-50 rounded-xl active:bg-green-100 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500"
                    >
                      Xem thêm ({filteredArticles.length - rssArticles.length} bài)
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal */}
      {selectedRSSArticle && (
        <RSSArticleModal
          article={selectedRSSArticle}
          onClose={() => setSelectedRSSArticle(null)}
        />
      )}
    </>
  );
}
