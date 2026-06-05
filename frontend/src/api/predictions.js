/**
 * Prediction API — domain functions for the /predict, /crops, /history endpoints.
 */

import { apiClient } from "./client";

/**
 * Fetch the supported crop list from the backend.
 * @returns {Promise<Array<{id: string, label: string, icon: string, color: string}>>}
 */
export function fetchCrops() {
  return apiClient.get("/crops");
}

/**
 * Submit a prediction request.
 * @param {{ crop: string, temperature: number, rainfall: number }} payload
 * @returns {Promise<{
 *   crop: string,
 *   predicted_yield: number,
 *   confidence: "High"|"Medium"|"Low",
 *   distance: number,
 *   validation: "VALID"|"WARNING",
 *   warnings: string[]
 * }>}
 */
export function postPredict(payload) {
  return apiClient.post("/predict", payload);
}

/**
 * Fetch recent prediction history.
 * @param {number} [limit=20]
 * @returns {Promise<Array>}
 */
export function fetchHistory(limit = 20) {
  return apiClient.get(`/history?limit=${limit}`);
}
