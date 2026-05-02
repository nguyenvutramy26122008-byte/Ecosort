import { WasteCategory } from '../constants/wasteCategories';

export interface WasteAnalysisResult {
  detected: boolean;
  waste_type?: string;
  category?: WasteCategory;
  confidence?: number;
  bin_color?: string;
  bin_instruction?: string;
  handling_steps?: string[];
  recycle_tips?: string;
  environmental_impact?: string;
  examples?: string[];
  is_bulky?: boolean;
  estimated_size?: 'small' | 'medium' | 'large';
}

class GeminiService {
  parseJsonResponse(text: string): WasteAnalysisResult {
    let jsonStr = text.trim();

    // Remove markdown code blocks if present
    const jsonMatch = jsonStr.match(/```(?:json)?\s*([\s\S]*)\s*```/);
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

      if (result.handling_steps && !Array.isArray(result.handling_steps)) {
        result.handling_steps = undefined;
      }

      if (result.examples && !Array.isArray(result.examples)) {
        result.examples = undefined;
      }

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

        // Validate category — 6 categories only, no 'bulky'
        const validCategories = ['recyclable', 'organic', 'general', 'hazardous', 'electronic', 'medical'];
        if (!validCategories.includes(normalizedCategory)) {
          // Try to map common variations including Vietnamese diacritical variants
          const categoryMap: Record<string, string> = {
            'tai che': 'recyclable',
            'tachche': 'recyclable',
            'huu co': 'organic',
            'organic': 'organic',
            'thong thuong': 'general',
            'general': 'general',
            'nguy hai': 'hazardous',
            'hazardous': 'hazardous',
            'dien tu': 'electronic',
            'electronic': 'electronic',
            // Legacy: map old 'bulky' to 'general' + isBulky flag
            'cong kenh': 'general',
            'bulky': 'general',
            'y te': 'medical',
            'medical': 'medical',
          };
          const mapped = categoryMap[normalizedCategory];
          if (mapped) {
            // If old "bulky" category comes in, set isBulky flag
            if (normalizedCategory === 'cong kenh' || normalizedCategory === 'bulky') {
              result.is_bulky = true;
            }
            result.category = mapped as WasteAnalysisResult['category'];
          } else {
            result.category = normalizedCategory as WasteAnalysisResult['category'];
          }
        } else {
          result.category = normalizedCategory as WasteAnalysisResult['category'];
        }

        // Ensure is_bulky defaults to false
        if (result.is_bulky === undefined) {
          result.is_bulky = false;
        }
      }

      return result;
    } catch (error) {
      console.error('Failed to parse Gemini response:', error);
      throw new Error('Failed to parse AI response. Please try again.');
    }
  }

  async analyzeWaste(imageBase64: string): Promise<WasteAnalysisResult> {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 35000);

      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageBase64 }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));

        if (response.status === 401) {
          throw new Error('API key is invalid. Please check your configuration.');
        } else if (response.status === 429) {
          throw new Error('Rate limit exceeded. Please try again later.');
        } else {
          throw new Error(errorData.error || `API error: ${response.status}`);
        }
      }

      const data = await response.json();

      if (!data.text) {
        throw new Error('No response from AI.');
      }

      return this.parseJsonResponse(data.text);
    } catch (error) {
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          throw new Error('Request timed out. Please try again.');
        }
        throw error;
      }
      throw new Error('An unknown error occurred. Please try again.');
    }
  }
}

export const geminiService = new GeminiService();
export default geminiService;
