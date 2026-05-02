'use client';

import { useState, useRef, useEffect } from 'react';
import { MessageCircle, Send, X } from 'lucide-react';
import {
  isTopicAllowed,
  FALLBACK_RESPONSE,
  checkRateLimit,
  recordMessage,
  RATE_LIMIT_MESSAGE,
} from '@/utils/chatGuard';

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

export default function GreenChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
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
          className="fixed bottom-[80px] right-4 z-40 w-14 h-14 bg-green-500 rounded-full shadow-lg flex items-center justify-center text-white hover:bg-green-600 active:scale-95 transition-all"
          aria-label="Mở trợ lý xanh"
        >
          <MessageCircle className="w-6 h-6" />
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
          <div className="absolute inset-0 bg-black/30" />

          {/* Drawer */}
          <div
            className="relative w-full max-w-[430px] bg-white rounded-t-2xl shadow-2xl flex flex-col animate-slide-up"
            style={{ maxHeight: '70vh', marginBottom: '60px' }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Trợ lý Xanh EcoSort"
          >
            {/* Header */}
            <div className="shrink-0 bg-gradient-to-r from-green-500 to-emerald-600 rounded-t-2xl px-4 py-3 flex items-center gap-3">
              <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center text-xl">
                🌿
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
                    className={`max-w-[85%] px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                      msg.role === 'user'
                        ? 'bg-green-500 text-white rounded-2xl rounded-br-sm'
                        : 'bg-green-50 text-green-900 rounded-2xl rounded-tl-sm'
                    }`}
                  >
                    {msg.content}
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
