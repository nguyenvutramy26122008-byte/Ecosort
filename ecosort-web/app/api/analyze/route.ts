import { NextRequest, NextResponse } from 'next/server';
import { checkRateLimit } from '@/lib/rateLimiter';

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent';

const GEMINI_PROMPT = `Bạn là chuyên gia phân loại rác thải. Hãy phân tích ảnh và trả về JSON theo đúng cấu trúc sau, KHÔNG thêm bất kỳ text nào khác ngoài JSON:

{
  "detected": true/false,
  "waste_type": "tên loại rác bằng tiếng Việt",
  "category": "recyclable|organic|general|hazardous|electronic|medical",
  "is_bulky": true/false,
  "estimated_size": "small|medium|large",
  "confidence": 0-100,
  "bin_color": "màu thùng rác phù hợp",
  "bin_instruction": "bỏ vào thùng nào, mô tả ngắn",
  "handling_steps": [
    "bước 1 xử lý",
    "bước 2 xử lý",
    "bước 3 xử lý"
  ],
  "recycle_tips": "mẹo tái chế hoặc lưu ý đặc biệt",
  "environmental_impact": "tác động môi trường nếu không xử lý đúng cách",
  "examples": ["ví dụ 1", "ví dụ 2"]
}

HƯỚNG DẪN PHÂN LOẠI (6 nhóm chính):
- recyclable: nhựa, giấy, kim loại, thủy tinh sạch → thùng VÀNG
- organic: thức ăn thừa, rau củ, lá cây → thùng XANH LÁ
- general: rác không tái chế và không nguy hại → thùng XÁM/ĐEN
- hazardous: pin, hóa chất, thuốc, bóng đèn → thùng ĐỎ
- electronic: thiết bị điện tử, dây cáp, sạc → thùng CAM
- medical: khẩu trang y tế, băng gạc, kim tiêm, vỏ thuốc, găng tay y tế → thùng HỒNG Y TẾ

TRƯỜNG is_bulky:
- true: vật phẩm có kích thước lớn không vừa thùng rác thông thường (bàn ghế, tủ, sofa, xe đạp, tivi lớn, tủ lạnh, máy giặt)
- false: vật phẩm kích thước bình thường

TRƯỜNG estimated_size:
- small: cầm tay được (chai, lon, giấy)
- medium: vài kg (túi rác, hộp lớn)
- large: phải 2 người mới di chuyển được

VẬT CỒNG KỀNH vẫn phải có category chính:
- Tủ lạnh → electronic + is_bulky: true
- Bàn ghế gỗ → recyclable hoặc general + is_bulky: true
- Sofa → general + is_bulky: true

QUY TẮC QUAN TRỌNG VỀ RÁC Y TẾ (category = "medical"):
- Kim tiêm, ống tiêm, lưỡi dao mổ → medical
- Bông băng, gạc dính máu/dịch → medical
- Găng tay y tế đã sử dụng → medical
- Que test nhanh (COVID, thai, đường huyết) → medical
- Thuốc hết hạn, thuốc thừa → medical
- Ống nghiệm, lọ xét nghiệm → medical
- KHÔNG phân loại rác y tế vào "general" hay "hazardous"

Nếu không phát hiện rác hoặc ảnh không rõ, trả về detected: false.`;

export async function POST(request: NextRequest) {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    return NextResponse.json(
      { error: 'Gemini API key not configured' },
      { status: 500 }
    );
  }

  try {
    const { allowed } = checkRateLimit(request, 30);
    if (!allowed) {
      return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 });
    }

    const body = await request.json();
    const { imageBase64 } = body;

    if (!imageBase64 || typeof imageBase64 !== 'string') {
      return NextResponse.json(
        { error: 'Missing or invalid imageBase64' },
        { status: 400 }
      );
    }

    if (imageBase64.length > 7_000_000) {
      return NextResponse.json(
        { error: 'Image too large (max ~5MB)' },
        { status: 413 }
      );
    }

    if (!/^(\/9j\/|iVBOR|UklG)/.test(imageBase64)) {
      return NextResponse.json(
        { error: 'Invalid image format' },
        { status: 415 }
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
        maxOutputTokens: 4096,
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
      await response.text();
      console.error('Gemini API error:', response.status);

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
