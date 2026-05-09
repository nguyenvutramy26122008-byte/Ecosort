import type { Violation } from './violationService';

export interface Hotspot {
  id: string;
  lat: number;
  lng: number;
  radiusMeters: number;
  violationCount: number;
  mostCommonType: string;
  latestDate: number;
}

/**
 * Haversine distance in meters between two coords.
 */
function distanceMeters(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371000;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

/**
 * Simple density-based clustering for violations:
 * - Only considers violations from the last 30 days
 * - Groups violations within 500m of each other
 * - A cluster needs ≥ 3 violations to become a hotspot
 */
export function detectHotspots(
  violations: Violation[],
  radiusMeters = 500,
  minClusterSize = 3,
  daysWindow = 30
): Hotspot[] {
  const cutoff = Date.now() - daysWindow * 24 * 60 * 60 * 1000;
  const recent = violations.filter(
    (v) => v.createdAt >= cutoff && typeof v.lat === 'number' && typeof v.lng === 'number'
  );

  if (recent.length < minClusterSize) return [];

  const visited = new Set<string>();
  const hotspots: Hotspot[] = [];

  for (const v of recent) {
    if (visited.has(v.id)) continue;

    // Find all neighbours within radius
    const neighbours = recent.filter(
      (other) =>
        !visited.has(other.id) &&
        distanceMeters(v.lat!, v.lng!, other.lat!, other.lng!) <= radiusMeters
    );

    if (neighbours.length >= minClusterSize) {
      // Mark all as visited
      neighbours.forEach((n) => visited.add(n.id));

      // Compute center
      const avgLat = neighbours.reduce((s, n) => s + n.lat!, 0) / neighbours.length;
      const avgLng = neighbours.reduce((s, n) => s + n.lng!, 0) / neighbours.length;

      // Most common violation type
      const typeCounts: Record<string, number> = {};
      neighbours.forEach((n) => {
        typeCounts[n.type] = (typeCounts[n.type] || 0) + 1;
      });
      const mostCommonType = Object.entries(typeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || '';

      // Latest date
      const latestDate = Math.max(...neighbours.map((n) => n.createdAt));

      hotspots.push({
        id: `hotspot-${avgLat.toFixed(4)}-${avgLng.toFixed(4)}`,
        lat: avgLat,
        lng: avgLng,
        radiusMeters,
        violationCount: neighbours.length,
        mostCommonType,
        latestDate,
      });
    }
  }

  return hotspots;
}
