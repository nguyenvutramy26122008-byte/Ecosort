'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { MapContainer, TileLayer, Marker, Popup, CircleMarker, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Violation, hasVoted } from '@/services/violationService';

// Fix Leaflet default icon issue in Next.js
delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

const STATUS_COLORS: Record<string, string> = {
  new: '#EF4444',
  processing: '#F97316',
  resolved: '#22C55E',
};

const STATUS_LABELS: Record<string, string> = {
  new: 'Mới',
  processing: 'Đang xử lý',
  resolved: 'Đã xử lý',
};

function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return 'Vừa xong';
  if (minutes < 60) return `${minutes} phút trước`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} giờ trước`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} ngày trước`;
  return `${Math.floor(days / 30)} tháng trước`;
}

// Component to recenter map when center changes
function RecenterMap({ center }: { center: [number, number] }) {
  const map = useMap();
  const prevCenter = useRef(center);
  
  useEffect(() => {
    if (prevCenter.current[0] !== center[0] || prevCenter.current[1] !== center[1]) {
      map.flyTo(center, 15, { duration: 1 });
      prevCenter.current = center;
    }
  }, [center, map]);
  
  return null;
}

interface MapViewProps {
  center: [number, number];
  userLocation: [number, number] | null;
  violations: Violation[];
  onUpvote: (id: string) => void;
}

export default function MapView({ center, userLocation, violations, onUpvote }: MapViewProps) {
  return (
    <MapContainer
      center={center}
      zoom={13}
      style={{ width: '100%', height: '100%' }}
      zoomControl={false}
      attributionControl={false}
    >
      <TileLayer
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        attribution='&copy; <a href="https://osm.org/copyright">OpenStreetMap</a>'
      />
      
      <RecenterMap center={center} />

      {/* User location */}
      {userLocation && (
        <CircleMarker
          center={userLocation}
          radius={10}
          pathOptions={{
            color: '#3B82F6',
            fillColor: '#3B82F6',
            fillOpacity: 0.9,
            weight: 3,
          }}
        >
          <Popup>
            <div className="text-center p-1">
              <p className="font-semibold text-blue-600">📍 Vị trí của bạn</p>
            </div>
          </Popup>
        </CircleMarker>
      )}

      {/* User location pulse effect */}
      {userLocation && (
        <CircleMarker
          center={userLocation}
          radius={20}
          pathOptions={{
            color: '#3B82F6',
            fillColor: '#3B82F6',
            fillOpacity: 0.15,
            weight: 1,
          }}
        />
      )}

      {/* Violation markers */}
      {violations.map((v) => (
        <CircleMarker
          key={v.id}
          center={[v.lat, v.lng]}
          radius={8}
          pathOptions={{
            color: '#fff',
            fillColor: STATUS_COLORS[v.status] || '#EF4444',
            fillOpacity: 0.9,
            weight: 2,
          }}
        >
          <Popup maxWidth={280} minWidth={220}>
            <div className="p-0">
              {v.imageBase64 && (
                <img
                  src={v.imageBase64}
                  alt={v.type}
                  className="w-full h-32 object-cover rounded-lg mb-2"
                />
              )}
              <div className="flex items-center gap-2 mb-1">
                <span
                  className="text-[10px] px-2 py-0.5 rounded-full text-white font-medium"
                  style={{ backgroundColor: STATUS_COLORS[v.status] || '#EF4444' }}
                >
                  {STATUS_LABELS[v.status] || 'Mới'}
                </span>
                <span className="text-[10px] text-gray-400">{timeAgo(v.createdAt)}</span>
              </div>
              <p className="text-sm font-semibold text-gray-800 mb-1">{v.type}</p>
              {v.description && (
                <p className="text-xs text-gray-500 mb-2">{v.description}</p>
              )}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1 text-xs text-gray-400">
                  <span>👤</span>
                  <span>{v.userName}</span>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onUpvote(v.id);
                  }}
                  disabled={hasVoted(v.id)}
                  className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium transition-all ${
                    hasVoted(v.id)
                      ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                      : 'bg-red-50 text-red-600 hover:bg-red-100 active:scale-95'
                  }`}
                >
                  👍 {v.upvotes}
                </button>
              </div>
            </div>
          </Popup>
        </CircleMarker>
      ))}

      {/* Attribution in corner */}
      <div className="leaflet-bottom leaflet-left">
        <div className="leaflet-control" style={{ fontSize: '9px', padding: '2px 5px', background: 'rgba(255,255,255,0.7)' }}>
          © OpenStreetMap
        </div>
      </div>
    </MapContainer>
  );
}
