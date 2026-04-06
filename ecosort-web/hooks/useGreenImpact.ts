import { useMemo } from 'react';
import { ScanHistoryItem } from '../services/scanHistoryService';
import { useScanStore } from '../store/scanStore';
import { WasteCategory } from '../constants/wasteCategories';

export interface GreenImpactStats {
  totalScans: number;
  totalWeightKg: number;
  totalCO2Saved: number;
  treesEquivalent: number;
  kmDrivingSaved: number;
  byCategory: Record<string, { count: number; weightKg: number; co2Saved: number }>;
  recentItems: ScanHistoryItem[];
}

/**
 * Calculate green impact statistics from scan history
 */
export function calculateGreenImpact(history: ScanHistoryItem[]): GreenImpactStats {
  const totalScans = history.length;
  const totalWeightKg = history.reduce((sum, item) => sum + item.estimatedWeightKg, 0);
  const totalCO2Saved = history.reduce((sum, item) => sum + item.co2SavedKg, 0);

  // 1 tree absorbs ~12kg CO2/year
  const treesEquivalent = totalCO2Saved / 12;

  // Average car emits 0.24kg CO2/km
  const kmDrivingSaved = totalCO2Saved / 0.24;

  // Group by category
  const byCategory: Record<string, { count: number; weightKg: number; co2Saved: number }> = {};
  for (const item of history) {
    if (!byCategory[item.category]) {
      byCategory[item.category] = { count: 0, weightKg: 0, co2Saved: 0 };
    }
    byCategory[item.category].count++;
    byCategory[item.category].weightKg += item.estimatedWeightKg;
    byCategory[item.category].co2Saved += item.co2SavedKg;
  }

  const recentItems = history.slice(0, 5);

  return {
    totalScans,
    totalWeightKg,
    totalCO2Saved,
    treesEquivalent,
    kmDrivingSaved,
    byCategory,
    recentItems,
  };
}

/**
 * Hook to compute green impact stats from Zustand store
 * Reads scanHistory reactively from the store so it updates when new scans are added
 */
export function useGreenImpact(): GreenImpactStats {
  const scanHistory = useScanStore((s) => s.scanHistory);
  return useMemo(() => calculateGreenImpact(scanHistory), [scanHistory]);
}

/**
 * Get stats by specific category
 */
export function getStatsByCategory(
  stats: GreenImpactStats,
  category: WasteCategory
): { count: number; weightKg: number; co2Saved: number } {
  return (
    stats.byCategory[category] || {
      count: 0,
      weightKg: 0,
      co2Saved: 0,
    }
  );
}
