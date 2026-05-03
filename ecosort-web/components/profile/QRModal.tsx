'use client';

import { useRef, useState } from 'react';
import { QRCodeCanvas } from 'qrcode.react';
import { shareGeneratedCard } from '@/utils/shareCard';

interface QRModalProps {
  isOpen: boolean;
  onClose: () => void;
  uid: string;
  displayName: string;
}

export default function QRModal({ isOpen, onClose, uid, displayName }: QRModalProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  if (!isOpen) return null;

  const qrValue = `ecosort://user/${uid}`;

  const handleSaveOrShare = async (mode: 'save' | 'share') => {
    if (!cardRef.current) return;
    try {
      setIsExporting(true);
      await shareGeneratedCard({
        element: cardRef.current,
        fileName: `ecosort-qr-${uid}.png`,
        title: 'Ma QR EcoSort',
        text: mode === 'share' ? 'Ma QR EcoSort cua toi' : 'Luu ma QR EcoSort',
      });
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="absolute inset-0 z-[100] flex items-end justify-center bg-black/55 pb-20 sm:items-center sm:p-6" onClick={onClose}>
      <div
        className="w-full max-w-md rounded-t-[32px] bg-white p-5 shadow-2xl sm:rounded-[32px]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-sm uppercase tracking-[0.2em] text-green-700">EcoSort ID</p>
            <h3 className="text-2xl font-bold text-gray-900">Ma QR cua toi</h3>
          </div>
          <button
            onClick={onClose}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-xl text-gray-600"
            aria-label="Dong QR modal"
          >
            ×
          </button>
        </div>

        <div ref={cardRef} className="rounded-[28px] bg-gradient-to-br from-[#F0FDF4] to-[#DCFCE7] p-6">
          <div className="mb-4 text-center">
            <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full bg-green-600 text-2xl text-white">
              👤
            </div>
            <p className="text-xl font-bold text-gray-900">{displayName}</p>
            <p className="mt-1 text-xs text-gray-500">ID: {uid.slice(0, 12)}...</p>
          </div>

          <div className="rounded-[24px] bg-white p-4 shadow-sm">
            <div className="flex justify-center">
              <QRCodeCanvas value={qrValue} size={220} bgColor="#ffffff" fgColor="#166534" includeMargin />
            </div>
          </div>

          <p className="mt-4 text-center text-sm text-gray-600">
            Tinh nguyen vien co the quet ma nay de xac nhan diem tai diem thu gom trong cac phase sau.
          </p>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <button
            onClick={() => handleSaveOrShare('save')}
            disabled={isExporting}
            className="rounded-full border border-gray-200 px-4 py-3 text-sm font-semibold text-gray-700 disabled:opacity-60"
          >
            {isExporting ? 'Dang tao anh...' : 'Luu anh'}
          </button>
          <button
            onClick={() => handleSaveOrShare('share')}
            disabled={isExporting}
            className="rounded-full bg-green-600 px-4 py-3 text-sm font-semibold text-white disabled:opacity-60"
          >
            Chia se
          </button>
        </div>
      </div>
    </div>
  );
}
