/**
 * Resolves the backend API base URL.
 * - Uses VITE_API_URL when explicitly set.
 * - Uses http://localhost:5000 during local development.
 * - Uses same-origin ('') on Vercel / production so /api/* hits the Vercel serverless backend.
 */
export const API_BASE_URL: string =
  import.meta.env.VITE_API_URL ||
  (typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')
    ? 'http://localhost:5000'
    : '');
