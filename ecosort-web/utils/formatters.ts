/**
 * Utility formatters for displaying impact metrics
 * All number formatting uses these functions to avoid floating point issues
 */

/**
 * Format weight in kg with 2 decimal places
 * @param kg weight in kilograms
 * @returns formatted string like "2.50 kg"
 */
export function formatWeight(kg: number): string {
  if (kg < 0.01) return '< 0.01 kg';
  return `${kg.toFixed(2)} kg`;
}

/**
 * Format CO2 value (number only, no unit)
 * @param kg CO2 in kilograms
 * @returns formatted string like "1.50"
 */
export function formatCO2Value(kg: number): string {
  if (kg === 0) return '0.00';
  if (kg < 0.01) return '< 0.01';
  return kg.toFixed(2);
}

/**
 * Format CO2 saved in kg with 2 decimal places
 * @param kg CO2 in kilograms
 * @returns formatted string like "1.50 kg CO₂"
 */
export function formatCO2(kg: number): string {
  return `${formatCO2Value(kg)} kg CO₂`;
}

/**
 * Format trees equivalent value (number only, no unit)
 * @param co2Kg CO2 in kilograms
 * @returns formatted string like "3.2"
 */
export function formatTreesValue(co2Kg: number): string {
  const trees = co2Kg / 12;
  if (trees < 0.1) return '< 0.1';
  return trees.toFixed(1);
}

/**
 * Format trees equivalent (1 tree absorbs ~12kg CO2/year)
 * Shows minimum 0.1 tree for display purposes
 * @param co2Kg CO2 in kilograms
 * @returns formatted string like "3.2 cây"
 */
export function formatTrees(co2Kg: number): string {
  return `${formatTreesValue(co2Kg)} cây`;
}

/**
 * Format km value (number only, no unit)
 * @param co2Kg CO2 in kilograms
 * @returns formatted string like "10.5"
 */
export function formatKmValue(co2Kg: number): string {
  const km = co2Kg / 0.24;
  if (km < 0.1) return '< 0.1';
  return km.toFixed(1);
}

/**
 * Format km driving equivalent (average car emits 0.24kg CO2/km)
 * @param co2Kg CO2 in kilograms
 * @returns formatted string like "10.5 km"
 */
export function formatKm(co2Kg: number): string {
  return `${formatKmValue(co2Kg)} km`;
}
