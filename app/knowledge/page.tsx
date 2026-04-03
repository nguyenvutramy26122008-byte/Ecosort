'use client';

import { useRef, useState, useMemo } from 'react';
import Link from 'next/link';
import TopBar from '@/components/layout/TopBar';
import { quickTips, articles as knowledgeArticles, type Article } from '@/constants/knowledgeData';
import { NEWS_CATEGORIES } from '@/services/rssService';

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
      const listLine = line.replace('- ', '')
        .replace(/<<RED:(.*?)>>/g, '<span class="font-semibold text-red-600">$1</span>')
        .replace(/<<GREEN:(.*?)>>/g, '<span class="font-semibold text-green-600">$1</span>')
        .replace(/\*\*(.*?)\*\*/g, '<strong class="font-bold text-gray-900">$1</strong>');
      currentSection.content += `<li class="ml-4 mb-2 text-gray-700">${listLine}</li>`;
    } else if (line.trim()) {
      if (currentSection.isList) {
        sections.push(currentSection);
        currentSection = { content: '', isList: false };
      }
      let formattedLine = line
        .replace(/<<RED:(.*?)>>/g, '<span class="font-semibold text-red-600">$1</span>')
        .replace(/<<GREEN:(.*?)>>/g, '<span class="font-semibold text-green-600">$1</span>')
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

type ViewMode = 'list' | 'grid';

export default function KnowledgePage() {
  const [viewMode, setViewMode] = useState<ViewMode>('list');
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  return (
    <>
      <TopBar title="Kiến thức" />
      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        <div className="p-4 pb-20">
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

          {/* Kiến thức Section */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-base font-bold text-gray-800">Kiến thức</h3>
              <div className="flex bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-1.5 rounded-md transition-colors ${viewMode === 'list' ? 'bg-white shadow text-gray-800' : 'text-gray-500'}`}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
                  </svg>
                </button>
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-1.5 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-white shadow text-gray-800' : 'text-gray-500'}`}
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
                  </svg>
                </button>
              </div>
            </div>

            {viewMode === 'list' ? (
              knowledgeArticles.map((article) => (
                <KnowledgeListCard
                  key={article.id}
                  article={article}
                  onClick={() => setSelectedArticle(article)}
                />
              ))
            ) : (
              <div className="grid grid-cols-2 gap-3">
                {knowledgeArticles.map((article) => (
                  <KnowledgeGridCard
                    key={article.id}
                    article={article}
                    onClick={() => setSelectedArticle(article)}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal */}
      {selectedArticle && (
        <KnowledgeArticleModal
          article={selectedArticle}
          onClose={() => setSelectedArticle(null)}
        />
      )}
    </>
  );
}
