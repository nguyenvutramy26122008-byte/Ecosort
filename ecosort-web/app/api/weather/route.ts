import { NextResponse } from 'next/server';

const OWM_BASE = 'https://api.openweathermap.org/data/3.0/onecall';

export async function GET(request: Request) {
  const apiKey = process.env.OPENWEATHER_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: 'OpenWeatherMap API key not configured' },
      { status: 500 }
    );
  }

  const { searchParams } = new URL(request.url);
  const lat = searchParams.get('lat') || '20.8449'; // Default: Hải Phòng
  const lon = searchParams.get('lon') || '106.6881';

  try {
    const response = await fetch(
      `${OWM_BASE}?lat=${lat}&lon=${lon}&exclude=minutely,hourly&units=metric&lang=vi&appid=${apiKey}`,
      { signal: AbortSignal.timeout(10000) }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error('OWM error:', response.status, errorText);
      return NextResponse.json(
        { error: `OpenWeatherMap API error: ${response.status}` },
        { status: response.status }
      );
    }

    const data = await response.json();

    // Extract what we need
    const result = {
      current: {
        temp: Math.round(data.current.temp),
        feels_like: Math.round(data.current.feels_like),
        humidity: data.current.humidity,
        wind_speed: data.current.wind_speed,
        uvi: data.current.uvi,
        description: data.current.weather?.[0]?.description || '',
        icon: data.current.weather?.[0]?.icon || '01d',
        main: data.current.weather?.[0]?.main || '',
      },
      daily: (data.daily || []).slice(0, 5).map((day: Record<string, unknown>) => ({
        dt: day.dt,
        temp_min: Math.round((day.temp as Record<string, number>).min),
        temp_max: Math.round((day.temp as Record<string, number>).max),
        description: ((day.weather as Record<string, string>[])?.[0])?.description || '',
        icon: ((day.weather as Record<string, string>[])?.[0])?.icon || '01d',
        pop: Math.round(((day.pop as number) || 0) * 100), // % rain probability
      })),
      alerts: (data.alerts || []).map((alert: Record<string, unknown>) => ({
        event: alert.event,
        description: alert.description,
        start: alert.start,
        end: alert.end,
        sender: alert.sender_name,
      })),
    };

    return NextResponse.json(
      { data: result },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=1800, stale-while-revalidate=3600',
        },
      }
    );
  } catch (error) {
    console.error('Weather proxy error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch weather data' },
      { status: 500 }
    );
  }
}
