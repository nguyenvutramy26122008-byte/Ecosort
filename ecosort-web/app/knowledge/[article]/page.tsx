'use client';

import { useParams, useRouter } from 'next/navigation';
import TopBar from '@/components/layout/TopBar';
import { getArticleById } from '@/constants/knowledgeData';




export default function ArticleDetailPage() {
  const params = useParams();
  const router = useRouter();
  const articleId = params.article as string;
  const article = getArticleById(articleId);

  if (!article) {
    return (
      <>
        <TopBar title="Bài viết" showBack onBack={() => router.back()} />
        <div className="flex-1 flex items-center justify-center">
          <p className="text-gray-500">Không tìm thấy bài viết</p>
        </div>
      </>
    );
  }

  // Parse inline markers: <<GREEN:text>>, <<RED:text>>
  const parseInlineContent = (text: string): React.ReactNode => {
    // Pattern to match <<GREEN:...>>, <<RED:...>>, and **bold**
    const parts = text.split(/(\<\<GREEN:[^>]+\>\>|\<\<RED:[^>]+\>\>|\*\*[^*]+\*\*)/g);

    return parts.map((part, i) => {
      if (part.startsWith('<<GREEN:')) {
        const content = part.replace(/\<\<GREEN:|\>\>/g, '');
        return (
          <span key={i} className="font-bold text-green-600">
            {content}
          </span>
        );
      }
      if (part.startsWith('<<RED:')) {
        const content = part.replace(/\<\<RED:|\>\>/g, '');
        return (
          <span key={i} className="font-bold text-red-500">
            {content}
          </span>
        );
      }
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <span key={i} className="font-bold">
            {part.replace(/\*\*/g, '')}
          </span>
        );
      }
      return part;
    });
  };

  // Simple markdown-like rendering
  const renderContent = (content: string) => {
    const paragraphs = content.split('\n\n');
    return paragraphs.map((paragraph, index) => {
      const trimmed = paragraph.trim();
      if (!trimmed) return null;

      // Bold header (**text**) at paragraph level
      if (trimmed.startsWith('**') && trimmed.endsWith('**')) {
        return (
          <h4 key={index} className="text-base font-bold text-gray-800 mt-4 mb-2">
            {trimmed.replace(/\*\*/g, '')}
          </h4>
        );
      }

      // List items (- item)
      if (trimmed.startsWith('- ')) {
        const items = trimmed.split('\n').filter(item => item.trim().startsWith('-'));
        return (
          <ul key={index} className="space-y-1 mb-3">
            {items.map((item, itemIndex) => (
              <li key={itemIndex} className="flex items-start gap-2">
                <span className="text-green-500">•</span>
                <span className="text-sm text-gray-600">{parseInlineContent(item.replace(/^- /, ''))}</span>
              </li>
            ))}
          </ul>
        );
      }

      // Regular paragraph
      return (
        <p key={index} className="text-sm text-gray-600 leading-relaxed mb-3">
          {parseInlineContent(trimmed)}
        </p>
      );
    });
  };

  return (
    <>
      <TopBar title="Bài viết" showBack onBack={() => router.back()} />
      <div className="flex-1 overflow-y-auto">
        {/* Header */}
        <div
          className="px-5 pt-6 pb-8 rounded-b-3xl"
          style={{
            background: `linear-gradient(135deg, ${article.gradientColors[0]}, ${article.gradientColors[1]})`,
          }}
        >
          <span className="text-5xl block mb-4 text-center">{article.icon}</span>
          <h1 className="text-2xl font-bold text-white text-center mb-2">{article.title}</h1>
          <p className="text-white/90 text-sm text-center mb-4">{article.subtitle}</p>
          <div className="flex justify-center">
            <span className="bg-white/20 text-white/90 text-xs px-3 py-1 rounded-full flex items-center gap-1">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              {article.readTime} đọc
            </span>
          </div>
        </div>

        {/* Content */}
        <div className="px-5 py-4">
          {renderContent(article.content)}
        </div>
      </div>
    </>
  );
}
