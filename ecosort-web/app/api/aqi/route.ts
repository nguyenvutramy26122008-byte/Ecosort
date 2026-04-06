import { NextResponse } from 'next/server';

const AQICN_API_URL = 'https://api.waqi.info/feed/haiphong/';

export async function GET() {
  const apiKey = process.env.AQICN_API_KEY || process.env.NEXT_PUBLIC_AQICN_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: 'AQICN API key not configured' },
      { status: 500 }
    );
  }

  try {
    const response = await fetch(`${AQICN_API_URL}?token=${apiKey}`, {
      signal: AbortSignal.timeout(10000),
    });

    if (!response.ok) {
      return NextResponse.json(
        { error: `HTTP ${response.status}` },
        { status: response.status }
      );
    }

    const result = await response.json();

    if (result.status !== 'ok') {
      return NextResponse.json(
        { error: result.error || 'API returned error status' },
        { status: 502 }
      );
    }

    return NextResponse.json(
      { data: result.data },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=7200',
        },
      }
    );
  } catch (error) {
    console.error('AQI proxy error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch AQI data' },
      { status: 500 }
    );
  }
}
