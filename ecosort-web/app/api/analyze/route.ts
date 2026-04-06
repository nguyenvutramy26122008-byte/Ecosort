import { NextRequest, NextResponse } from 'next/server';

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1/models/gemini-2.5-flash:generateContent';

const GEMINI_PROMPT = `Ban la chuyen gia phan loai rac thai. Hay phan tich anh va tra ve JSON theo dung cau truc sau, KHONG them bat ky text nao khac ngoai JSON:

{
  "detected": true/false,
  "waste_type": "ten loai rac bang tieng Viet",
  "category": "recyclable|organic|general|hazardous|electronic|bulky",
  "confidence": 0-100,
  "bin_color": "mau thung rac phu hop",
  "bin_instruction": "bo vao thung nao, mo ta ngan",
  "handling_steps": [
    "buoc 1 xu ly",
    "buoc 2 xu ly",
    "buoc 3 xu ly"
  ],
  "recycle_tips": "meo tai che hoac luu y dac biet",
  "environmental_impact": "tac dong moi truong neu khong xu ly dung cach",
  "examples": ["vi du 1", "vi du 2"]
}

Neu khong phat hien rac hoac anh khong ro, tra ve detected: false.`;

export async function POST(request: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: 'Gemini API key not configured' },
      { status: 500 }
    );
  }

  try {
    const body = await request.json();
    const { imageBase64 } = body;

    if (!imageBase64 || typeof imageBase64 !== 'string') {
      return NextResponse.json(
        { error: 'Missing or invalid imageBase64' },
        { status: 400 }
      );
    }

    const requestBody = {
      contents: [
        {
          parts: [
            { text: GEMINI_PROMPT },
            {
              inlineData: {
                mimeType: 'image/jpeg',
                data: imageBase64,
              },
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.3,
        topK: 32,
        topP: 0.8,
        maxOutputTokens: 30000,
      },
    };

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000);

    const response = await fetch(`${GEMINI_API_URL}?key=${apiKey}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(requestBody),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Gemini API error:', response.status, errorText);

      if (response.status === 401) {
        return NextResponse.json({ error: 'API key is invalid' }, { status: 401 });
      }
      if (response.status === 429) {
        return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });
      }
      return NextResponse.json({ error: `API error: ${response.status}` }, { status: response.status });
    }

    const data = await response.json();
    const generatedText = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!generatedText) {
      return NextResponse.json({ error: 'No response from AI' }, { status: 502 });
    }

    return NextResponse.json({ text: generatedText });
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      return NextResponse.json({ error: 'Request timeout' }, { status: 504 });
    }
    console.error('Analyze API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
