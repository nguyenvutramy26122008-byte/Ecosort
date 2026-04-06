import Link from 'next/link';
import { Article } from '@/constants/knowledgeData';

interface ArticleCardProps {
  article: Article;
}

export default function ArticleCard({ article }: ArticleCardProps) {
  return (
    <Link
      href={`/knowledge/${article.id}`}
      className="w-full rounded-2xl p-5 mb-4 shadow-md active:scale-[0.98] transition-transform min-h-[180px] flex flex-col"
      style={{
        background: `linear-gradient(135deg, ${article.gradientColors[0]}, ${article.gradientColors[1]})`,
      }}
    >
      <div className="flex justify-between items-start mb-3">
        <span className="text-4xl">{article.icon}</span>
        <span className="bg-white/20 text-white/90 text-xs px-2 py-1 rounded-full flex items-center gap-1">
          <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          {article.readTime}
        </span>
      </div>
      <h3 className="text-white font-bold text-lg mb-2">{article.title}</h3>
      <p className="text-white/85 text-sm mb-4 line-clamp-2">{article.subtitle}</p>
      <div className="mt-auto flex items-center text-white text-sm font-semibold">
        <span>Đọc bài</span>
        <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
      </div>
    </Link>
  );
}
