import { useState, useCallback } from "react";
import { postPredict } from "../api/predictions";

/**
 * Manages prediction state: loading, result, and error.
 * Wraps the API call and keeps all side-effects out of components.
 */
export function usePrediction() {
  const [result, setResult]   = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);

  /**
   * @param {{ crop: string, temperature: number, rainfall: number }} payload
   */
  const predict = useCallback(async (payload) => {
    setLoading(true);
    setError(null);

    try {
      const data = await postPredict(payload);
      setResult(data);
      return data;
    } catch (err) {
      setError(err.message ?? "Prediction failed. Check your connection.");
      setResult(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  const reset = useCallback(() => {
    setResult(null);
    setError(null);
  }, []);

  return { result, loading, error, predict, reset };
}
