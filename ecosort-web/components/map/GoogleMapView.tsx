'use client';

import { useEffect, useRef, useCallback } from 'react';
import { loadGoogleMaps } from '@/services/googleMapsService';
import type { CollectionPoint } from '@/app/map/page';

const POINT_TYPE_CONFIG: Record<string, { color: string; label: string; icon: string; glyph: string }> = {
  recycling: { color: '#22C55E', label: 'Thu gom phế liệu', icon: '♻️', glyph: '♻' },
  waste_station: { color: '#F59E0B', label: 'Bãi tập kết rác', icon: '🏭', glyph: '🏭' },
  collection: { color: '#3B82F6', label: 'Thu gom cộng đồng', icon: '📦', glyph: '📦' },
};

interface GoogleMapViewProps {
  center: [number, number];
  userLocation: [number, number] | null;
  collectionPoints: CollectionPoint[];
  directionsResult?: google.maps.DirectionsResult | null;
  onPointSelect?: (point: CollectionPoint) => void;
}

export default function GoogleMapView({
  center,
  userLocation,
  collectionPoints,
  directionsResult,
  onPointSelect,
}: GoogleMapViewProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);
  const userMarkerRef = useRef<google.maps.Marker | null>(null);
  const userCircleRef = useRef<google.maps.Circle | null>(null);
  const routePolylineRef = useRef<google.maps.Polyline | null>(null);
  const infoWindowRef = useRef<google.maps.InfoWindow | null>(null);
  const isInitialized = useRef(false);

  // Initialize map once
  useEffect(() => {
    if (isInitialized.current || !mapRef.current) return;
    isInitialized.current = true;

    (async () => {
      await loadGoogleMaps();

      mapInstance.current = new google.maps.Map(mapRef.current!, {
        center: { lat: center[0], lng: center[1] },
        zoom: 14,
        // No mapId — avoids ApiProjectMapError. Use regular Markers.
        disableDefaultUI: true,
        zoomControl: true,
        zoomControlOptions: {
          position: google.maps.ControlPosition.RIGHT_CENTER,
        },
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
        gestureHandling: 'greedy',
        styles: [
          {
            featureType: 'poi',
            elementType: 'labels',
            stylers: [{ visibility: 'off' }],
          },
        ],
      });

      infoWindowRef.current = new google.maps.InfoWindow();
    })();

    return () => {
      markersRef.current.forEach((m) => m.setMap(null));
      markersRef.current = [];
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Update center
  useEffect(() => {
    if (!mapInstance.current) return;
    mapInstance.current.panTo({ lat: center[0], lng: center[1] });
  }, [center]);

  // Update user location marker
  useEffect(() => {
    if (!mapInstance.current || !userLocation) return;

    const pos = { lat: userLocation[0], lng: userLocation[1] };

    if (!userMarkerRef.current) {
      userMarkerRef.current = new google.maps.Marker({
        position: pos,
        map: mapInstance.current,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: 8,
          fillColor: '#3B82F6',
          fillOpacity: 1,
          strokeColor: '#fff',
          strokeWeight: 3,
        },
        zIndex: 999,
        title: 'Vị trí của bạn',
      });

      // Blue accuracy circle
      userCircleRef.current = new google.maps.Circle({
        center: pos,
        radius: 100,
        fillColor: '#3B82F6',
        fillOpacity: 0.08,
        strokeColor: '#3B82F6',
        strokeWeight: 1,
        strokeOpacity: 0.3,
        map: mapInstance.current,
      });
    } else {
      userMarkerRef.current.setPosition(pos);
      userCircleRef.current?.setCenter(pos);
    }
  }, [userLocation]);

  // Clear old markers helper
  const clearMarkers = useCallback(() => {
    markersRef.current.forEach((m) => m.setMap(null));
    markersRef.current = [];
  }, []);

  // Update collection point markers
  useEffect(() => {
    if (!mapInstance.current) return;
    clearMarkers();

    for (const point of collectionPoints) {
      const config = POINT_TYPE_CONFIG[point.type] || POINT_TYPE_CONFIG.recycling;

      const marker = new google.maps.Marker({
        position: { lat: point.lat, lng: point.lng },
        map: mapInstance.current!,
        title: point.name,
        icon: {
          url: `data:image/svg+xml,${encodeURIComponent(`
            <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" viewBox="0 0 36 36">
              <circle cx="18" cy="18" r="16" fill="${config.color}" stroke="white" stroke-width="3"/>
              <text x="18" y="23" text-anchor="middle" font-size="16">${config.glyph}</text>
            </svg>
          `)}`,
          scaledSize: new google.maps.Size(36, 36),
          anchor: new google.maps.Point(18, 18),
        },
      });

      marker.addListener('click', () => {
        if (infoWindowRef.current) {
          infoWindowRef.current.setContent(`
            <div style="padding:4px 0;max-width:240px;font-family:system-ui,-apple-system,sans-serif;">
              <div style="display:flex;align-items:center;gap:6px;margin-bottom:6px;">
                <span style="font-size:18px;">${config.icon}</span>
                <span style="
                  font-size:10px;padding:2px 8px;border-radius:999px;
                  color:#fff;font-weight:500;background:${config.color};
                ">${config.label}</span>
              </div>
              <p style="font-size:14px;font-weight:600;color:#1f2937;margin:0 0 4px 0;">${point.name}</p>
              ${point.address ? `<p style="font-size:12px;color:#6b7280;margin:0 0 4px 0;">📍 ${point.address}</p>` : ''}
              ${point.phone ? `<a href="tel:${point.phone}" style="font-size:12px;color:#3B82F6;text-decoration:none;font-weight:500;">📞 ${point.phone}</a>` : ''}
              <button id="gmap-dir-btn-${point.id}" style="
                display:block;width:100%;margin-top:8px;padding:6px 0;
                background:#22C55E;color:#fff;border:none;border-radius:8px;
                font-size:12px;font-weight:600;cursor:pointer;
              ">🧭 Chỉ đường đến đây</button>
            </div>
          `);
          infoWindowRef.current.open(mapInstance.current!, marker);

          // Attach click handler after InfoWindow renders
          google.maps.event.addListenerOnce(infoWindowRef.current, 'domready', () => {
            const btn = document.getElementById(`gmap-dir-btn-${point.id}`);
            btn?.addEventListener('click', () => {
              onPointSelect?.(point);
              infoWindowRef.current?.close();
            });
          });
        }
      });

      markersRef.current.push(marker);
    }
  }, [collectionPoints, clearMarkers, onPointSelect]);

  // Directions route rendering with Polyline
  useEffect(() => {
    if (!mapInstance.current) return;

    // Clear old route
    if (routePolylineRef.current) {
      routePolylineRef.current.setMap(null);
      routePolylineRef.current = null;
    }

    if (directionsResult && directionsResult.routes.length > 0) {
      const route = directionsResult.routes[0];
      const path = route.overview_path;

      routePolylineRef.current = new google.maps.Polyline({
        path,
        strokeColor: '#22C55E',
        strokeWeight: 5,
        strokeOpacity: 0.85,
        geodesic: true,
        map: mapInstance.current,
      });

      // Fit map to the route bounds
      if (route.bounds) {
        mapInstance.current.fitBounds(route.bounds, { top: 80, bottom: 80, left: 40, right: 40 });
      }
    }
  }, [directionsResult]);

  return (
    <div ref={mapRef} style={{ width: '100%', height: '100%' }} />
  );
}
