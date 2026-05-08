'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import TopBar from '@/components/layout/TopBar';
import ViolationReportModal from '@/components/map/ViolationReportModal';
import PointsToast from '@/components/ui/PointsToast';
import {
  searchAddress,
  fetchNearbyPOIs,
  getDirections,
  SearchResult,
  DirectionsResult,
} from '@/services/googleMapsService';
import dynamic from 'next/dynamic';

const GoogleMapView = dynamic(() => import('@/components/map/GoogleMapView'), {
  ssr: false,
  loading: () => (
    <div className="flex-1 flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm text-gray-500">Đang tải bản đồ...</p>
      </div>
    </div>
  ),
});

const DEFAULT_CENTER: [number, number] = [20.8449, 106.6881]; // Hải Phòng

// Interface exported for MapView
export interface CollectionPoint {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
  type: 'recycling' | 'waste_station' | 'collection';
  phone?: string;
}

type FilterType = 'all' | 'recycling' | 'waste_station';

export default function MapPage() {
  const [userLocation, setUserLocation] = useState<[number, number] | null>(null);
  const [mapCenter, setMapCenter] = useState<[number, number]>(DEFAULT_CENTER);
  const [showReportModal, setShowReportModal] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [activeFilter, setActiveFilter] = useState<FilterType>('all');

  // Real POI data from Google Places
  const [realPOIs, setRealPOIs] = useState<CollectionPoint[]>([]);
  const [loadingPOIs, setLoadingPOIs] = useState(false);

  // Search
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [showSearch, setShowSearch] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Directions
  const [directionsResult, setDirectionsResult] = useState<DirectionsResult | null>(null);
  const [directionsTarget, setDirectionsTarget] = useState<CollectionPoint | null>(null);
  const [loadingDirections, setLoadingDirections] = useState(false);
  const [travelMode, setTravelMode] = useState<'DRIVING' | 'WALKING' | 'BICYCLING'>('DRIVING');

  const fetchPOIs = useCallback(async (center: [number, number]) => {
    setLoadingPOIs(true);
    try {
      const pois = await fetchNearbyPOIs(center[0], center[1]);
      setRealPOIs(pois);
    } catch (err) {
      console.error('Error fetching POIs:', err);
    } finally {
      setLoadingPOIs(false);
    }
  }, []);

  // Auto-request GPS + fetch data on mount
  useEffect(() => {
    if (!navigator.geolocation) {
      fetchPOIs(DEFAULT_CENTER);
      return;
    }
    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const loc: [number, number] = [pos.coords.latitude, pos.coords.longitude];
        setUserLocation(loc);
        setMapCenter(loc);
        setIsLocating(false);
        fetchPOIs(loc);
      },
      () => {
        setIsLocating(false);
        fetchPOIs(DEFAULT_CENTER);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );

    const watchId = navigator.geolocation.watchPosition(
      (pos) => {
        setUserLocation([pos.coords.latitude, pos.coords.longitude]);
      },
      () => {},
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 5000 }
    );
    return () => navigator.geolocation.clearWatch(watchId);
  }, [fetchPOIs]);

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
        fetchPOIs(loc);
      },
      () => {
        alert('Không thể lấy vị trí. Vui lòng bật GPS.');
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  }, [fetchPOIs]);

  // Debounced search
  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    if (value.length < 2) {
      setSearchResults([]);
      return;
    }
    setSearchLoading(true);
    searchTimerRef.current = setTimeout(async () => {
      const results = await searchAddress(value);
      setSearchResults(results);
      setSearchLoading(false);
    }, 400);
  };

  const handleSelectSearchResult = (result: SearchResult) => {
    const loc: [number, number] = [result.lat, result.lng];
    setMapCenter(loc);
    setSearchQuery('');
    setSearchResults([]);
    setShowSearch(false);
    fetchPOIs(loc);
  };

  // Directions handler
  const handleDirections = useCallback(
    async (point: CollectionPoint) => {
      const origin = userLocation || mapCenter;
      setDirectionsTarget(point);
      setLoadingDirections(true);

      try {
        const modeMap = {
          DRIVING: google.maps.TravelMode.DRIVING,
          WALKING: google.maps.TravelMode.WALKING,
          BICYCLING: google.maps.TravelMode.BICYCLING,
        };

        const result = await getDirections(
          { lat: origin[0], lng: origin[1] },
          { lat: point.lat, lng: point.lng },
          modeMap[travelMode]
        );

        setDirectionsResult(result);
      } catch (err) {
        console.error('Directions error:', err);
        alert('Không thể tìm đường đi. Vui lòng thử lại.');
      } finally {
        setLoadingDirections(false);
      }
    },
    [userLocation, mapCenter, travelMode]
  );

  const clearDirections = () => {
    setDirectionsResult(null);
    setDirectionsTarget(null);
  };

  // Filter data
  const filteredPoints =
    activeFilter === 'all'
      ? realPOIs
      : activeFilter === 'recycling'
      ? realPOIs.filter((p) => p.type === 'recycling' || p.type === 'collection')
      : activeFilter === 'waste_station'
      ? realPOIs.filter((p) => p.type === 'waste_station')
      : [];

  const FILTERS: { key: FilterType; label: string; count?: number }[] = [
    { key: 'all', label: '🗺️ Tất cả' },
    {
      key: 'recycling',
      label: '♻️ Thu gom',
      count: realPOIs.filter((p) => p.type === 'recycling' || p.type === 'collection').length,
    },
    {
      key: 'waste_station',
      label: '🏭 Tập kết',
      count: realPOIs.filter((p) => p.type === 'waste_station').length,
    },
  ];

  return (
    <>
      <TopBar title="Bản đồ" />
      <PointsToast />
      <div className="flex-1 flex flex-col relative" style={{ height: 'calc(100vh - 56px - 60px)' }}>
        {/* Search bar */}
        <div
          className="absolute top-3 left-3 right-3 z-[1001]"
          style={{ maxWidth: showSearch ? '100%' : '0', overflow: showSearch ? 'visible' : 'hidden' }}
        >
          {showSearch && (
            <div className="relative">
              <div className="flex items-center bg-white rounded-xl shadow-lg">
                <span className="pl-3 text-gray-400">🔍</span>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleSearchChange(e.target.value)}
                  placeholder="Tìm địa chỉ, điểm thu gom..."
                  className="flex-1 px-3 py-2.5 bg-transparent focus:outline-none"
                  style={{ fontSize: '16px' }}
                  autoFocus
                />
                <button
                  onClick={() => {
                    setShowSearch(false);
                    setSearchQuery('');
                    setSearchResults([]);
                  }}
                  className="px-3 py-2.5 text-gray-400 hover:text-gray-600"
                >
                  ✕
                </button>
              </div>
              {/* Search results dropdown */}
              {(searchResults.length > 0 || searchLoading) && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-xl shadow-lg max-h-60 overflow-y-auto">
                  {searchLoading && (
                    <div className="px-4 py-3 text-sm text-gray-400 flex items-center gap-2">
                      <div className="w-4 h-4 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
                      Đang tìm...
                    </div>
                  )}
                  {searchResults.map((r) => (
                    <button
                      key={r.id}
                      onClick={() => handleSelectSearchResult(r)}
                      className="w-full px-4 py-3 text-left hover:bg-gray-50 active:bg-gray-100 border-b border-gray-50 last:border-b-0"
                    >
                      <p className="text-sm text-gray-800 line-clamp-2">{r.name}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Filter chips */}
        {!showSearch && !directionsResult && (
          <div className="absolute top-3 left-3 z-[1000] grid grid-cols-2 gap-1.5" style={{ maxWidth: '200px' }}>
            {FILTERS.map((f) => (
              <button
                key={f.key}
                onClick={() => setActiveFilter(f.key)}
                className={`px-2.5 py-1.5 rounded-full text-[11px] font-semibold shadow-md transition-all whitespace-nowrap ${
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
        )}

        {/* Search toggle button */}
        {!showSearch && (
          <button
            onClick={() => setShowSearch(true)}
            className="absolute top-3 right-3 z-[1000] w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center active:scale-95 transition-transform"
            title="Tìm kiếm"
          >
            <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </button>
        )}

        {/* Locate + Report buttons */}
        {!showSearch && (
          <div className="absolute top-[60px] right-3 flex flex-col gap-2 z-[1000]">
            <button
              onClick={handleLocateMe}
              disabled={isLocating}
              className="w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center active:scale-95 transition-transform disabled:opacity-50"
              title="Vị trí của tôi"
            >
              {isLocating ? (
                <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
              ) : (
                <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
              )}
            </button>

            <button
              onClick={() => setShowReportModal(true)}
              className="w-10 h-10 bg-red-500 rounded-full shadow-lg flex items-center justify-center active:scale-95 transition-transform text-white"
              title="Báo cáo vi phạm"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L4.082 16.5c-.77.833.192 2.5 1.732 2.5z"
                />
              </svg>
            </button>
          </div>
        )}

        {/* Map */}
        <GoogleMapView
          center={mapCenter}
          userLocation={userLocation}
          collectionPoints={filteredPoints}
          directionsResult={directionsResult?.route || null}
          onPointSelect={handleDirections}
        />

        {/* Loading indicator */}
        {loadingPOIs && (
          <div className="absolute top-14 left-1/2 -translate-x-1/2 z-[1000] bg-white/90 backdrop-blur px-4 py-2 rounded-full shadow text-xs text-gray-500 flex items-center gap-2">
            <div className="w-3 h-3 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
            Đang tải điểm thu gom...
          </div>
        )}

        {/* Directions panel */}
        {(directionsResult || loadingDirections) && (
          <div className="absolute bottom-4 left-3 right-3 z-[1000] bg-white rounded-2xl shadow-xl p-4 animate-slide-up">
            {loadingDirections ? (
              <div className="flex items-center justify-center gap-2 py-2">
                <div className="w-5 h-5 border-2 border-green-500 border-t-transparent rounded-full animate-spin" />
                <span className="text-sm text-gray-500">Đang tìm đường...</span>
              </div>
            ) : directionsResult ? (
              <>
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="font-bold text-gray-800 text-sm">
                      🧭 {directionsTarget?.name}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5">
                      {directionsTarget?.address}
                    </p>
                  </div>
                  <button
                    onClick={clearDirections}
                    className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200"
                  >
                    ✕
                  </button>
                </div>

                <div className="flex items-center gap-4 mb-3">
                  <div className="flex items-center gap-1.5 bg-green-50 px-3 py-1.5 rounded-full">
                    <span className="text-green-600 text-sm">📏</span>
                    <span className="text-sm font-semibold text-green-700">
                      {directionsResult.distance}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-blue-50 px-3 py-1.5 rounded-full">
                    <span className="text-blue-600 text-sm">⏱️</span>
                    <span className="text-sm font-semibold text-blue-700">
                      {directionsResult.duration}
                    </span>
                  </div>
                </div>

                {/* Travel mode selector */}
                <div className="flex gap-2">
                  {(
                    [
                      { mode: 'DRIVING' as const, icon: '🚗', label: 'Lái xe' },
                      { mode: 'WALKING' as const, icon: '🚶', label: 'Đi bộ' },
                      { mode: 'BICYCLING' as const, icon: '🚲', label: 'Xe đạp' },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.mode}
                      onClick={() => {
                        setTravelMode(m.mode);
                        if (directionsTarget) handleDirections(directionsTarget);
                      }}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                        travelMode === m.mode
                          ? 'bg-green-500 text-white shadow-sm'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {m.icon} {m.label}
                    </button>
                  ))}
                </div>

                {/* Open in Google Maps */}
                <a
                  href={`https://www.google.com/maps/dir/?api=1&destination=${directionsTarget?.lat},${directionsTarget?.lng}&travelmode=${travelMode.toLowerCase()}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block mt-3 w-full text-center py-2.5 bg-blue-500 text-white rounded-xl text-sm font-semibold hover:bg-blue-600 transition-colors"
                >
                  📱 Mở trong Google Maps
                </a>
              </>
            ) : null}
          </div>
        )}

        {/* Legend (hide when directions shown) */}
        {!directionsResult && !loadingDirections && (
          <div className="absolute bottom-4 left-3 z-[1000] bg-white/95 backdrop-blur rounded-xl shadow-md p-2 text-[10px] space-y-1">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-green-500 inline-block"></span>
              <span className="text-gray-600">Điểm tái chế</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-amber-500 inline-block"></span>
              <span className="text-gray-600">Tập kết rác</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-blue-500 inline-block"></span>
              <span className="text-gray-600">Thu gom cộng đồng</span>
            </div>
            <div className="flex items-center gap-1.5 mt-1 pt-1 border-t border-gray-200">
              <span className="text-[9px] text-gray-400">Powered by Google Maps</span>
            </div>
          </div>
        )}
      </div>

      <ViolationReportModal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
        lat={userLocation?.[0] || mapCenter[0]}
        lng={userLocation?.[1] || mapCenter[1]}
      />

      <style jsx>{`
        @keyframes slide-up {
          from {
            transform: translateY(100%);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }
        .animate-slide-up {
          animation: slide-up 0.3s ease-out;
        }
      `}</style>
    </>
  );
}
