const CACHE_KEY = 'eco_aqi_cache';
const CACHE_TTL = 60 * 60 * 1000; // 1 hour

export interface AQIData {
  aqi: number;
  level: 'Tot' | 'Trung binh' | 'Kem' | 'Xau' | 'Rat xau' | 'Nguy hiem';
  color: string;
  emoji: string;
  dominantPollutant: string;
  updatedAt: string;
}

interface AQIResponseData {
  aqi: number | string;
  dominentpol?: string;
  updated?: string;
  idx?: number;
  attributions?: Array<{ name: string; url: string }>;
}

function getAQILevel(aqi: number): {
  level: AQIData['level'];
  color: string;
  emoji: string;
} {
  if (aqi <= 50)
    return { level: 'Tot', color: '#22C55E', emoji: '\uD83D\uDE0A' };
  if (aqi <= 100)
    return { level: 'Trung binh', color: '#FACC15', emoji: '\uD83D\uDE10' };
  if (aqi <= 150)
    return { level: 'Kem', color: '#F97316', emoji: '\uD83D\uDE37' };
  if (aqi <= 200)
    return { level: 'Xau', color: '#EF4444', emoji: '\uD83D\uDE28' };
  if (aqi <= 300)
    return { level: 'Rat xau', color: '#8B5CF6', emoji: '\uD83D\uDEA8' };
  return { level: 'Nguy hiem', color: '#7F1D1D', emoji: '\u2620\uFE0F' };
}

function getCachedData(): { data: AQIData; timestamp: number } | null {
  if (typeof window === 'undefined') return null;
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (!cached) return null;
    return JSON.parse(cached);
  } catch {
    return null;
  }
}

function setCachedData(aqiData: AQIData): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ data: aqiData, timestamp: Date.now() })
    );
  } catch {
    // Storage unavailable
  }
}

function isCacheValid(timestamp: number): boolean {
  return Date.now() - timestamp < CACHE_TTL;
}

export async function fetchAQIData(): Promise<AQIData | null> {
  // Check cache first
  const cached = getCachedData();
  if (cached && isCacheValid(cached.timestamp)) {
    return cached.data;
  }

  try {
    const response = await fetch('/api/aqi', {
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const result: { data?: AQIResponseData; error?: string } = await response.json();

    if (!result.data) {
      throw new Error('No data in API response');
    }

    // Handle AQI value that might be string or number
    const aqiValue = typeof result.data.aqi === 'string'
      ? parseInt(result.data.aqi, 10)
      : result.data.aqi;

    // Check if valid number
    if (isNaN(aqiValue)) {
      throw new Error('Invalid AQI value');
    }

    const { level, color, emoji } = getAQILevel(aqiValue);

    const aqiData: AQIData = {
      aqi: aqiValue,
      level,
      color,
      emoji,
      dominantPollutant: result.data.dominentpol || 'PM2.5',
      updatedAt: result.data.updated || new Date().toISOString(),
    };

    // Cache the result
    setCachedData(aqiData);

    return aqiData;
  } catch (error) {
    console.error('AQI fetch error:', error);
    // Return cached data even if expired, as fallback
    if (cached) {
      return cached.data;
    }
    return null;
  }
}

export function clearAQICache(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(CACHE_KEY);
}
