/**
 * API base client — wraps fetch with consistent error handling.
 * All requests go through here so we have one place to add auth headers, etc.
 */

const BASE_URL = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000";

/**
 * @param {string} path
 * @param {RequestInit} [options]
 * @returns {Promise<any>}
 */
async function request(path, options = {}) {
  const url = `${BASE_URL}${path}`;

  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
    ...options,
  });

  if (!response.ok) {
    let message = `HTTP ${response.status}`;
    try {
      const errorBody = await response.json();
      message = errorBody?.detail ?? message;
    } catch {
      // ignore parse failure
    }
    throw new Error(message);
  }

  return response.json();
}

export const apiClient = {
  get:  (path)         => request(path, { method: "GET" }),
  post: (path, body)   => request(path, { method: "POST", body: JSON.stringify(body) }),
};
