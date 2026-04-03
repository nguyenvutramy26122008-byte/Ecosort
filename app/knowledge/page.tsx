'use client';

import Link from 'next/link';
import TopBar from '@/components/layout/TopBar';
import ArticleCard from '@/components/knowledge/ArticleCard';
import { quickTips, articles } from '@/constants/knowledgeData';

export default function KnowledgePage() {
  return (
    <>
      <TopBar title="Kiến thức" />
      <div className="flex-1 overflow-y-auto p-4 pb-20">
        <div className="mb-4">
          <h2 className="text-lg font-bold text-gray-800 mb-1">Kiến thức xanh</h2>
          <p className="text-sm text-gray-500">
            Tìm hiểu về bảo vệ môi trường và chuyển đổi xanh
          </p>
        </div>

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

        {/* Articles Section */}
        <div>
          <h3 className="text-base font-bold text-gray-800 mb-3">
            Kiến thức chuyển đổi xanh
          </h3>
          {articles.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      </div>
    </>
  );
}
