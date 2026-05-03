'use client';

import Image from 'next/image';
import { useState, useRef, useEffect } from 'react';
import type { ReactNode } from 'react';
import { MessageCircle, Send, X } from 'lucide-react';
import {
  isTopicAllowed,
  FALLBACK_RESPONSE,
  checkRateLimit,
  recordMessage,
  RATE_LIMIT_MESSAGE,
} from '@/utils/chatGuard';

// Lightweight markdown renderer — handles **bold**, bullet lists, numbered lists
function renderInline(text: string): ReactNode[] {
  return text.split(/(\*\*[^*\n]+\*\*)/g).map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return (
        <strong key={i} className="font-semibold text-green-700 bg-green-50 px-0.5 rounded-sm">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return part || null;
  });
}

function renderBotMessage(text: string): ReactNode {
  const lines = text.split('\n');
  const blocks: ReactNode[] = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Bullet list (- or *)
    if (/^[-*]\s+/.test(line)) {
      const bullets: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i])) {
        bullets.push(lines[i].replace(/^[-*]\s+/, ''));
        i++;
      }
      blocks.push(
        <ul key={key++} className="my-1.5 space-y-1">
          {bullets.map((b, j) => (
            <li key={j} className="flex gap-1.5 items-start">
              <span className="text-green-500 shrink-0 mt-0.5 text-xs">●</span>
              <span>{renderInline(b)}</span>
            </li>
          ))}
        </ul>
      );
      continue;
    }

    // Numbered list (1. 2. 3.)
    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i])) {
        items.push(lines[i].replace(/^\d+\.\s+/, ''));
        i++;
      }
      blocks.push(
        <ol key={key++} className="my-1.5 space-y-1">
          {items.map((item, j) => (
            <li key={j} className="flex gap-1.5 items-start">
              <span className="text-green-600 shrink-0 font-medium min-w-[1.1rem]">{j + 1}.</span>
              <span>{renderInline(item)}</span>
            </li>
          ))}
        </ol>
      );
      continue;
    }

    // Empty line → thin spacer
    if (line.trim() === '') {
      blocks.push(<div key={key++} className="h-1" />);
      i++;
      continue;
    }

    // Regular paragraph
    blocks.push(
      <p key={key++} className="leading-relaxed">
        {renderInline(line)}
      </p>
    );
    i++;
  }

  return <div className="space-y-0.5 text-sm">{blocks}</div>;
}
interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}

const SUGGESTED_QUESTIONS = [
  '♻️ Chai nhựa bỏ thùng nào?',
  '🔋 Pin cũ xử lý thế nào?',
  '🌿 Cách ủ phân tại nhà?',
  '📋 Quy định rác thải Hải Phòng?',
];

const CHATBOT_AVATAR = '/ecobot-chatbot.png';

