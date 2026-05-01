import { describe, it, expect } from 'vitest';
import { calculateGreenImpact, getStatsByCategory } from '../hooks/useGreenImpact';
import type { ScanHistoryItem } from '../services/scanHistoryService';

function createMockItem(overrides: Partial<ScanHistoryItem>): ScanHistoryItem {
  return {
    id: 'test_' + Math.random().toString(36).slice(2),
    imageDataUrl: 'data:image/jpeg;base64,test',
    wasteType: 'Chai nhựa',
    category: 'recyclable',
    confidence: 90,
    binColor: 'Xanh dương',
    binInstruction: 'Thùng tái chế',
    timestamp: Date.now(),
    estimatedWeightKg: 0.3,
    co2SavedKg: 0.225,
    ...overrides,
  };
}

describe('calculateGreenImpact', () => {
  it('returns zero stats for empty history', () => {
    const stats = calculateGreenImpact([]);
    expect(stats.totalScans).toBe(0);
    expect(stats.totalWeightKg).toBe(0);
    expect(stats.totalCO2Saved).toBe(0);
    expect(stats.treesEquivalent).toBe(0);
    expect(stats.kmDrivingSaved).toBe(0);
    expect(stats.recentItems).toHaveLength(0);
    expect(Object.keys(stats.byCategory)).toHaveLength(0);
  });

  it('calculates totals correctly for single item', () => {
    const items = [createMockItem({ estimatedWeightKg: 0.3, co2SavedKg: 0.225 })];
    const stats = calculateGreenImpact(items);

    expect(stats.totalScans).toBe(1);
    expect(stats.totalWeightKg).toBe(0.3);
    expect(stats.totalCO2Saved).toBe(0.225);
  });

  it('calculates totals for multiple items', () => {
    const items = [
      createMockItem({ category: 'recyclable', estimatedWeightKg: 0.3, co2SavedKg: 0.225 }),
      createMockItem({ category: 'organic', estimatedWeightKg: 0.4, co2SavedKg: 0.06 }),
      createMockItem({ category: 'electronic', estimatedWeightKg: 2.0, co2SavedKg: 12.0 }),
    ];
    const stats = calculateGreenImpact(items);

    expect(stats.totalScans).toBe(3);
    expect(stats.totalWeightKg).toBeCloseTo(2.7);
    expect(stats.totalCO2Saved).toBeCloseTo(12.285);
  });

  it('calculates trees equivalent (1 tree = 12kg CO2/year)', () => {
    const items = [createMockItem({ co2SavedKg: 24.0 })];
    const stats = calculateGreenImpact(items);
    expect(stats.treesEquivalent).toBeCloseTo(2.0);
  });

  it('calculates km driving equivalent (1km = 0.24kg CO2)', () => {
    const items = [createMockItem({ co2SavedKg: 2.4 })];
    const stats = calculateGreenImpact(items);
    expect(stats.kmDrivingSaved).toBeCloseTo(10.0);
  });

  it('groups by category correctly', () => {
    const items = [
      createMockItem({ category: 'recyclable', estimatedWeightKg: 0.3, co2SavedKg: 0.225 }),
      createMockItem({ category: 'recyclable', estimatedWeightKg: 0.5, co2SavedKg: 0.375 }),
      createMockItem({ category: 'organic', estimatedWeightKg: 0.4, co2SavedKg: 0.06 }),
    ];
    const stats = calculateGreenImpact(items);

    expect(stats.byCategory['recyclable'].count).toBe(2);
    expect(stats.byCategory['recyclable'].weightKg).toBeCloseTo(0.8);
    expect(stats.byCategory['recyclable'].co2Saved).toBeCloseTo(0.6);
    expect(stats.byCategory['organic'].count).toBe(1);
  });

  it('returns max 5 recent items', () => {
    const items = Array.from({ length: 10 }, (_, i) =>
      createMockItem({ id: `item_${i}` })
    );
    const stats = calculateGreenImpact(items);
    expect(stats.recentItems).toHaveLength(5);
  });
});

describe('getStatsByCategory', () => {
  it('returns stats for existing category', () => {
    const items = [
      createMockItem({ category: 'hazardous', estimatedWeightKg: 0.2, co2SavedKg: 0.06 }),
    ];
    const stats = calculateGreenImpact(items);
    const result = getStatsByCategory(stats, 'hazardous');

    expect(result.count).toBe(1);
    expect(result.weightKg).toBeCloseTo(0.2);
  });

  it('returns zero for non-existing category', () => {
    const stats = calculateGreenImpact([]);
    const result = getStatsByCategory(stats, 'medical');

    expect(result.count).toBe(0);
    expect(result.weightKg).toBe(0);
    expect(result.co2Saved).toBe(0);
  });
});
