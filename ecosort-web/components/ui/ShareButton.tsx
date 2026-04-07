'use client';

import { useState } from 'react';

interface ShareButtonProps {
  shareText: string;
  className?: string;
  variant?: 'primary' | 'secondary';
  ariaLabel?: string;
}

export default function ShareButton({
  shareText,
  className = '',
  variant = 'primary',
  ariaLabel = 'Chia sẻ',
}: ShareButtonProps) {
  const [showCopied, setShowCopied] = useState(false);

  const handleShare = async () => {
    const shareData = {
      title: 'EcoSort - Tác động xanh',
      text: shareText,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        // User cancelled or share failed, do nothing
        if ((err as Error).name !== 'AbortError') {
          // Fallback to clipboard on error
          fallbackCopyToClipboard();
        }
      }
    } else {
      // Fallback to clipboard
      fallbackCopyToClipboard();
    }
  };

  const fallbackCopyToClipboard = () => {
    navigator.clipboard.writeText(shareText).then(() => {
      setShowCopied(true);
      setTimeout(() => setShowCopied(false), 2000);
    });
  };

  const baseClasses = variant === 'primary'
    ? 'bg-green-500 text-white hover:bg-green-600'
    : 'bg-white border-2 border-green-200 text-green-700 hover:bg-green-50';

  return (
    <button
      onClick={handleShare}
      className={`px-4 py-2 rounded-full font-semibold text-sm flex items-center gap-2 active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-500 focus-visible:ring-offset-2 ${baseClasses} ${className}`}
      aria-label={ariaLabel}
    >
      {showCopied ? (
        <>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
          </svg>
          Đã copy!
        </>
      ) : (
        <>
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
          </svg>
          Chia sẻ
        </>
      )}
    </button>
  );
}