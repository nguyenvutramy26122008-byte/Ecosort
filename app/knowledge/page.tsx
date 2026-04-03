'use client';

import { useRef, useState, useMemo } from 'react';
import Link from 'next/link';
import TopBar from '@/components/layout/TopBar';
import { quickTips, articles as knowledgeArticles, type Article } from '@/constants/knowledgeData';
import { useKnowledge } from '@/hooks/useKnowledge';
import { getRelativeTime, type RSSArticle, NEWS_CATEGORIES, type NewsCategory } from '@/services/rssService';

function renderFormattedContent(content: string): { title?: string; sections: { heading?: string; content: string; isList: boolean }[] } {
  const lines = content.split('\n');
  const sections: { heading?: string; content: string; isList: boolean }[] = [];
  let currentSection: { heading?: string; content: string; isList: boolean } = { content: '', isList: false };

  for (const line of lines) {
    if (line.startsWith('## ')) {
      if (currentSection.content || currentSection.heading) {
        sections.push(currentSection);
      }
      currentSection = { heading: line.replace('## ', ''), content: '', isList: false };
    } else if (line.startsWith('- ')) {
      if (!currentSection.isList && currentSection.content) {
        sections.push(currentSection);
        currentSection = { content: '', isList: false };
      }
      currentSection.isList = true;
      currentSection.content += `<li class="ml-4 mb-2 text-gray-700">${line.replace('- ', '')}</li>`;
    } else if (line.trim()) {
      if (currentSection.isList) {
        sections.push(currentSection);
        currentSection = { content: '', isList: false };
      }
      // Format inline markdown
      let formattedLine = line
        .replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-gray-900">$1</strong>')
        .replace(/\*(.*?)\*/g, '<em class="italic">$1</em>');
      currentSection.content += (currentSection.content ? '<br/>' : '') + formattedLine;
    }
  }

  if (currentSection.content || currentSection.heading) {
    sections.push(currentSection);
  }

  return { sections };
}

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

