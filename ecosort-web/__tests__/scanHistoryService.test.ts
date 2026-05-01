import { describe, it, expect, beforeEach } from 'vitest';
import { CO2_FACTORS, ESTIMATED_WEIGHTS, getScanHistory, getRecentScans, deleteScanItems, clearScanHistory } from '../services/scanHistoryService';
import type { WasteCategory } from '../constants/wasteCategories';

const STORAGE_KEY = 'ecosort_scan_history';

// Mock localStorage for tests
const localStorageMock = (() => {
  let store: Record<string, string> = {};
  return {
    getItem: (key: string) => store[key] ?? null,
    setItem: (key: string, value: string) => { store[key] = value; },
    removeItem: (key: string) => { delete store[key]; },
    clear: () => { store = {}; },
  };
})();

Object.defineProperty(globalThis, 'localStorage', { value: localStorageMock });

function createMockItem(overrides: Partial<import('../services/scanHistoryService').ScanHistoryItem> = {}): import('../services/scanHistoryService').ScanHistoryItem {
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

describe('getScanHistory', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns empty array when localStorage is empty', () => {
    const history = getScanHistory();
    expect(history).toEqual([]);
  });

  it('returns empty array when localStorage has invalid JSON', () => {
    localStorage.setItem(STORAGE_KEY, 'not valid json');
    const history = getScanHistory();
    expect(history).toEqual([]);
  });

  it('returns empty array when stored data is not an array', () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ not: 'an array' }));
    const history = getScanHistory();
    expect(history).toEqual([]);
  });

  it('filters out invalid items and returns valid ones', () => {
    const valid = createMockItem({ id: 'valid_1' });
    const invalid = { foo: 'bar' }; // missing required fields
    localStorage.setItem(STORAGE_KEY, JSON.stringify([invalid, valid]));
    const history = getScanHistory();
    expect(history).toHaveLength(1);
    expect(history[0].id).toBe('valid_1');
  });

  it('returns items in insertion order (no sort — relies on caller unshift)', () => {
    // Note: addScanItem uses history.unshift(), putting newest at index 0.
    // When manually setting storage, order is preserved as-is.
    const first = createMockItem({ id: 'first', timestamp: 1000 });
    const second = createMockItem({ id: 'second', timestamp: 2000 });
    const third = createMockItem({ id: 'third', timestamp: 3000 });
    localStorage.setItem(STORAGE_KEY, JSON.stringify([first, second, third]));
    const history = getScanHistory();
    expect(history[0].id).toBe('first');
    expect(history[1].id).toBe('second');
    expect(history[2].id).toBe('third');
  });
});

describe('getRecentScans', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('returns empty array when no history', () => {
    const recent = getRecentScans(3);
    expect(recent).toEqual([]);
  });

  it('returns up to N items', () => {
    // Items are stored newest-first via unshift in addScanItem
    const items = Array.from({ length: 5 }, (_, i) =>
      createMockItem({ id: `item_${i}`, timestamp: 1000 + i })
    );
    // Set newest at beginning (mimics unshift behavior)
    items.reverse();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    const recent = getRecentScans(3);
    expect(recent).toHaveLength(3);
  });

  it('returns first N items from storage order', () => {
    const items = Array.from({ length: 5 }, (_, i) =>
      createMockItem({ id: `item_${i}`, timestamp: 1000 + i })
    );
    items.reverse(); // newest first
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    const recent = getRecentScans(3);
    // Newest (item_4) is at index 0 due to reverse
    expect(recent[0].id).toBe('item_4');
  });

  it('defaults to 5 items when no count specified', () => {
    const items = Array.from({ length: 10 }, (_, i) =>
      createMockItem({ id: `item_${i}`, timestamp: 1000 + i })
    );
    items.reverse();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    const recent = getRecentScans();
    expect(recent).toHaveLength(5);
  });
});

