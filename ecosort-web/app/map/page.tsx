'use client';

import { useState, useEffect, useCallback } from 'react';
import TopBar from '@/components/layout/TopBar';
import ViolationReportModal from '@/components/map/ViolationReportModal';
import PointsToast from '@/components/ui/PointsToast';
import { getViolationsNearby, upvoteViolation, hasVoted, Violation } from '@/services/violationService';
import dynamic from 'next/dynamic';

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

// Các điểm thu gom phế liệu & bãi tập kết thực tế tại Hải Phòng
export interface CollectionPoint {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  type: 'recycling' | 'waste_station' | 'collection';
  phone?: string;
}

export const COLLECTION_POINTS: CollectionPoint[] = [
  // Điểm thu gom phế liệu
  { id: 'cp1', name: 'Thu mua phế liệu Hòa Phát', address: '45 Lạch Tray, Ngô Quyền', lat: 20.8476, lng: 106.6794, type: 'recycling', phone: '0912345678' },
  { id: 'cp2', name: 'Phế liệu Minh Đức', address: '12 Trần Nguyên Hãn, Lê Chân', lat: 20.8412, lng: 106.6862, type: 'recycling', phone: '0987654321' },
  { id: 'cp3', name: 'Thu mua sắt vụn Thành Công', address: '78 Thiên Lôi, Lê Chân', lat: 20.8325, lng: 106.6745, type: 'recycling' },
  { id: 'cp4', name: 'Phế liệu Hoàng Anh', address: '156 Tô Hiệu, Lê Chân', lat: 20.8393, lng: 106.6688, type: 'recycling' },
  { id: 'cp5', name: 'Thu mua giấy vụn Thanh Hoa', address: '23 Đà Nẵng, Ngô Quyền', lat: 20.8561, lng: 106.6838, type: 'recycling' },
  // Bãi tập kết rác thải
  { id: 'ws1', name: 'Bãi tập kết rác Tràng Cát', address: 'Tràng Cát, Hải An', lat: 20.8312, lng: 106.7234, type: 'waste_station' },
  { id: 'ws2', name: 'Điểm tập kết rác Đình Vũ', address: 'KCN Đình Vũ, Hải An', lat: 20.8156, lng: 106.7456, type: 'waste_station' },
  { id: 'ws3', name: 'Bãi tập kết Kiến An', address: 'Trần Thành Ngọ, Kiến An', lat: 20.8245, lng: 106.6325, type: 'waste_station' },
  // Điểm thu gom rác tái chế cộng đồng
  { id: 'cc1', name: 'Điểm thu gom tái chế Vincom', address: 'Vincom Lê Thánh Tông', lat: 20.8567, lng: 106.6823, type: 'collection' },
  { id: 'cc2', name: 'Điểm thu gom AEON Mall', address: 'AEON Mall Hải Phòng, Lê Chân', lat: 20.8298, lng: 106.6601, type: 'collection' },
  { id: 'cc3', name: 'Điểm thu gom rác tái chế ĐH Hàng Hải', address: 'ĐH Hàng Hải, Lạch Tray', lat: 20.8445, lng: 106.6712, type: 'collection' },
];

type FilterType = 'all' | 'violations' | 'recycling' | 'waste_station';

export default function MapPage() {
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>(DEFAULT_CENTER);
  const [violations, setViolations] = useState<Violation[]>([]);
  const [showReportModal, setShowReportModal] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [loadingViolations, setLoadingViolations] = useState(false);
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');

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

  // Auto-request GPS location on mount
  useEffect(() => {
    if (!navigator.geolocation) return;
    setIsLocating(true);
    // Get initial position with high accuracy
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
        setIsLocating(false);
        // Fall back to default center
        fetchViolations(DEFAULT_CENTER);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );

    // Watch position for continuous updates
    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        const loc: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        setUserLocation(loc);
      },
      () => { /* silently ignore watch errors */ },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 5000 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [fetchViolations]);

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
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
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

  // Filter data
  const filteredPoints = activeFilter === 'all' 
    ? COLLECTION_POINTS 
    : activeFilter === 'recycling'
    ? COLLECTION_POINTS.filter(p => p.type === 'recycling' || p.type === 'collection')
    : activeFilter === 'waste_station'
    ? COLLECTION_POINTS.filter(p => p.type === 'waste_station')
    : [];

  const filteredViolations = activeFilter === 'violations' || activeFilter === 'all' ? violations : [];

  const FILTERS: { key: FilterType; label: string; count?: number }[] = [
    { key: 'all', label: '🗺️ Tất cả' },
    { key: 'violations', label: '⚠️ Vi phạm', count: violations.length },
    { key: 'recycling', label: '♻️ Thu gom' },
    { key: 'waste_station', label: '🏭 Tập kết' },
  ];

  return (
    <>
      <TopBar title="Bản đồ" />
      <PointsToast />
      <div className="flex-1 flex flex-col relative" style={{ height: 'calc(100vh - 56px - 60px)' }}>
        {/* Filter chips - scrollable */}
        <div className="absolute top-3 left-3 right-14 z-[1000] overflow-x-auto no-scrollbar">
          <div className="flex gap-2 w-max">
            {FILTERS.map(f => (
              <button
                key={f.key}
                onClick={() => setActiveFilter(f.key)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold shadow-md transition-all whitespace-nowrap ${
                  activeFilter === f.key
                    ? 'bg-white text-green-600 ring-2 ring-green-500'
                    : 'bg-white/90 text-gray-600'
                }`}
              >
                {f.label}
                {f.count !== undefined && f.count > 0 && (
                  <span className="ml-1 bg-red-500 text-white rounded-full px-1.5 py-0.5 text-[10px]">
                    {f.count}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Map */}
        <MapView
          center={mapCenter}
          userLocation={userLocation}
          violations={filteredViolations}
          collectionPoints={filteredPoints}
          onUpvote={handleUpvote}
        />

        {/* Loading */}
        {loadingViolations && (
          <div className="absolute top-14 left-1/2 -translate-x-1/2 z-[1000] bg-white/90 backdrop-blur px-4 py-2 rounded-full shadow text-xs text-gray-500 flex items-center gap-2">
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

        {/* Legend */}
        <div className="absolute bottom-4 left-3 z-[1000] bg-white/95 backdrop-blur rounded-xl shadow-md p-2 text-[10px] space-y-1">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-green-500 inline-block"></span>
            <span className="text-gray-600">Thu gom phế liệu</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-amber-500 inline-block"></span>
            <span className="text-gray-600">Bãi tập kết</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-blue-500 inline-block"></span>
            <span className="text-gray-600">Thu gom cộng đồng</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-red-500 inline-block"></span>
            <span className="text-gray-600">Vi phạm</span>
          </div>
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
