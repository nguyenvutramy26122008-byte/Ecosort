import { setOptions, importLibrary } from '@googlemaps/js-api-loader';
import type { CollectionPoint } from '@/app/map/page';

// ─── Singleton Init ──────────────────────────────────────────
let initialized = false;
let mapsLib: typeof google.maps | null = null;

export async function loadGoogleMaps(): Promise<typeof google.maps> {
  if (mapsLib) return mapsLib;

  if (!initialized) {
    setOptions({
      key: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || '',
      v: 'weekly',
    });
    initialized = true;
  }

  await importLibrary('maps');
  await importLibrary('places');
  await importLibrary('geometry');
  mapsLib = google.maps;
  return mapsLib;
}

// ─── Search Result ───────────────────────────────────────────

export interface SearchResult {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

// ─── Autocomplete Search (New API) ───────────────────────────

export async function searchAddress(query: string): Promise<SearchResult[]> {
  if (!query || query.length < 2) return [];

  try {
    await loadGoogleMaps();

    // Use Place.searchByText for address search (New API)
    const { places } = await google.maps.places.Place.searchByText({
      textQuery: query,
      fields: ['id', 'displayName', 'location'],
      maxResultCount: 5,
      region: 'vn',
      language: 'vi',
    });

    if (!places || places.length === 0) return [];

    return places
      .filter((p) => p.location)
      .map((p) => ({
        id: p.id || crypto.randomUUID(),
        name: p.displayName || query,
        lat: p.location!.lat(),
        lng: p.location!.lng(),
      }));
  } catch (err) {
    console.error('Google Places search error:', err);
    return [];
  }
}

// ─── Nearby Places (New Place API) ───────────────────────────

const WASTE_KEYWORDS_VI = [
  'phế liệu',
  'tái chế',
  've chai đồng nát',
  'thu gom rác',
  'bãi rác',
];

export async function fetchNearbyPOIs(
  lat: number,
  lng: number,
  radiusMeters = 5000
): Promise<CollectionPoint[]> {
  try {
    await loadGoogleMaps();

    const location = new google.maps.LatLng(lat, lng);
    const allResults: CollectionPoint[] = [];
    const seenIds = new Set<string>();

    // Use Place.searchByText (New API — required for accounts after March 2025)
    for (const keyword of WASTE_KEYWORDS_VI) {
      try {
        const { places } = await google.maps.places.Place.searchByText({
          textQuery: keyword,
          fields: ['id', 'displayName', 'formattedAddress', 'location'],
          locationBias: new google.maps.Circle({
            center: { lat, lng },
            radius: radiusMeters,
          }),
          maxResultCount: 10,
          language: 'vi',
          region: 'vn',
        });

        if (!places) continue;

        for (const place of places) {
          const placeId = place.id;
          if (!placeId || seenIds.has(placeId)) continue;
          if (!place.location) continue;

          // Filter by actual distance
          const dist = google.maps.geometry.spherical.computeDistanceBetween(
            location,
            place.location
          );
          if (dist > radiusMeters) continue;

          seenIds.add(placeId);
          allResults.push({
            id: `gmap-${placeId}`,
            name: place.displayName || 'Điểm thu gom',
            address: place.formattedAddress || '',
            lat: place.location.lat(),
            lng: place.location.lng(),
            type: classifyPOIType(place.displayName || '', keyword),
          });
        }
      } catch (e) {
        console.warn(`Place search failed for "${keyword}":`, e);
      }
    }

    // Sort by distance
    allResults.sort((a, b) => {
      const dA = google.maps.geometry.spherical.computeDistanceBetween(
        location,
        new google.maps.LatLng(a.lat, a.lng)
      );
      const dB = google.maps.geometry.spherical.computeDistanceBetween(
        location,
        new google.maps.LatLng(b.lat, b.lng)
      );
      return dA - dB;
    });

    return allResults;
  } catch (err) {
    console.error('Google Places error:', err);
    return [];
  }
}

function classifyPOIType(name: string, source: string): CollectionPoint['type'] {
  const nameLower = name.toLowerCase();
  const sourceLower = source.toLowerCase();

  if (
    nameLower.includes('tập kết') ||
    nameLower.includes('bãi rác') ||
    nameLower.includes('xử lý') ||
    sourceLower.includes('bãi rác')
  ) {
    return 'waste_station';
  }
  if (
    nameLower.includes('thu gom') ||
    nameLower.includes('cộng đồng') ||
    sourceLower.includes('thu gom')
  ) {
    return 'collection';
  }
  return 'recycling';
}

// ─── Directions ───────────────────────────────────────────────

export interface DirectionsResult {
  route: google.maps.DirectionsResult;
  distance: string;
  duration: string;
}

export async function getDirections(
  origin: { lat: number; lng: number },
  destination: { lat: number; lng: number },
  travelMode: google.maps.TravelMode = google.maps.TravelMode.DRIVING
): Promise<DirectionsResult | null> {
  try {
    await loadGoogleMaps();
    const service = new google.maps.DirectionsService();

    const result = await service.route({
      origin: new google.maps.LatLng(origin.lat, origin.lng),
      destination: new google.maps.LatLng(destination.lat, destination.lng),
      travelMode,
      provideRouteAlternatives: false,
    });

    if (result.routes.length === 0) return null;

    const leg = result.routes[0].legs[0];
    return {
      route: result,
      distance: leg.distance?.text || '',
      duration: leg.duration?.text || '',
    };
  } catch (err) {
    console.error('Directions error:', err);
    return null;
  }
}
