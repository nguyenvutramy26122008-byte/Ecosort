'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { MapContainer, TileLayer, Popup, CircleMarker, Circle, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';
import type { CollectionPoint } from '@/app/map/page';
import type { Violation } from '@/services/violationService';
import type { Alert } from '@/services/alertService';
import type { Hotspot } from '@/services/hotspotDetection';
import { SEVERITY_CONFIG } from '@/services/alertService';

// Fix Leaflet default icon issue in Next.js
delete (L.Icon.Default.prototype as unknown as Record<string, unknown>)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl,
  iconUrl,
  shadowUrl,
});

const POINT_TYPE_CONFIG: Record<string, { color: string; label: string; icon: string }> = {
  recycling: { color: '#22C55E', label: 'Thu gom phế liệu', icon: '♻️' },
  waste_station: { color: '#F59E0B', label: 'Bãi tập kết rác', icon: '🏭' },
  collection: { color: '#3B82F6', label: 'Thu gom cộng đồng', icon: '📦' },
};

function RecenterMap({ center }: { center: [number, number] }) {
  const map = useMap();
  const prevCenter = useRef(center);

  useEffect(() => {
    if (prevCenter.current[0] !== center[0] || prevCenter.current[1] !== center[1]) {
      map.flyTo(center, 15, { duration: 1 });
      prevCenter.current = [...center];
    }
  }, [center, map]);

  return null;
}

