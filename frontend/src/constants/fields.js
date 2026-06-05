/**
 * Input field definitions for the prediction form.
 * Only temperature and rainfall are used by the real API.
 */

export const PREDICTION_FIELDS = [
  {
    id: "temperature",
    label: "Mean Temperature",
    unit: "°C",
    min: 10,
    max: 45,
    step: 0.5,
    default: 27,
    recommended: { min: 20, max: 35 },
    description: "Average ambient temperature during growing season",
  },
  {
    id: "rainfall",
    label: "Annual Rainfall",
    unit: "mm",
    min: 100,
    max: 5000,
    step: 10,
    default: 1200,
    recommended: { min: 300, max: 4000 },
    description: "Total annual precipitation in millimetres",
  },
];

/**
 * Convert hg/ha (hectograms per hectare) to t/ha (tonnes per hectare).
 * The model returns hg/ha.
 */
export function hgHaToTha(value) {
  return value / 10000;
}

/**
 * Format a yield value (hg/ha) as a readable string in t/ha.
 */
export function formatYield(value) {
  return hgHaToTha(value).toFixed(2);
}
