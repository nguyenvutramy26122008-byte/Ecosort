'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import TopBar from '@/components/layout/TopBar';
import ViolationReportModal from '@/components/map/ViolationReportModal';
import PointsToast from '@/components/ui/PointsToast';
import { getViolationsNearby, upvoteViolation, hasVoted, Violation } from '@/services/violationService';
import dynamic from 'next/dynamic';

// Dynamically import map component to avoid SSR issues with Leaflet
const MapView = dynamic(() => import('@/components/map/MapView'), { 
  ssr: false,
  loading: () => (
    <div className="flex-1 flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm text-gray-500">Đang tải bản đồ...</p>
      </div>
    </div>
  )
});

const DEFAULT_CENTER: [number, number] = [20.8449, 106.6881]; // Hải Phòng

export default function MapPage() {
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>(DEFAULT_CENTER);
  const [violations, setViolations] = useState<Violation[]>([]);
  const [showReportModal, setShowReportModal] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [loadingViolations, setLoadingViolations] = useState(false);
  const [activeFilter, setActiveFilter] = useState<'all' | 'violations'>('all');

  // Fetch violations
  const fetchViolations = useCallback(async (center: [number, number]) => {
    setLoadingViolations(true);
    try {
      const data = await getViolationsNearby(center[0], center[1], 10);
      setViolations(data);
    } catch (err) {
      console.error('Error fetching violations:', err);
    } finally {
      setLoadingViolations(false);
    }
  }, []);

  useEffect(() => {
    fetchViolations(mapCenter);
  }, [fetchViolations, mapCenter]);

  // Get user GPS
  const handleLocateMe = useCallback(() => {
    if (!navigator.geolocation) {
      alert('Trình duyệt không hỗ trợ GPS');
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        setUserLocation(loc);
        setMapCenter(loc);
        setIsLocating(false);
        fetchViolations(loc);
      },
      (err) => {
        console.error('GPS error:', err);
        alert('Không thể lấy vị trí. Vui lòng bật GPS.');
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, [fetchViolations]);

  const handleUpvote = async (violationId: string) => {
    const success = await upvoteViolation(violationId);
    if (success) {
      setViolations(prev => prev.map(v =>
        v.id === violationId ? { ...v, upvotes: v.upvotes + 1 } : v
      ));
    }
  };

  return (
    <>
      <TopBar title="Bản đồ" />
      <PointsToast />
      <div className="flex-1 flex flex-col relative" style={{ height: 'calc(100vh - 56px - 60px)' }}>
        {/* Filter tabs */}
        <div className="absolute top-3 left-3 right-14 z-[1000] flex gap-2">
          {[
            { key: 'all' as const, label: '🗺️ Tất cả' },
            { key: 'violations' as const, label: '🔴 Vi phạm' },
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveFilter(tab.key)}
              className={`px-3 py-2 rounded-full text-xs font-semibold shadow-md transition-all ${
                activeFilter === tab.key
                  ? 'bg-white text-green-600 ring-2 ring-green-500'
                  : 'bg-white/90 text-gray-600'
              }`}
            >
              {tab.label}
              {tab.key === 'violations' && violations.length > 0 && (
                <span className="ml-1 bg-red-500 text-white rounded-full px-1.5 py-0.5 text-[10px]">
                  {violations.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Map */}
        <MapView
          center={mapCenter}
          userLocation={userLocation}
          violations={activeFilter === 'violations' ? violations : violations}
          onUpvote={handleUpvote}
        />

        {/* Loading */}
        {loadingViolations && (
          <div className="absolute top-16 left-1/2 -translate-x-1/2 z-[1000] bg-white/90 backdrop-blur px-4 py-2 rounded-full shadow text-xs text-gray-500 flex items-center gap-2">
            <div className="w-3 h-3 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
            Đang tải...
          </div>
        )}

        {/* Floating buttons */}
        <div className="absolute bottom-4 right-3 flex flex-col gap-3 z-[1000]">
          <button
            onClick={handleLocateMe}
            disabled={isLocating}
            className="w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center active:scale-95 transition-transform disabled:opacity-50"
            title="Vị trí của tôi"
          >
            {isLocating ? (
              <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            ) : (
              <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            )}
          </button>

          <button
            onClick={() => setShowReportModal(true)}
            className="w-12 h-12 bg-red-500 rounded-full shadow-lg flex items-center justify-center active:scale-95 transition-transform text-white"
            title="Báo cáo vi phạm"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z" />
            </svg>
          </button>
        </div>
      </div>

      <ViolationReportModal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        lat={userLocation?.[0] || mapCenter[0]}
        lng={userLocation?.[1] || mapCenter[1]}
        onCreated={() => fetchViolations(userLocation || mapCenter)}
      />
    </>
  );
}
