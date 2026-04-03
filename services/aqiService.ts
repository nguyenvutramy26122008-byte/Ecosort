const CACHE_KEY = 'eco_aqi_cache';
const CACHE_TTL = 60 * 60 * 1000; // 1 hour

const AQICN_API_URL = 'https://api.waqi.info/feed/haiphong/';

export interface AQIData {
  aqi: number;
  level: 'Tốt' | 'Trung bình' | 'Kém' | 'Xấu' | 'Rất xấu' | 'Nguy hiểm';
  color: string;
  emoji: string;
  dominantPollutant: string;
  updatedAt: string;
}

interface AQIResponse {
  status: string;
  data?: {
    aqi: number | string;
    dominentpol?: string;
    updated?: string;
    idx?: number;
    attributions?: Array<{ name: string; url: string }>;
  };
  error?: string;
}

function getAQILevel(aqi: number): {
  level: AQIData['level'];
  color: string;
  emoji: string;
} {
  if (aqi <= 50)
    return { level: 'Tốt', color: '#22C55E', emoji: '😊' };
  if (aqi <= 100)
    return { level: 'Trung bình', color: '#FACC15', emoji: '😐' };
  if (aqi <= 150)
    return { level: 'Kém', color: '#F97316', emoji: '😷' };
  if (aqi <= 200)
    return { level: 'Xấu', color: '#EF4444', emoji: '😨' };
  if (aqi <= 300)
    return { level: 'Rất xấu', color: '#8B5CF6', emoji: '🚨' };
  return { level: 'Nguy hiểm', color: '#7F1D1D', emoji: '☠️' };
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

  const apiKey = process.env.NEXT_PUBLIC_AQICN_API_KEY;

  if (!apiKey) {
    console.warn('AQICN API key not configured. Add NEXT_PUBLIC_AQICN_API_KEY to .env.local');
    return null;
  }

  try {
    const url = `${AQICN_API_URL}?token=${apiKey}`;
    console.log('Fetching AQI from:', url.replace(apiKey, '***')); // Debug log

    const response = await fetch(url, {
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const result: AQIResponse = await response.json();
    console.log('AQI Response status:', result.status);

    if (result.status !== 'ok') {
      console.error('AQI API error:', result.error || 'Unknown error');
      throw new Error(result.error || 'API returned error status');
    }

    if (!result.data) {
      throw new Error('No data in API response');
    }

    // Handle AQI value that might be string or number
    let aqiValue = typeof result.data.aqi === 'string'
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

    console.log('AQI Data:', aqiData); // Debug log

    // Cache the result
    setCachedData(aqiData);

    return aqiData;
  } catch (error) {
    console.error('AQI fetch error:', error);
    // Return cached data even if expired, as fallback
    if (cached) {
      console.log('Returning expired cached AQI data');
      return cached.data;
    }
    return null;
  }
}

export function clearAQICache(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(CACHE_KEY);
}