describe('deleteScanItems', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('deletes specified items by ID', () => {
    const item1 = createMockItem({ id: 'delete_me' });
    const item2 = createMockItem({ id: 'keep_me' });
    localStorage.setItem(STORAGE_KEY, JSON.stringify([item1, item2]));
    deleteScanItems(['delete_me']);
    const history = getScanHistory();
    expect(history).toHaveLength(1);
    expect(history[0].id).toBe('keep_me');
  });

  it('deletes multiple items at once', () => {
    const items = [
      createMockItem({ id: 'a' }),
      createMockItem({ id: 'b' }),
      createMockItem({ id: 'c' }),
    ];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    deleteScanItems(['a', 'c']);
    const history = getScanHistory();
    expect(history).toHaveLength(1);
    expect(history[0].id).toBe('b');
  });

  it('does nothing when IDs not found', () => {
    const item = createMockItem({ id: 'item_1' });
    localStorage.setItem(STORAGE_KEY, JSON.stringify([item]));
    deleteScanItems(['nonexistent']);
    const history = getScanHistory();
    expect(history).toHaveLength(1);
  });

  it('handles empty ID array', () => {
    const item = createMockItem({ id: 'item_1' });
    localStorage.setItem(STORAGE_KEY, JSON.stringify([item]));
    deleteScanItems([]);
    const history = getScanHistory();
    expect(history).toHaveLength(1);
  });
});

describe('clearScanHistory', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('removes all items from localStorage', () => {
    const items = [createMockItem(), createMockItem()];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    clearScanHistory();
    const history = getScanHistory();
    expect(history).toEqual([]);
  });

  it('does not throw when localStorage is already empty', () => {
    expect(() => clearScanHistory()).not.toThrow();
  });
});

describe('CO2_FACTORS', () => {
  const allCategories: WasteCategory[] = ['recyclable', 'organic', 'general', 'hazardous', 'electronic', 'medical'];

  it('has factors for all 6 waste categories', () => {
    allCategories.forEach((cat) => {
      expect(CO2_FACTORS[cat]).toBeDefined();
      expect(typeof CO2_FACTORS[cat]).toBe('number');
    });
  });

  it('all factors are positive numbers', () => {
    allCategories.forEach((cat) => {
      expect(CO2_FACTORS[cat]).toBeGreaterThan(0);
    });
  });

  it('electronic has highest CO2 factor (e-waste)', () => {
    const maxCat = allCategories.reduce((a, b) => (CO2_FACTORS[a] > CO2_FACTORS[b] ? a : b));
    expect(maxCat).toBe('electronic');
  });

  it('general has lowest CO2 factor', () => {
    const minCat = allCategories.reduce((a, b) => (CO2_FACTORS[a] < CO2_FACTORS[b] ? a : b));
    expect(minCat).toBe('general');
  });
});

describe('ESTIMATED_WEIGHTS', () => {
  const allCategories: WasteCategory[] = ['recyclable', 'organic', 'general', 'hazardous', 'electronic', 'medical'];

  it('has weights for all 6 waste categories', () => {
    allCategories.forEach((cat) => {
      expect(ESTIMATED_WEIGHTS[cat]).toBeDefined();
      expect(typeof ESTIMATED_WEIGHTS[cat]).toBe('number');
    });
  });

  it('all weights are positive', () => {
    allCategories.forEach((cat) => {
      expect(ESTIMATED_WEIGHTS[cat]).toBeGreaterThan(0);
    });
  });

  it('electronic has heaviest estimated weight', () => {
    const maxCat = allCategories.reduce((a, b) =>
      ESTIMATED_WEIGHTS[a] > ESTIMATED_WEIGHTS[b] ? a : b
    );
    expect(maxCat).toBe('electronic');
  });

  it('CO2 saved calculation is weight * factor', () => {
    allCategories.forEach((cat) => {
      const co2 = ESTIMATED_WEIGHTS[cat] * CO2_FACTORS[cat];
      expect(co2).toBeGreaterThan(0);
      expect(Number.isFinite(co2)).toBe(true);
    });
  });
});
