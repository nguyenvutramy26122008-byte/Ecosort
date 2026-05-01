'use client';

import { useState } from 'react';
import { Monitor, Smartphone } from 'lucide-react';

export default function MobileWarning({ onDismiss }: { onDismiss: () => void }) {
  const [showSteps, setShowSteps] = useState<'safari' | 'chrome' | null>(null);

  return (
    <div className="fixed inset-0 z-[9999] bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 flex items-center justify-center p-6">
      <div className="max-w-md w-full text-center space-y-6">
        {/* Icon */}
        <div className="flex justify-center">
          <div className="relative">
            <Monitor className="w-24 h-24 text-green-400" strokeWidth={1.5} />
            <div className="absolute -bottom-1 -right-1 bg-green-500 rounded-full p-1.5">
              <Smartphone className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>

        {/* Title */}
        <div>
          <h1 className="text-2xl font-bold text-white mb-2">
            Vui lòng sử dụng máy tính
          </h1>
          <p className="text-gray-400 text-sm leading-relaxed">
            Trang quản trị EcoSort được tối ưu cho giao diện desktop.
            Để trải nghiệm tốt nhất, hãy mở trên máy tính hoặc bật chế độ &quot;Trang web cho máy tính&quot;.
          </p>
        </div>

        {/* Guide buttons */}
        <div className="space-y-3">
          <p className="text-gray-500 text-xs uppercase tracking-wider font-semibold">
            Hướng dẫn bật chế độ Desktop
          </p>

          <button
            onClick={() => setShowSteps(showSteps === 'safari' ? null : 'safari')}
            className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-left flex items-center gap-3 hover:bg-gray-750 transition-colors"
          >
            <span className="text-2xl">🍎</span>
            <div>
              <p className="text-white font-medium text-sm">Safari (iPhone / iPad)</p>
              <p className="text-gray-500 text-xs">Bấm vào đây để xem hướng dẫn</p>
            </div>
          </button>

          {showSteps === 'safari' && (
            <div className="bg-gray-800/50 rounded-xl p-4 text-left space-y-2 border border-gray-700/50 animate-in fade-in slide-in-from-top-2">
              <Step num={1} text='Bấm vào biểu tượng "AA" trên thanh địa chỉ' />
              <Step num={2} text='Chọn "Yêu cầu trang web cho máy tính"' />
              <Step num={3} text="Trang sẽ tự động tải lại ở chế độ desktop" />
            </div>
          )}

          <button
            onClick={() => setShowSteps(showSteps === 'chrome' ? null : 'chrome')}
            className="w-full bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-left flex items-center gap-3 hover:bg-gray-750 transition-colors"
          >
            <span className="text-2xl">🌐</span>
            <div>
              <p className="text-white font-medium text-sm">Chrome (Android)</p>
              <p className="text-gray-500 text-xs">Bấm vào đây để xem hướng dẫn</p>
            </div>
          </button>

          {showSteps === 'chrome' && (
            <div className="bg-gray-800/50 rounded-xl p-4 text-left space-y-2 border border-gray-700/50 animate-in fade-in slide-in-from-top-2">
              <Step num={1} text="Bấm vào biểu tượng 3 chấm (⋮) góc trên bên phải" />
              <Step num={2} text='Tích chọn "Trang web cho máy tính"' />
              <Step num={3} text="Trang sẽ tự động tải lại ở chế độ desktop" />
            </div>
          )}
        </div>

        {/* Dismiss button */}
        <button
          onClick={onDismiss}
          className="text-gray-500 hover:text-gray-300 text-sm underline underline-offset-2 transition-colors"
        >
          Tôi vẫn muốn xem trên điện thoại
        </button>
      </div>
    </div>
  );
}

function Step({ num, text }: { num: number; text: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-green-500/20 text-green-400 text-xs font-bold flex items-center justify-center mt-0.5">
        {num}
      </span>
      <p className="text-gray-300 text-sm">{text}</p>
    </div>
  );
}
