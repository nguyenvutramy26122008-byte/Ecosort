'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { MapContainer, TileLayer, Popup, CircleMarker, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { Violation, hasVoted } from '@/services/violationService';
import type { CollectionPoint } from '@/app/map/page';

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

const POINT_TYPE_CONFIG: Record<string, { color: string; label: string; icon: string }> = {
  recycling: { color: '#22C55E', label: 'Thu gom phế liệu', icon: '♻️' },
  waste_station: { color: '#F59E0B', label: 'Bãi tập kết rác', icon: '🏭' },
  collection: { color: '#3B82F6', label: 'Thu gom cộng đồng', icon: '📦' },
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
  collectionPoints: CollectionPoint[];
  onUpvote: (id: string) => void;
}

export default function MapView({ center, userLocation, violations, collectionPoints, onUpvote }: MapViewProps) {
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

      {/* User location pulse */}
      {userLocation && (
        <CircleMarker
          center={userLocation}
          radius={20}
          pathOptions={{
            color: '#3B82F6',
            fillColor: '#3B82F6',
            fillOpacity: 0.12,
            weight: 1,
          }}
        />
      )}

      {/* User location dot */}
      {userLocation && (
        <CircleMarker
          center={userLocation}
          radius={8}
          pathOptions={{
            color: '#fff',
            fillColor: '#3B82F6',
            fillOpacity: 1,
            weight: 3,
          }}
        >
          <Popup>
            <div style={{ textAlign: 'center', padding: '4px 0' }}>
              <b style={{ color: '#3B82F6' }}>📍 Vị trí của bạn</b>
            </div>
          </Popup>
        </CircleMarker>
      )}

      {/* Collection Points markers */}
      {collectionPoints.map((point) => {
        const config = POINT_TYPE_CONFIG[point.type] || POINT_TYPE_CONFIG.recycling;
        return (
          <CircleMarker
            key={point.id}
            center={[point.lat, point.lng]}
            radius={9}
            pathOptions={{
              color: '#fff',
              fillColor: config.color,
              fillOpacity: 0.85,
              weight: 2,
            }}
          >
            <Popup maxWidth={260} minWidth={200}>
              <div style={{ padding: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                  <span style={{ fontSize: '18px' }}>{config.icon}</span>
                  <span style={{
                    fontSize: '10px',
                    padding: '2px 8px',
                    borderRadius: '999px',
                    color: '#fff',
                    fontWeight: 500,
                    backgroundColor: config.color,
                  }}>
                    {config.label}
                  </span>
                </div>
                <p style={{ fontSize: '14px', fontWeight: 600, color: '#1f2937', margin: '0 0 4px 0' }}>{point.name}</p>
                <p style={{ fontSize: '12px', color: '#6b7280', margin: '0 0 4px 0' }}>📍 {point.address}</p>
                {point.phone && (
                  <a
                    href={`tel:${point.phone}`}
                    style={{ fontSize: '12px', color: '#3B82F6', textDecoration: 'none', fontWeight: 500 }}
                  >
                    📞 {point.phone}
                  </a>
                )}
              </div>
            </Popup>
          </CircleMarker>
        );
      })}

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
          <Popup maxWidth={280} minWidth={200}>
            <div style={{ padding: 0 }}>
              {(v.photoURLs?.[0] || v.imageBase64) && (
                <img
                  src={v.photoURLs?.[0] || v.imageBase64}
                  alt={v.type}
                  loading="lazy"
                  style={{ width: '100%', height: '120px', objectFit: 'cover', borderRadius: '8px', marginBottom: '8px' }}
                />
              )}
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                <span style={{
                  fontSize: '10px',
                  padding: '2px 8px',
                  borderRadius: '999px',
                  color: '#fff',
                  fontWeight: 500,
                  backgroundColor: STATUS_COLORS[v.status] || '#EF4444',
                }}>
                  {STATUS_LABELS[v.status] || 'Mới'}
                </span>
                <span style={{ fontSize: '10px', color: '#9ca3af' }}>{timeAgo(v.createdAt)}</span>
              </div>
              <p style={{ fontSize: '14px', fontWeight: 600, color: '#1f2937', margin: '0 0 4px 0' }}>{v.type}</p>
              {v.description && (
                <p style={{ fontSize: '12px', color: '#6b7280', margin: '0 0 8px 0' }}>{v.description}</p>
              )}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: '11px', color: '#9ca3af' }}>👤 {v.userName}</span>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onUpvote(v.id);
                  }}
                  disabled={hasVoted(v.id)}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px',
                    padding: '4px 10px',
                    borderRadius: '999px',
                    fontSize: '12px',
                    fontWeight: 500,
                    border: 'none',
                    cursor: hasVoted(v.id) ? 'not-allowed' : 'pointer',
                    backgroundColor: hasVoted(v.id) ? '#f3f4f6' : '#fef2f2',
                    color: hasVoted(v.id) ? '#9ca3af' : '#dc2626',
                  }}
                >
                  👍 {v.upvotes}
                </button>
              </div>
            </div>
          </Popup>
        </CircleMarker>
      ))}
    </MapContainer>
  );
}
