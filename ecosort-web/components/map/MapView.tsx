'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import { MapContainer, TileLayer, Popup, CircleMarker, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
import iconUrl from 'leaflet/dist/images/marker-icon.png';
import shadowUrl from 'leaflet/dist/images/marker-shadow.png';
import type { CollectionPoint } from '@/app/map/page';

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

interface MapViewProps {
  center: [number, number];
  userLocation: [number, number] | null;
  collectionPoints: CollectionPoint[];
}

export default function MapView({ center, userLocation, collectionPoints }: MapViewProps) {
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
    </MapContainer>
  );
}
