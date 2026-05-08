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
      libraries: ['places', 'geometry', 'marker'],
    });
    initialized = true;
  }

  await importLibrary('maps');
  await importLibrary('places');
  await importLibrary('geometry');
  await importLibrary('marker');
  mapsLib = google.maps;
  return mapsLib;
}

// ─── Search Result (giữ interface cũ để tương thích) ─────────

export interface SearchResult {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

// ─── Autocomplete Search (thay thế Nominatim) ────────────────

export async function searchAddress(query: string): Promise<SearchResult[]> {
  if (!query || query.length < 2) return [];

  try {
    await loadGoogleMaps();
    const service = new google.maps.places.AutocompleteService();
    const predictions = await new Promise<google.maps.places.AutocompletePrediction[]>(
      (resolve, reject) => {
        service.getPlacePredictions(
          {
            input: query,
            componentRestrictions: { country: 'vn' },
            types: ['establishment', 'geocode'],
          },
          (results, status) => {
            if (status === google.maps.places.PlacesServiceStatus.OK && results) {
              resolve(results);
            } else {
              resolve([]);
            }
          }
        );
      }
    );

    // Get details for each prediction to retrieve lat/lng
    const detailsResults: SearchResult[] = [];
    const geocoder = new google.maps.Geocoder();

    for (const p of predictions.slice(0, 5)) {
      try {
        const result = await new Promise<google.maps.GeocoderResult | null>(
          (resolve) => {
            geocoder.geocode({ placeId: p.place_id }, (results, status) => {
              if (status === google.maps.GeocoderStatus.OK && results?.[0]) {
                resolve(results[0]);
              } else {
                resolve(null);
              }
            });
          }
        );
        if (result) {
          detailsResults.push({
            id: p.place_id,
            name: p.description,
            lat: result.geometry.location.lat(),
            lng: result.geometry.location.lng(),
          });
        }
      } catch {
        // Skip failed geocode
      }
    }

    return detailsResults;
  } catch (err) {
    console.error('Google Places search error:', err);
    return [];
  }
}

// ─── Nearby Places (thay thế Overpass API) ────────────────────

const RECYCLE_TYPES = [
  'recycling_center',         // trung tâm tái chế
  'waste_management',         // quản lý chất thải  
];

const WASTE_KEYWORDS_VI = [
  'thu mua phế liệu',
  'phế liệu',
  'tái chế',
  'rác thải',
  'thu gom rác',
  've chai',
  'đồng nát',
  'scrap',
  'recycle',
  'waste',
  'junk',
];

export async function fetchNearbyPOIs(
  lat: number,
  lng: number,
  radiusMeters = 5000
): Promise<CollectionPoint[]> {
  try {
    await loadGoogleMaps();
    
    // Create a temporary invisible div for PlacesService
    const tempDiv = document.createElement('div');
    const service = new google.maps.places.PlacesService(tempDiv);
    const location = new google.maps.LatLng(lat, lng);

    const allResults: CollectionPoint[] = [];
    const seenIds = new Set<string>();

    // --- Strategy 1: textSearch with Vietnamese keywords ---
    for (const keyword of WASTE_KEYWORDS_VI) {
      try {
        const results = await new Promise<google.maps.places.PlaceResult[]>(
          (resolve) => {
            service.textSearch(
              {
                query: keyword,
                location,
                radius: radiusMeters,
              },
              (results, status) => {
                if (status === google.maps.places.PlacesServiceStatus.OK && results) {
                  resolve(results);
                } else {
                  resolve([]);
                }
              }
            );
          }
        );

        for (const place of results) {
          if (!place.place_id || seenIds.has(place.place_id)) continue;
          if (!place.geometry?.location) continue;

          // Filter by distance
          const dist = google.maps.geometry.spherical.computeDistanceBetween(
            location,
            place.geometry.location
          );
          if (dist > radiusMeters) continue;

          seenIds.add(place.place_id);
          allResults.push(placeToCollectionPoint(place, keyword));
        }
      } catch {
        // Skip failed search
      }
    }

    // --- Strategy 2: nearbySearch with specific types ---
    for (const placeType of RECYCLE_TYPES) {
      try {
        const results = await new Promise<google.maps.places.PlaceResult[]>(
          (resolve) => {
            service.nearbySearch(
              {
                location,
                radius: radiusMeters,
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                type: placeType as any,
              },
              (results, status) => {
                if (status === google.maps.places.PlacesServiceStatus.OK && results) {
                  resolve(results);
                } else {
                  resolve([]);
                }
              }
            );
          }
        );

        for (const place of results) {
          if (!place.place_id || seenIds.has(place.place_id)) continue;
          if (!place.geometry?.location) continue;

          seenIds.add(place.place_id);
          allResults.push(placeToCollectionPoint(place, placeType));
        }
      } catch {
        // Skip failed search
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

function placeToCollectionPoint(
  place: google.maps.places.PlaceResult,
  source: string
): CollectionPoint {
  const name = place.name || 'Điểm thu gom';
  const nameLower = name.toLowerCase();
  const sourceLower = source.toLowerCase();

  // Determine type based on name + source context
  let type: CollectionPoint['type'] = 'recycling';
  if (
    nameLower.includes('tập kết') ||
    nameLower.includes('bãi rác') ||
    nameLower.includes('xử lý') ||
    nameLower.includes('waste_management') ||
    sourceLower === 'rác thải' ||
    sourceLower === 'waste'
  ) {
    type = 'waste_station';
  } else if (
    nameLower.includes('thu gom') ||
    nameLower.includes('cộng đồng') ||
    sourceLower === 'thu gom rác'
  ) {
    type = 'collection';
  }

  return {
    id: `gmap-${place.place_id}`,
    name,
    address: place.vicinity || place.formatted_address || '',
    lat: place.geometry!.location!.lat(),
    lng: place.geometry!.location!.lng(),
    type,
    phone: undefined, // phone requires a separate getDetails call
  };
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
