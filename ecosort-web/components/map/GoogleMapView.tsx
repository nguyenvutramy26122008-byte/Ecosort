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
  const markersRef = useRef<google.maps.marker.AdvancedMarkerElement[]>([]);
  const userMarkerRef = useRef<google.maps.marker.AdvancedMarkerElement | null>(null);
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
      await google.maps.importLibrary('marker');

      mapInstance.current = new google.maps.Map(mapRef.current!, {
        center: { lat: center[0], lng: center[1] },
        zoom: 14,
        mapId: 'ecosort-map',
        disableDefaultUI: true,
        zoomControl: false,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
        gestureHandling: 'greedy',
        // Note: Do NOT set `styles` when using `mapId` — they conflict.
      });

      infoWindowRef.current = new google.maps.InfoWindow();
    })();

    return () => {
      markersRef.current.forEach((m) => (m.map = null));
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
      // Create user dot
      const dot = document.createElement('div');
      dot.innerHTML = `
        <div style="position:relative;width:28px;height:28px;">
          <div style="position:absolute;inset:0;background:#3B82F6;opacity:0.15;border-radius:50%;animation:ping 1.5s cubic-bezier(0,0,0.2,1) infinite;"></div>
          <div style="position:absolute;top:50%;left:50%;transform:translate(-50%,-50%);width:14px;height:14px;background:#3B82F6;border:3px solid #fff;border-radius:50%;box-shadow:0 2px 6px rgba(59,130,246,0.5);"></div>
        </div>
      `;

      userMarkerRef.current = new google.maps.marker.AdvancedMarkerElement({
        position: pos,
        map: mapInstance.current,
        content: dot,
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
      userMarkerRef.current.position = pos;
      userCircleRef.current?.setCenter(pos);
    }
  }, [userLocation]);

  // Clear old markers helper
  const clearMarkers = useCallback(() => {
    markersRef.current.forEach((m) => (m.map = null));
    markersRef.current = [];
  }, []);

  // Update collection point markers
  useEffect(() => {
    if (!mapInstance.current) return;
    clearMarkers();

    for (const point of collectionPoints) {
      const config = POINT_TYPE_CONFIG[point.type] || POINT_TYPE_CONFIG.recycling;

      // Custom marker element
      const el = document.createElement('div');
      el.style.cursor = 'pointer';
      el.innerHTML = `
        <div style="
          display:flex;align-items:center;justify-content:center;
          width:36px;height:36px;border-radius:50%;
          background:${config.color};border:3px solid #fff;
          box-shadow:0 2px 8px rgba(0,0,0,0.25);
          font-size:16px;transition:transform 0.2s;
        ">${config.glyph}</div>
      `;
      el.addEventListener('mouseenter', () => {
        (el.firstElementChild as HTMLElement).style.transform = 'scale(1.2)';
      });
      el.addEventListener('mouseleave', () => {
        (el.firstElementChild as HTMLElement).style.transform = 'scale(1)';
      });

      const marker = new google.maps.marker.AdvancedMarkerElement({
        position: { lat: point.lat, lng: point.lng },
        map: mapInstance.current!,
        content: el,
        title: point.name,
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

  // Directions route rendering with Polyline (DirectionsRenderer is deprecated)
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
    <>
      <style>{`
        @keyframes ping {
          75%, 100% { transform: scale(2.5); opacity: 0; }
        }
      `}</style>
      <div ref={mapRef} style={{ width: '100%', height: '100%' }} />
    </>
  );
}
