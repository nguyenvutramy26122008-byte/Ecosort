import type { CollectionPoint } from '@/app/map/page';

// ─── Nominatim Geocoding (search addresses) ──────────────────

interface NominatimResult {
  place_id: number;
  display_name: string;
  lat: string;
  lon: string;
  type: string;
}

export interface SearchResult {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

export async function searchAddress(query: string): Promise<SearchResult[]> {
  if (!query || query.length < 2) return [];
  
  try {
    const params = new URLSearchParams({
      q: query,
      format: 'json',
      countrycodes: 'vn',
      limit: '5',
      addressdetails: '1',
    });

    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?${params}`,
      { headers: { 'Accept-Language': 'vi' } }
    );

    if (!res.ok) return [];
    const data: NominatimResult[] = await res.json();

    return data.map((r) => ({
      id: String(r.place_id),
      name: r.display_name,
      lat: parseFloat(r.lat),
      lng: parseFloat(r.lon),
    }));
  } catch (err) {
    console.error('Nominatim search error:', err);
    return [];
  }
}

// ─── Overpass API (real POIs) ─────────────────────────────────

interface OverpassElement {
  id: number;
  lat: number;
  lon: number;
  tags?: Record<string, string>;
}

/**
 * Fetch real recycling/waste POIs from OpenStreetMap around a coordinate.
 * Radius in meters (default 10km).
 */
export async function fetchNearbyPOIs(
  lat: number,
  lng: number,
  radiusMeters = 10000
): Promise<CollectionPoint[]> {
  const query = `
[out:json][timeout:15];
(
  node["amenity"="recycling"](around:${radiusMeters},${lat},${lng});
  node["amenity"="waste_disposal"](around:${radiusMeters},${lat},${lng});
  node["amenity"="waste_transfer_station"](around:${radiusMeters},${lat},${lng});
  node["shop"="scrap"](around:${radiusMeters},${lat},${lng});
  node["landuse"="landfill"](around:${radiusMeters},${lat},${lng});
  way["amenity"="recycling"](around:${radiusMeters},${lat},${lng});
  way["amenity"="waste_disposal"](around:${radiusMeters},${lat},${lng});
  way["amenity"="waste_transfer_station"](around:${radiusMeters},${lat},${lng});
);
out center body;
`;

  try {
    const res = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      body: `data=${encodeURIComponent(query)}`,
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    });

    if (!res.ok) {
      console.error('Overpass API error:', res.status);
      return [];
    }

    const data = await res.json();
    const elements: OverpassElement[] = data.elements || [];

    return elements
      .filter((el) => el.lat && el.lon)
      .map((el): CollectionPoint => {
        const tags = el.tags || {};
        const amenity = tags.amenity || tags.shop || tags.landuse || '';
        
        // Determine type
        let type: CollectionPoint['type'] = 'recycling';
        if (amenity === 'waste_disposal' || amenity === 'waste_transfer_station' || amenity === 'landfill') {
          type = 'waste_station';
        } else if (amenity === 'scrap') {
          type = 'recycling';
        } else if (amenity === 'recycling') {
          type = tags['recycling_type'] === 'centre' ? 'collection' : 'recycling';
        }

        // Build name
        const name =
          tags.name ||
          tags['name:vi'] ||
          (type === 'recycling'
            ? 'Điểm tái chế'
            : type === 'waste_station'
            ? 'Điểm tập kết rác'
            : 'Điểm thu gom');

        const address =
          [tags['addr:street'], tags['addr:city']].filter(Boolean).join(', ') ||
          tags.description ||
          '';

        return {
          id: `osm-${el.id}`,
          name,
          address,
          lat: el.lat,
          lng: el.lon,
          type,
          phone: tags.phone || tags['contact:phone'] || undefined,
        };
      });
  } catch (err) {
    console.error('Overpass API error:', err);
    return [];
  }
}
