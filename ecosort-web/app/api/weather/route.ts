import { NextResponse } from 'next/server';

// Use FREE endpoints instead of One Call 3.0 (which requires separate subscription)
const OWM_CURRENT = 'https://api.openweathermap.org/data/2.5/weather';
const OWM_FORECAST = 'https://api.openweathermap.org/data/2.5/forecast';

export async function GET(request: Request) {
  const apiKey = process.env.OPENWEATHER_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: 'OpenWeatherMap API key not configured' },
      { status: 500 }
    );
  }

  const { searchParams } = new URL(request.url);
  const lat = searchParams.get('lat') || '20.8449';
  const lon = searchParams.get('lon') || '106.6881';

  try {
    // Fetch current weather + 5-day forecast in parallel
    const [currentRes, forecastRes] = await Promise.all([
      fetch(
        `${OWM_CURRENT}?lat=${lat}&lon=${lon}&units=metric&lang=vi&appid=${apiKey}`,
        { signal: AbortSignal.timeout(10000) }
      ),
      fetch(
        `${OWM_FORECAST}?lat=${lat}&lon=${lon}&units=metric&lang=vi&cnt=40&appid=${apiKey}`,
        { signal: AbortSignal.timeout(10000) }
      ),
    ]);

    if (!currentRes.ok) {
      const errorText = await currentRes.text();
      console.error('OWM current error:', currentRes.status, errorText);
      return NextResponse.json(
        { error: `OpenWeatherMap API error: ${currentRes.status}` },
        { status: currentRes.status }
      );
    }

    const currentData = await currentRes.json();
    const forecastData = forecastRes.ok ? await forecastRes.json() : null;

    // Extract daily forecast from 3-hourly data (pick midday for each day)
    const dailyMap = new Map<string, {
      dt: number;
      temp_min: number;
      temp_max: number;
      description: string;
      icon: string;
      pop: number;
    }>();

    if (forecastData?.list) {
      for (const item of forecastData.list) {
        const date = new Date(item.dt * 1000).toISOString().split('T')[0];
        const existing = dailyMap.get(date);
        const temp = item.main.temp;
        const pop = Math.round((item.pop || 0) * 100);

        if (!existing) {
          dailyMap.set(date, {
            dt: item.dt,
            temp_min: Math.round(temp),
            temp_max: Math.round(temp),
            description: item.weather?.[0]?.description || '',
            icon: item.weather?.[0]?.icon || '01d',
            pop,
          });
        } else {
          existing.temp_min = Math.min(existing.temp_min, Math.round(temp));
          existing.temp_max = Math.max(existing.temp_max, Math.round(temp));
          if (pop > existing.pop) existing.pop = pop;
          // Prefer midday icon (12:00)
          const hour = new Date(item.dt * 1000).getHours();
          if (hour >= 11 && hour <= 14) {
            existing.icon = item.weather?.[0]?.icon || existing.icon;
            existing.description = item.weather?.[0]?.description || existing.description;
          }
        }
      }
    }

    const daily = Array.from(dailyMap.values()).slice(0, 5);

    const result = {
      current: {
        temp: Math.round(currentData.main.temp),
        feels_like: Math.round(currentData.main.feels_like),
        humidity: currentData.main.humidity,
        wind_speed: currentData.wind?.speed || 0,
        uvi: 0, // Not available in free API, will be hidden
        description: currentData.weather?.[0]?.description || '',
        icon: currentData.weather?.[0]?.icon || '01d',
        main: currentData.weather?.[0]?.main || '',
      },
      daily,
      alerts: [], // Not available in free API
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
