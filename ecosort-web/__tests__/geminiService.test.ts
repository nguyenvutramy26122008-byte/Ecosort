import { describe, it, expect } from 'vitest';
import { geminiService } from '../services/geminiService';

describe('GeminiService.parseJsonResponse', () => {
  // --- Happy paths ---

  it('parses valid JSON with detected=true', () => {
    const input = JSON.stringify({
      detected: true,
      waste_type: 'Chai nhựa',
      category: 'recyclable',
      confidence: 92,
      bin_color: 'Xanh dương',
      bin_instruction: 'Bỏ vào thùng tái chế',
      handling_steps: ['Rửa sạch', 'Bỏ vào thùng'],
      recycle_tips: 'Tái chế thành sợi polyester',
      environmental_impact: 'Mất 450 năm phân hủy',
      examples: ['Chai nước', 'Chai dầu ăn'],
    });

    const result = geminiService.parseJsonResponse(input);
    expect(result.detected).toBe(true);
    expect(result.waste_type).toBe('Chai nhựa');
    expect(result.category).toBe('recyclable');
    expect(result.confidence).toBe(92);
    expect(result.handling_steps).toHaveLength(2);
    expect(result.examples).toContain('Chai nước');
  });

  it('parses valid JSON with detected=false', () => {
    const input = '{"detected": false}';
    const result = geminiService.parseJsonResponse(input);
    expect(result.detected).toBe(false);
  });

  // --- Markdown code block handling ---

  it('strips markdown ```json code block', () => {
    const input = '```json\n{"detected": false}\n```';
    const result = geminiService.parseJsonResponse(input);
    expect(result.detected).toBe(false);
  });

  it('strips markdown ``` code block (no language)', () => {
    const input = '```\n{"detected": true, "waste_type": "Pin", "category": "hazardous", "confidence": 88}\n```';
    const result = geminiService.parseJsonResponse(input);
    expect(result.detected).toBe(true);
    expect(result.category).toBe('hazardous');
  });

  it('drops malformed array fields instead of crashing', () => {
    const input = JSON.stringify({
      detected: true,
      waste_type: 'Chai nhá»±a',
      category: 'recyclable',
      confidence: 92,
      handling_steps: 'Rá»­a sáº¡ch',
      examples: 'Chai nÆ°á»›c',
    });

    const result = geminiService.parseJsonResponse(input);
    expect(result.handling_steps).toBeUndefined();
    expect(result.examples).toBeUndefined();
  });

  // --- Extra text handling ---

  it('handles extra text before/after JSON', () => {
    const input = 'Here is the result:\n{"detected": true, "waste_type": "Giấy", "category": "recyclable", "confidence": 85}\nDone.';
    const result = geminiService.parseJsonResponse(input);
    expect(result.detected).toBe(true);
    expect(result.waste_type).toBe('Giấy');
  });

  // --- Category normalization ---

  it('normalizes uppercase category to lowercase', () => {
    const input = JSON.stringify({
      detected: true,
      waste_type: 'Vỏ chuối',
      category: 'ORGANIC',
      confidence: 90,
    });
    const result = geminiService.parseJsonResponse(input);
    expect(result.category).toBe('organic');
  });

  it('normalizes mixed-case category', () => {
    const input = JSON.stringify({
      detected: true,
      waste_type: 'TV cũ',
      category: 'Electronic',
      confidence: 75,
    });
    const result = geminiService.parseJsonResponse(input);
    expect(result.category).toBe('electronic');
  });

  // --- All 6 valid categories ---

  const validCategories = ['recyclable', 'organic', 'general', 'hazardous', 'electronic', 'medical'] as const;
  validCategories.forEach((cat) => {
    it(`accepts category "${cat}"`, () => {
      const input = JSON.stringify({
        detected: true,
        waste_type: 'Test',
        category: cat,
        confidence: 80,
      });
      const result = geminiService.parseJsonResponse(input);
      expect(result.category).toBe(cat);
    });
  });

  it('maps legacy "bulky" category to "general" with is_bulky flag', () => {
    const input = JSON.stringify({
      detected: true,
      waste_type: 'Sofa cũ',
      category: 'bulky',
      confidence: 85,
    });
    const result = geminiService.parseJsonResponse(input);
    expect(result.category).toBe('general');
    expect(result.is_bulky).toBe(true);
  });

  // --- Error cases ---

  it('throws on missing detected field', () => {
    const input = '{"waste_type": "Nhựa"}';
    expect(() => geminiService.parseJsonResponse(input)).toThrow('Failed to parse');
  });

  it('throws on detected=true but missing required fields', () => {
    const input = '{"detected": true}';
    expect(() => geminiService.parseJsonResponse(input)).toThrow('Failed to parse');
  });

  it('throws on detected=true with missing confidence', () => {
    const input = '{"detected": true, "waste_type": "X", "category": "organic"}';
    expect(() => geminiService.parseJsonResponse(input)).toThrow('Failed to parse');
  });

  it('throws on completely invalid JSON', () => {
    const input = 'this is not json at all';
    expect(() => geminiService.parseJsonResponse(input)).toThrow('Failed to parse');
  });

  it('throws on empty string', () => {
    expect(() => geminiService.parseJsonResponse('')).toThrow();
  });

  // --- Whitespace handling ---

  it('handles JSON with leading/trailing whitespace', () => {
    const input = '  \n  {"detected": false}  \n  ';
    const result = geminiService.parseJsonResponse(input);
    expect(result.detected).toBe(false);
  });
});