function SkeletonGridCard() {
  return (
    <div className="bg-white rounded-xl overflow-hidden animate-pulse">
      <div className="h-32 bg-gray-200" />
      <div className="p-3">
        <div className="h-5 bg-gray-200 rounded mb-2 w-3/4" />
        <div className="h-4 bg-gray-200 rounded mb-1" />
        <div className="h-4 bg-gray-200 rounded w-4/6" />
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

// Modal for knowledge articles (full content - beautifully formatted)
function KnowledgeArticleModal({
  article,
  onClose,
}: {
  article: Article;
  onClose: () => void;
}) {
  const category = NEWS_CATEGORIES.find(c => c.id === article.category);
  const { sections } = useMemo(() => renderFormattedContent(article.content), [article.content]);

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white w-full max-w-lg sm:rounded-2xl rounded-t-2xl max-h-[85vh] overflow-y-auto">
        <div className="h-2 bg-gradient-to-r" style={{ backgroundColor: category?.color || '#6B7280' }} />
        <div className="p-4">
          <div className="flex items-center gap-2 mb-2">
            {category && (
              <span
                className="text-xs font-semibold px-2 py-1 rounded"
                style={{ backgroundColor: category.color + '20', color: category.color }}
              >
                {category.icon} {category.label}
              </span>
            )}
            <span className="text-xs text-gray-400 ml-auto">{article.readTime}</span>
          </div>
          <h2 className="text-lg font-bold text-gray-800 mb-1">{article.title}</h2>
          <p className="text-sm text-gray-500 mb-4">{article.subtitle}</p>

          <div className="space-y-4">
            {sections.map((section, idx) => (
              <div key={idx}>
                {section.heading && (
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-1 h-5 rounded-full" style={{ backgroundColor: category?.color || '#6B7280' }} />
                    <h3 className="text-sm font-bold text-gray-800">{section.heading}</h3>
                  </div>
                )}
                {section.isList ? (
                  <ul
                    className="ml-4 space-y-1.5"
                    dangerouslySetInnerHTML={{ __html: `<ul class="list-disc list-inside space-y-1.5 text-gray-700">${section.content}</ul>` }}
                  />
                ) : (
                  <p
                    className="text-sm text-gray-700 leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: section.content }}
                  />
                )}
              </div>
            ))}
          </div>

          <button
            onClick={onClose}
            className="w-full py-3 rounded-full bg-gray-100 text-gray-700 font-semibold mt-6"
          >
            Đóng
          </button>
        </div>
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

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative bg-white w-full max-w-lg sm:rounded-2xl rounded-t-2xl max-h-[85vh] overflow-y-auto">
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
              {new Date(article.pubDate).toLocaleString('vi-VN')}
            </span>
          </div>
          <h2 className="text-lg font-bold text-gray-800 mb-3">{article.title}</h2>
          <div className="bg-gray-50 rounded-xl p-4 mb-4">
            <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">
              {article.description}
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 py-3 rounded-full bg-gray-100 text-gray-700 font-semibold"
            >
              Đóng
            </button>
            <a
              href={article.link}
              target="_blank"
              rel="noopener noreferrer"
              className="flex-1 py-3 rounded-full bg-green-500 text-white font-semibold text-center"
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
    <div className="flex gap-2 overflow-x-auto pb-2 mb-4 scrollbar-hide">
      {categories.map((cat) => (
        <button
          key={cat.id}
          onClick={() => onSelect(cat.id)}
          className={`flex items-center gap-1.5 px-3 py-2 rounded-full whitespace-nowrap text-sm font-medium transition-all active:scale-95 ${
            selectedCategory === cat.id ? 'text-white shadow-md' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
          style={selectedCategory === cat.id ? { backgroundColor: cat.color } : {}}
        >
          <span>{cat.icon}</span>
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

function KnowledgeListCard({ article, onClick }: { article: Article; onClick: () => void }) {
  const category = NEWS_CATEGORIES.find(c => c.id === article.category);

  return (
    <button
      onClick={onClick}
      className="w-full text-left bg-white rounded-xl p-4 mb-3 shadow-sm active:scale-[0.98] transition-transform"
    >
      <div className="flex items-center gap-2 mb-2">
        {category && (
          <span
            className="text-xs font-semibold px-2 py-1 rounded"
            style={{ backgroundColor: category.color + '20', color: category.color }}
          >
            {category.icon} {category.label}
          </span>
        )}
        <span className="text-xs text-gray-400 ml-auto">{article.readTime}</span>
      </div>
      <h4 className="font-semibold text-gray-800 mb-1 line-clamp-2">{article.title}</h4>
      <p className="text-sm text-gray-500 line-clamp-2">{article.subtitle}</p>
    </button>
  );
}

function KnowledgeGridCard({ article, onClick }: { article: Article; onClick: () => void }) {
  const category = NEWS_CATEGORIES.find(c => c.id === article.category);
  const gradient = getPlaceholderGradient(article.category);

  return (
    <button
      onClick={onClick}
      className="w-full text-left bg-white rounded-xl overflow-hidden shadow-sm active:scale-[0.98] transition-transform"
    >
      <div className={`h-32 bg-gradient-to-br ${gradient} flex items-center justify-center relative`}>
        <span className="text-4xl opacity-50">{article.icon}</span>
        {category && (
          <div className="absolute top-2 left-2">
            <span
              className="text-xs font-semibold px-2 py-1 rounded"
              style={{ backgroundColor: 'rgba(255,255,255,0.9)', color: category.color }}
            >
              {category.icon}
            </span>
          </div>
        )}
      </div>
      <div className="p-3">
        <h4 className="font-semibold text-gray-800 mb-1 line-clamp-2 text-sm">{article.title}</h4>
        <span className="text-xs text-gray-400">{article.readTime}</span>
      </div>
    </button>
  );
}

function RSSListCard({ article, onClick }: { article: RSSArticle; onClick: () => void }) {
  const category = NEWS_CATEGORIES.find(c => c.id === article.category);

  return (
    <button
      onClick={onClick}
      className="w-full text-left bg-white rounded-xl p-4 mb-3 shadow-sm active:scale-[0.98] transition-transform"
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span
            className="text-xs font-semibold px-2 py-1 rounded"
            style={{ backgroundColor: article.sourceColor + '20', color: article.sourceColor }}
          >
            {article.source}
          </span>
          {category && (
            <span className="text-xs text-gray-400">{category.icon}</span>
          )}
        </div>
        <span className="text-xs text-gray-400">{getRelativeTime(article.pubDate)}</span>
      </div>
      <h4 className="font-semibold text-gray-800 mb-1 line-clamp-2">{article.title}</h4>
      <p className="text-sm text-gray-500 line-clamp-2">{article.description}</p>
    </button>
  );
}

function RSSGridCard({ article, onClick }: { article: RSSArticle; onClick: () => void }) {
  const category = NEWS_CATEGORIES.find(c => c.id === article.category);
  const gradient = getPlaceholderGradient(article.category);
  const hasImage = article.imageUrl && article.imageUrl.startsWith('http');

  return (
    <button
      onClick={onClick}
      className="w-full text-left bg-white rounded-xl overflow-hidden shadow-sm active:scale-[0.98] transition-transform"
    >
      <div className="h-32 relative">
        {hasImage ? (
          <img
            src={article.imageUrl}
            alt={article.title}
            className="w-full h-full object-cover"
            onError={(e) => {
              (e.target as HTMLImageElement).parentElement!.className = `h-32 bg-gradient-to-br ${gradient} flex items-center justify-center`;
              (e.target as HTMLImageElement).style.display = 'none';
            }}
          />
        ) : (
          <div className={`h-32 bg-gradient-to-br ${gradient} flex items-center justify-center`}>
            <span className="text-4xl opacity-50">{category?.icon || '📰'}</span>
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

type ViewMode = 'list' | 'grid';

export default function KnowledgePage() {
  const {
    articles: rssArticles,
    aqi,
    isLoadingRSS,
    isLoadingAQI,
    refresh,
    loadMore,
    selectedCategory,
    changeCategory,
    filteredArticles,
    hasMore,
    categoryCounts,
    categories,
  } = useKnowledge();

  const [knowledgeViewMode, setKnowledgeViewMode] = useState<ViewMode>('list');
  const [rssViewMode, setRssViewMode] = useState<ViewMode>('list');
  const [selectedKnowledgeArticle, setSelectedKnowledgeArticle] = useState<Article | null>(null);
  const [selectedRSSArticle, setSelectedRSSArticle] = useState<RSSArticle | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  const visibleRSSArticles = rssArticles;
  const hasMoreRSS = hasMore;

  return (
    <>
      <TopBar title="Kiến thức" />
      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        <div className="p-4 pb-20">
          {/* AQI Widget */}
          {isLoadingAQI ? (
            <AQIWidgetSkeleton />
          ) : aqi ? (
            <div className="bg-white rounded-xl p-4 mb-4 shadow-sm">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ backgroundColor: aqi.color + '20' }}>
                  <span className="text-xl">🌬️</span>
                </div>
                <div className="flex-1">
                  <p className="text-sm text-gray-500">Chất lượng không khí Hải Phòng</p>
                  <p className="text-xs text-gray-400">
                    Cập nhật: {new Date(aqi.updatedAt).toLocaleString('vi-VN')}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-3xl font-bold" style={{ color: aqi.color }}>{aqi.aqi}</div>
                <div>
                  <span className="px-3 py-1 rounded-full text-sm font-semibold text-white" style={{ backgroundColor: aqi.color }}>
                    {aqi.emoji} {aqi.level}
                  </span>
                  <p className="text-xs text-gray-400 mt-1">Chất: {aqi.dominantPollutant}</p>
                </div>
              </div>
            </div>
          ) : null}

          {/* Quick Tips Section */}
          <div className="mb-6">
            <h3 className="text-base font-bold text-gray-800 mb-3">Hướng dẫn phân loại rác</h3>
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

          {/* ========== SECTION 1: KIẾN THỨC (Static) ========== */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-gray-800">Kiến thức</h3>
              <div className="flex bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setKnowledgeViewMode('list')}
                  className={`p-1.5 rounded-md transition-colors ${knowledgeViewMode === 'list' ? 'bg-white shadow text-gray-800' : 'text-gray-500'}`}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                  </svg>
                </button>
                <button
                  onClick={() => setKnowledgeViewMode('grid')}
                  className={`p-1.5 rounded-md transition-colors ${knowledgeViewMode === 'grid' ? 'bg-white shadow text-gray-800' : 'text-gray-500'}`}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                  </svg>
                </button>
              </div>
            </div>

            {knowledgeViewMode === 'list' ? (
              knowledgeArticles.map((article) => (
                <KnowledgeListCard
                  key={article.id}
                  article={article}
                  onClick={() => setSelectedKnowledgeArticle(article)}
                />
              ))
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {knowledgeArticles.map((article) => (
                  <KnowledgeGridCard
                    key={article.id}
                    article={article}
                    onClick={() => setSelectedKnowledgeArticle(article)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* ========== SECTION 2: TIN TỨC (RSS Online) ========== */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-gray-800">Tin tức môi trường</h3>
              <div className="flex items-center gap-2">
                <div className="flex bg-gray-100 rounded-lg p-1">
                  <button
                    onClick={() => setRssViewMode('list')}
                    className={`p-1.5 rounded-md transition-colors ${rssViewMode === 'list' ? 'bg-white shadow text-gray-800' : 'text-gray-500'}`}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                    </svg>
                  </button>
                  <button
                    onClick={() => setRssViewMode('grid')}
                    className={`p-1.5 rounded-md transition-colors ${rssViewMode === 'grid' ? 'bg-white shadow text-gray-800' : 'text-gray-500'}`}
                  >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                    </svg>
                  </button>
                </div>
                <button
                  onClick={refresh}
                  className="p-2 rounded-full hover:bg-gray-100 active:scale-95 transition-transform"
                  title="Làm mới"
                >
                  <svg className={`w-4 h-4 text-gray-500 ${isLoadingRSS ? 'animate-spin' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Category Tabs */}
            <CategoryTabs
              categories={categories}
              selectedCategory={selectedCategory}
              onSelect={(id) => changeCategory(id as NewsCategory)}
              counts={categoryCounts}
            />

            {/* Articles */}
            {isLoadingRSS ? (
              rssViewMode === 'list' ? (
                <>
                  <SkeletonCard />
                  <SkeletonCard />
                  <SkeletonCard />
                </>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <SkeletonGridCard />
                  <SkeletonGridCard />
                  <SkeletonGridCard />
                  <SkeletonGridCard />
                </div>
              )
            ) : filteredArticles.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <p className="text-lg mb-2">📭</p>
                <p>Không có bài viết nào</p>
              </div>
            ) : (
              <>
                {rssViewMode === 'list' ? (
                  visibleRSSArticles.map((article) => (
                    <RSSListCard
                      key={article.id}
                      article={article}
                      onClick={() => setSelectedRSSArticle(article)}
                    />
                  ))
                ) : (
                  <div className="grid grid-cols-2 gap-3">
                    {visibleRSSArticles.map((article) => (
                      <RSSGridCard
                        key={article.id}
                        article={article}
                        onClick={() => setSelectedRSSArticle(article)}
                      />
                    ))}
                  </div>
                )}

                {hasMoreRSS && (
                  <button
                    onClick={loadMore}
                    className="w-full py-3 mt-3 text-center text-green-600 font-semibold bg-green-50 rounded-xl active:bg-green-100 transition-colors"
                  >
                    Xem thêm ({filteredArticles.length - visibleRSSArticles.length} bài)
                  </button>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* Modals */}
      {selectedKnowledgeArticle && (
        <KnowledgeArticleModal
          article={selectedKnowledgeArticle}
          onClose={() => setSelectedKnowledgeArticle(null)}
        />
      )}
      {selectedRSSArticle && (
        <RSSArticleModal
          article={selectedRSSArticle}
          onClose={() => setSelectedRSSArticle(null)}
        />
      )}
    </>
  );
}
