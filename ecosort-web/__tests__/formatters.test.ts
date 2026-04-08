import { describe, it, expect } from 'vitest';
import {
  formatWeight,
  formatCO2Value,
  formatCO2,
  formatTreesValue,
  formatTrees,
  formatKmValue,
  formatKm,
} from '../utils/formatters';

describe('formatWeight', () => {
  it('formats normal weight', () => {
    expect(formatWeight(2.5)).toBe('2.50 kg');
  });

  it('formats zero weight', () => {
    expect(formatWeight(0)).toBe('< 0.01 kg');
  });

  it('formats very small weight', () => {
    expect(formatWeight(0.005)).toBe('< 0.01 kg');
  });

  it('formats weight with many decimals', () => {
    expect(formatWeight(1.999)).toBe('2.00 kg');
  });

  it('formats large weight', () => {
    expect(formatWeight(150.75)).toBe('150.75 kg');
  });
});

describe('formatCO2Value', () => {
  it('formats normal value', () => {
    expect(formatCO2Value(1.5)).toBe('1.50');
  });

  it('returns "< 0.01" for tiny values', () => {
    expect(formatCO2Value(0.001)).toBe('< 0.01');
  });

  it('formats zero', () => {
    expect(formatCO2Value(0)).toBe('< 0.01');
  });
});

describe('formatCO2', () => {
  it('formats with unit', () => {
    expect(formatCO2(3.14)).toBe('3.14 kg CO₂');
  });

  it('formats tiny values', () => {
    expect(formatCO2(0.001)).toBe('< 0.01 kg CO₂');
  });
});

describe('formatTreesValue', () => {
  it('calculates trees from CO2 (1 tree = 12kg)', () => {
    expect(formatTreesValue(12)).toBe('1.0');
  });

  it('calculates partial trees', () => {
    expect(formatTreesValue(6)).toBe('0.5');
  });

  it('returns "< 0.1" for very small amounts', () => {
    expect(formatTreesValue(0.5)).toBe('< 0.1');
  });

  it('handles zero', () => {
    expect(formatTreesValue(0)).toBe('< 0.1');
  });
});

describe('formatTrees', () => {
  it('formats with unit', () => {
    expect(formatTrees(24)).toBe('2.0 cây');
  });
});

describe('formatKmValue', () => {
  it('calculates km from CO2 (1km = 0.24kg)', () => {
    expect(formatKmValue(0.24)).toBe('1.0');
  });

  it('calculates large distances', () => {
    expect(formatKmValue(2.4)).toBe('10.0');
  });

  it('returns "< 0.1" for tiny amounts', () => {
    expect(formatKmValue(0.01)).toBe('< 0.1');
  });
});

describe('formatKm', () => {
  it('formats with unit', () => {
    expect(formatKm(0.48)).toBe('2.0 km');
  });
});

// Edge cases

describe('formatWeight edge cases', () => {
  it('formats exactly 0.01 kg', () => {
    expect(formatWeight(0.01)).toBe('0.01 kg');
  });

  it('treats negative values as near-zero (< 0.01 kg)', () => {
    // Negative values fail the `kg < 0.01` check
    expect(formatWeight(-5)).toBe('< 0.01 kg');
  });

  it('formats very large weight', () => {
    expect(formatWeight(9999.99)).toBe('9999.99 kg');
  });
});

describe('formatCO2Value edge cases', () => {
  it('formats exactly 0.01', () => {
    expect(formatCO2Value(0.01)).toBe('0.01');
  });

  it('treats negative values as near-zero (< 0.01)', () => {
    expect(formatCO2Value(-1)).toBe('< 0.01');
  });

  it('handles very large values', () => {
    expect(formatCO2Value(1000)).toBe('1000.00');
  });
});

describe('formatTreesValue edge cases', () => {
  it('returns "< 0.1" for values just under 0.1 trees (1.19 kg CO2)', () => {
    // 1.19 / 12 = 0.09916... < 0.1
    expect(formatTreesValue(1.19)).toBe('< 0.1');
  });

  it('returns "< 0.1" for exactly 0.1 trees due to floating point (1.2 kg CO2)', () => {
    // 1.2 / 12 = 0.0999999... (floating point precision) < 0.1
    expect(formatTreesValue(1.2)).toBe('< 0.1');
  });

  it('returns "0.1" for 1.21 kg CO2 (0.10083... trees)', () => {
    // 1.21 / 12 = 0.10083... >= 0.1
    expect(formatTreesValue(1.21)).toBe('0.1');
  });

  it('handles very large CO2 values', () => {
    expect(formatTreesValue(1200)).toBe('100.0');
  });

  it('treats negative CO2 as near-zero (< 0.1 trees)', () => {
    expect(formatTreesValue(-12)).toBe('< 0.1');
  });
});

describe('formatKmValue edge cases', () => {
  it('returns "< 0.1" for values just under 0.1 km', () => {
    // 0.023 / 0.24 = 0.0958... < 0.1
    expect(formatKmValue(0.023)).toBe('< 0.1');
  });

  it('handles very large CO2 values', () => {
    expect(formatKmValue(240)).toBe('1000.0');
  });

  it('treats negative CO2 as near-zero (< 0.1 km)', () => {
    expect(formatKmValue(-0.24)).toBe('< 0.1');
  });
});

describe('formatCO2 edge cases', () => {
  it('formats with CO2 unit', () => {
    expect(formatCO2(1.5)).toBe('1.50 kg CO₂');
  });
});

describe('formatTrees edge cases', () => {
  it('formats with cây unit', () => {
    expect(formatTrees(24)).toBe('2.0 cây');
  });
});
