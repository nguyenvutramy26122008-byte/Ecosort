const CACHE_KEY = 'eco_weather_cache';
const CACHE_TTL = 30 * 60 * 1000; // 30 min

export interface WeatherCurrent {
  temp: number;
  feels_like: number;
  humidity: number;
  wind_speed: number;
  uvi: number;
  description: string;
  icon: string;
  main: string;
}

export interface WeatherDaily {
  dt: number;
  temp_min: number;
  temp_max: number;
  description: string;
  icon: string;
  pop: number; // % rain probability
}

export interface WeatherAlert {
  event: string;
  description: string;
  start: number;
  end: number;
  sender: string;
}

export interface WeatherData {
  current: WeatherCurrent;
  daily: WeatherDaily[];
  alerts: WeatherAlert[];
}

export function getWeatherIcon(icon: string): string {
  const map: Record<string, string> = {
    '01d': '☀️', '01n': '🌙',
    '02d': '⛅', '02n': '☁️',
    '03d': '☁️', '03n': '☁️',
    '04d': '☁️', '04n': '☁️',
    '09d': '🌧️', '09n': '🌧️',
    '10d': '🌦️', '10n': '🌧️',
    '11d': '⛈️', '11n': '⛈️',
    '13d': '❄️', '13n': '❄️',
    '50d': '🌫️', '50n': '🌫️',
  };
  return map[icon] || '🌤️';
}

export function getUVLevel(uvi: number): { label: string; color: string } {
  if (uvi <= 2) return { label: 'Thấp', color: '#22C55E' };
  if (uvi <= 5) return { label: 'TB', color: '#FACC15' };
  if (uvi <= 7) return { label: 'Cao', color: '#F97316' };
  if (uvi <= 10) return { label: 'Rất cao', color: '#EF4444' };
  return { label: 'Nguy hiểm', color: '#7F1D1D' };
}

/**
 * Get a smart eco-tip based on current weather for waste/recycling context.
 */
export function getWeatherEcoTip(current: WeatherCurrent): string {
  if (current.main === 'Rain' || current.main === 'Drizzle' || current.main === 'Thunderstorm') {
    return '🌧️ Trời mưa — hãy đậy kín thùng rác để tránh rác bị cuốn trôi và gây ô nhiễm nước';
  }
  if (current.temp >= 35) {
    return '🌡️ Nắng nóng — rác hữu cơ phân hủy nhanh hơn, hãy đổ rác sớm để tránh bốc mùi';
  }
  if (current.humidity >= 85) {
    return '💧 Độ ẩm cao — bảo quản rác tái chế (giấy, bìa) ở nơi khô ráo';
  }
  if (current.wind_speed >= 8) {
    return '💨 Gió mạnh — buộc kỹ túi rác, tránh rác nhẹ bay vào môi trường';
  }
  if (current.uvi >= 8) {
    return '☀️ Tia UV rất cao — tránh phơi rác nhựa ngoài trời lâu (giải phóng vi nhựa)';
  }
  return '🌿 Thời tiết tốt — thời điểm lý tưởng để phân loại và mang rác tái chế đến điểm thu gom!';
}

function getCachedData(): { data: WeatherData; timestamp: number } | null {
  if (typeof window === 'undefined') return null;
  try {
    const cached = localStorage.getItem(CACHE_KEY);
    if (!cached) return null;
    return JSON.parse(cached);
  } catch {
    return null;
  }
}

function setCachedData(weatherData: WeatherData): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(
      CACHE_KEY,
      JSON.stringify({ data: weatherData, timestamp: Date.now() })
    );
  } catch {
    // Storage full
  }
}

export async function fetchWeatherData(): Promise<WeatherData | null> {
  const cached = getCachedData();
  if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
    return cached.data;
  }

  try {
    const response = await fetch('/api/weather', {
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const result = await response.json();

    if (!result.data) {
      throw new Error('No data in API response');
    }

    const weatherData: WeatherData = result.data;
    setCachedData(weatherData);
    return weatherData;
  } catch (error) {
    console.error('Weather fetch error:', error);
    if (cached) return cached.data;
    return null;
  }
}

export function clearWeatherCache(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(CACHE_KEY);
}