export default function GreenChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.body.style.overflow = isOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [isOpen]);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-scroll to latest message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  // Focus input when opened
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    // Rate limit check
    if (!checkRateLimit()) {
      setMessages(prev => [
        ...prev,
        { role: 'user', content: trimmed },
        { role: 'model', content: RATE_LIMIT_MESSAGE },
      ]);
      setInput('');
      return;
    }

    // Client-side topic guard
    if (!isTopicAllowed(trimmed)) {
      setMessages(prev => [
        ...prev,
        { role: 'user', content: trimmed },
        { role: 'model', content: FALLBACK_RESPONSE },
      ]);
      setInput('');
      return;
    }

    const userMsg: ChatMessage = { role: 'user', content: trimmed };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setIsLoading(true);

    try {
      recordMessage();

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages }),
      });

      const data = await res.json();
      const botReply = data.text || data.error || 'Xin lỗi, mình không hiểu. Bạn thử hỏi lại nhé! 🌿';

      setMessages(prev => [...prev, { role: 'model', content: botReply }]);
    } catch {
      setMessages(prev => [
        ...prev,
        { role: 'model', content: 'Kết nối bị lỗi. Bạn thử lại nhé! 🌿' },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  };

  return (
    <>
      {/* Floating button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-[80px] right-4 z-40 w-14 h-14 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full shadow-lg flex items-center justify-center text-white hover:from-green-600 hover:to-emerald-700 active:scale-95 transition-all"
          aria-label="Mở trợ lý xanh"
        >
          <div className="absolute inset-0 rounded-full overflow-hidden">
            <Image
              src={CHATBOT_AVATAR}
              alt="Avatar Trợ lý Xanh EcoSort"
              width={56}
              height={56}
              className="w-full h-full object-cover"
            />
          </div>
          <span className="absolute inset-0 rounded-full ring-2 ring-white/25" />
          <span className="absolute bottom-1 right-1 w-4 h-4 rounded-full bg-white flex items-center justify-center shadow-sm">
            <MessageCircle className="w-2.5 h-2.5 text-green-600" />
          </span>
          {/* Pulse animation */}
          <span className="absolute inset-0 rounded-full bg-green-400 animate-ping opacity-20" />
        </button>
      )}

      {/* Chat drawer */}
      {isOpen && (
        <div
          className="fixed inset-0 z-40 flex items-end justify-center"
          onClick={() => setIsOpen(false)}
        >
          {/* Backdrop */}
          <div className="fixed inset-0 bg-black/30" />

          {/* Drawer */}
          <div
            className="relative w-full max-w-[430px] bg-white rounded-t-2xl shadow-2xl flex flex-col animate-slide-up mb-[60px]"
            style={{ maxHeight: 'calc(100dvh - 140px)' }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Trợ lý Xanh EcoSort"
          >
            {/* Header */}
            <div className="shrink-0 bg-gradient-to-r from-green-500 to-emerald-600 rounded-t-2xl px-4 py-3 flex items-center gap-3">
              <div className="w-10 h-10 bg-white/15 rounded-full overflow-hidden ring-2 ring-white/25 shrink-0">
                <Image
                  src={CHATBOT_AVATAR}
                  alt="Avatar Trợ lý Xanh EcoSort"
                  width={40}
                  height={40}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1">
                <h3 className="text-white font-bold text-sm">Trợ lý Xanh</h3>
                <p className="text-green-100 text-[11px]">Hỏi về rác thải & môi trường</p>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center text-white hover:bg-white/30 transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Messages area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3 min-h-[200px]">
              {/* Welcome message */}
              {messages.length === 0 && !isLoading && (
                <div className="space-y-3">
                  <div className="bg-green-50 rounded-2xl rounded-tl-sm px-4 py-3 max-w-[85%]">
                    <p className="text-sm text-green-800">
                      Xin chào! 🌿 Mình là <strong>Trợ lý Xanh EcoSort</strong>. Hãy hỏi mình về phân loại rác, tái chế, hay bất kỳ vấn đề môi trường nào nhé!
                    </p>
                  </div>

                  {/* Suggested questions */}
                  <div className="flex flex-wrap gap-2">
                    {SUGGESTED_QUESTIONS.map((q, i) => (
                      <button
                        key={i}
                        onClick={() => sendMessage(q)}
                        className="px-3 py-2 bg-white border border-green-200 rounded-xl text-xs text-green-700 hover:bg-green-50 active:scale-95 transition-all"
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Chat messages */}
              {messages.map((msg, i) => (
                <div
                  key={i}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] px-4 py-2.5 ${
                      msg.role === 'user'
                        ? 'text-sm leading-relaxed whitespace-pre-wrap bg-green-500 text-white rounded-2xl rounded-br-sm'
                        : 'text-green-900 bg-green-50 rounded-2xl rounded-tl-sm'
                    }`}
                  >
                    {msg.role === 'user' ? msg.content : renderBotMessage(msg.content)}
                  </div>
                </div>
              ))}

              {/* Typing indicator */}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-green-50 rounded-2xl rounded-tl-sm px-4 py-3 flex items-center gap-1.5">
                    <span className="w-2 h-2 bg-green-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                    <span className="w-2 h-2 bg-green-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                    <span className="w-2 h-2 bg-green-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input area */}
            <div className="shrink-0 border-t border-gray-100 px-3 py-2 flex items-center gap-2">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Hỏi về rác thải..."
                disabled={isLoading}
                className="flex-1 px-4 py-2.5 bg-gray-100 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-green-500 disabled:opacity-50"
              />
              <button
                onClick={() => sendMessage(input)}
                disabled={!input.trim() || isLoading}
                className="w-10 h-10 bg-green-500 rounded-xl flex items-center justify-center text-white shrink-0 active:scale-95 transition-transform disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Slide-up animation */}
      <style jsx global>{`
        @keyframes slide-up {
          from { transform: translateY(100%); opacity: 0; }
          to { transform: translateY(0); opacity: 1; }
        }
        .animate-slide-up {
          animation: slide-up 0.3s ease-out;
        }
      `}</style>
    </>
  );
}
