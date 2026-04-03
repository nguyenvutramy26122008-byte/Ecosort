export interface WasteAnalysisResult {
  detected: boolean;
  waste_type?: string;
  category?: 'recyclable' | 'organic' | 'general' | 'hazardous' | 'electronic' | 'bulky';
  confidence?: number;
  bin_color?: string;
  bin_instruction?: string;
  handling_steps?: string[];
  recycle_tips?: string;
  environmental_impact?: string;
  examples?: string[];
}

const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent';

const GEMINI_PROMPT = `Bạn là chuyên gia phân loại rác thải. Hãy phân tích ảnh và trả về JSON theo đúng cấu trúc sau, KHÔNG thêm bất kỳ text nào khác ngoài JSON:

{
  "detected": true/false,
  "waste_type": "tên loại rác bằng tiếng Việt",
  "category": "recyclable|organic|general|hazardous|electronic|bulky",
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

Nếu không phát hiện rác hoặc ảnh không rõ, trả về detected: false.`;

class GeminiService {
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY || '';
  }

  private getApiKey(): string {
    const key = this.apiKey;
    if (!key) {
      throw new Error('Gemini API key not configured. Please set NEXT_PUBLIC_GEMINI_API_KEY in your environment.');
    }
    return key;
  }

  parseJsonResponse(text: string): WasteAnalysisResult {
    let jsonStr = text.trim();

    // Remove markdown code blocks if present
    const jsonMatch = jsonStr.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (jsonMatch) {
      jsonStr = jsonMatch[1];
    }

    // Remove any text before the first { and after the last }
    const firstBrace = jsonStr.indexOf('{');
    const lastBrace = jsonStr.lastIndexOf('}');
    if (firstBrace !== -1 && lastBrace !== -1) {
      jsonStr = jsonStr.substring(firstBrace, lastBrace + 1);
    }

    try {
      const result = JSON.parse(jsonStr) as WasteAnalysisResult;

      // Validate required fields
      if (typeof result.detected !== 'boolean') {
        throw new Error('Invalid response: missing detected field');
      }

      if (result.detected) {
        if (!result.waste_type || !result.category || typeof result.confidence !== 'number') {
          throw new Error('Invalid response: missing required fields for detected waste');
        }

        // Normalize category to lowercase
        const categoryValue = result.category as string;
        const normalizedCategory = categoryValue.toLowerCase();

        // Validate category
        const validCategories = ['recyclable', 'organic', 'general', 'hazardous', 'electronic', 'bulky'];
        if (!validCategories.includes(normalizedCategory)) {
          // Try to map common variations
          const categoryMap: Record<string, string> = {
            'tái chế': 'recyclable',
            'tachche': 'recyclable',
            'huu co': 'organic',
            'organic': 'organic',
            'thong thuong': 'general',
            'general': 'general',
            'nguy hai': 'hazardous',
            'hazardous': 'hazardous',
            'dien tu': 'electronic',
            'electronic': 'electronic',
            'congkiennh': 'bulky',
            'bulky': 'bulky',
          };
          const mapped = categoryMap[normalizedCategory];
          if (mapped) {
            result.category = mapped as WasteAnalysisResult['category'];
          } else {
            result.category = normalizedCategory as WasteAnalysisResult['category'];
          }
        } else {
          result.category = normalizedCategory as WasteAnalysisResult['category'];
        }
      }

      return result;
    } catch (error) {
      console.error('Failed to parse Gemini response:', error);
      throw new Error('Không thể phân tích phản hồi từ AI. Vui lòng thử lại.');
    }
  }

  async analyzeWaste(imageBase64: string): Promise<WasteAnalysisResult> {
    try {
      // Build request body
      const requestBody = {
        contents: [
          {
            parts: [
              {
                text: GEMINI_PROMPT,
              },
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

      // Make API call with timeout
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 30000); // 30s timeout

      const response = await fetch(`${GEMINI_API_URL}?key=${this.getApiKey()}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('Gemini API error:', response.status, errorText);

        if (response.status === 401) {
          throw new Error('API key không hợp lệ. Vui lòng kiểm tra NEXT_PUBLIC_GEMINI_API_KEY.');
        } else if (response.status === 429) {
          throw new Error('Đã vượt quá giới hạn API. Vui lòng thử lại sau.');
        } else {
          throw new Error(`Lỗi API: ${response.status}. Vui lòng thử lại.`);
        }
      }

      const data = await response.json();

      // Extract text from response
      const generatedText = data.candidates?.[0]?.content?.parts?.[0]?.text;

      if (!generatedText) {
        throw new Error('Không nhận được phản hồi từ AI.');
      }

      return this.parseJsonResponse(generatedText);
    } catch (error) {
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          throw new Error('Yêu cầu bị timeout. Vui lòng thử lại.');
        }
        throw error;
      }
      throw new Error('Đã xảy ra lỗi không xác định. Vui lòng thử lại.');
    }
  }
}

export const geminiService = new GeminiService();
export default geminiService;
