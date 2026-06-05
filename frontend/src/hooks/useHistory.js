import { useState, useEffect, useCallback } from "react";
import { fetchHistory } from "../api/predictions";

/**
 * Fetches and caches the prediction history from the backend.
 * Re-fetches whenever `refreshKey` changes (pass a new value to trigger refresh).
 */
export function useHistory(refreshKey = 0) {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchHistory(20);
      setHistory(data);
    } catch (err) {
      setError(err.message ?? "Failed to load history.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load, refreshKey]);

  return { history, loading, error, reload: load };
}