function formatDate(ms: number): string {
  return new Date(ms).toLocaleDateString('vi-VN', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

interface MapViewProps {
  center: [number, number];
  userLocation: [number, number] | null;
  collectionPoints: CollectionPoint[];
  violations?: Violation[];
  alerts?: Alert[];
  hotspots?: Hotspot[];
}

export default function MapView({
  center,
  userLocation,
  collectionPoints,
  violations = [],
  alerts = [],
  hotspots = [],
}: MapViewProps) {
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

      {/* ── Layer 3: Alert zones (circles) ─────────────── */}
      {alerts.map((alert) => {
        const cfg = SEVERITY_CONFIG[alert.severity] || SEVERITY_CONFIG.warning;
        return (
          <Circle
            key={alert.id}
            center={[alert.lat, alert.lng]}
            radius={alert.radiusMeters}
            pathOptions={{
              color: cfg.color,
              fillColor: cfg.fillColor,
              fillOpacity: 0.3,
              weight: 2,
              dashArray: '6 4',
            }}
          >
            <Popup maxWidth={260} minWidth={200}>
              <div style={{ padding: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                  <span
                    style={{
                      fontSize: '10px',
                      padding: '2px 8px',
                      borderRadius: '999px',
                      color: '#fff',
                      fontWeight: 600,
                      backgroundColor: cfg.color,
                    }}
                  >
                    🚨 {SEVERITY_CONFIG[alert.severity]?.label || 'Cảnh báo'}
                  </span>
                </div>
                <p style={{ fontSize: '14px', fontWeight: 600, color: '#1f2937', margin: '0 0 4px 0' }}>
                  {alert.title}
                </p>
                <p style={{ fontSize: '12px', color: '#6b7280', margin: '0 0 4px 0' }}>
                  {alert.description}
                </p>
                <p style={{ fontSize: '11px', color: '#9ca3af', margin: 0 }}>
                  Bán kính: {alert.radiusMeters}m
                </p>
              </div>
            </Popup>
          </Circle>
        );
      })}

      {/* ── Layer 4: Hotspot zones (pulsing orange circles) ── */}
      {hotspots.map((hs) => (
        <Circle
          key={hs.id}
          center={[hs.lat, hs.lng]}
          radius={hs.radiusMeters}
          pathOptions={{
            color: '#F97316',
            fillColor: 'rgba(249,115,22,0.2)',
            fillOpacity: 0.35,
            weight: 2,
          }}
        >
          <Popup maxWidth={240} minWidth={180}>
            <div style={{ padding: 0 }}>
              <p style={{ fontSize: '14px', fontWeight: 700, color: '#EA580C', margin: '0 0 4px 0' }}>
                ⚡ Khu vực nóng
              </p>
              <p style={{ fontSize: '12px', color: '#374151', margin: '0 0 2px 0' }}>
                <b>{hs.violationCount}</b> vi phạm trong 30 ngày
              </p>
              {hs.mostCommonType && (
                <p style={{ fontSize: '11px', color: '#6b7280', margin: '0 0 2px 0' }}>
                  Phổ biến: {hs.mostCommonType}
                </p>
              )}
              <p style={{ fontSize: '11px', color: '#9ca3af', margin: 0 }}>
                Gần nhất: {formatDate(hs.latestDate)}
              </p>
            </div>
          </Popup>
        </Circle>
      ))}

      {/* ── User location ──────────────────────────────── */}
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

      {/* ── Layer 1: Collection points ─────────────────── */}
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
                  <span
                    style={{
                      fontSize: '10px',
                      padding: '2px 8px',
                      borderRadius: '999px',
                      color: '#fff',
                      fontWeight: 500,
                      backgroundColor: config.color,
                    }}
                  >
                    {config.label}
                  </span>
                </div>
                <p style={{ fontSize: '14px', fontWeight: 600, color: '#1f2937', margin: '0 0 4px 0' }}>
                  {point.name}
                </p>
                <p style={{ fontSize: '12px', color: '#6b7280', margin: '0 0 4px 0' }}>
                  📍 {point.address}
                </p>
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

      {/* ── Layer 2: Violation markers ─────────────────── */}
      {violations.map((v) => {
        if (typeof v.lat !== 'number' || typeof v.lng !== 'number') return null;
        return (
          <CircleMarker
            key={v.id}
            center={[v.lat, v.lng]}
            radius={8}
            pathOptions={{
              color: '#fff',
              fillColor: '#EF4444',
              fillOpacity: 0.9,
              weight: 2,
            }}
          >
            <Popup maxWidth={280} minWidth={220}>
              <div style={{ padding: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                  <span style={{ fontSize: '16px' }}>⚠️</span>
                  <span
                    style={{
                      fontSize: '10px',
                      padding: '2px 8px',
                      borderRadius: '999px',
                      color: '#fff',
                      fontWeight: 600,
                      backgroundColor:
                        v.status === 'approved'
                          ? '#22C55E'
                          : v.status === 'rejected'
                          ? '#6B7280'
                          : '#EF4444',
                    }}
                  >
                    {v.status === 'approved'
                      ? '✅ Đã xác nhận'
                      : v.status === 'rejected'
                      ? '❌ Từ chối'
                      : v.status === 'processing'
                      ? '🔄 Đang xử lý'
                      : '⏳ Chờ duyệt'}
                  </span>
                </div>
                {v.photoURLs.length > 0 && (
                  <img
                    src={v.photoURLs[0]}
                    alt="Vi phạm"
                    style={{
                      width: '100%',
                      height: '100px',
                      objectFit: 'cover',
                      borderRadius: '8px',
                      marginBottom: '6px',
                    }}
                  />
                )}
                <p style={{ fontSize: '13px', fontWeight: 600, color: '#1f2937', margin: '0 0 2px 0' }}>
                  {v.type}
                </p>
                <p style={{ fontSize: '12px', color: '#6b7280', margin: '0 0 4px 0' }}>
                  {v.description.length > 80 ? v.description.slice(0, 80) + '...' : v.description}
                </p>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '11px', color: '#9ca3af' }}>
                    {formatDate(v.createdAt)}
                  </span>
                  <span style={{ fontSize: '11px', color: '#6b7280' }}>
                    👍 {v.upvotes}
                  </span>
                </div>
              </div>
            </Popup>
          </CircleMarker>
        );
      })}
    </MapContainer>
  );
}
