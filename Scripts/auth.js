// Scripts/auth.js
// -------------------------------------------------------------------
// Auth helper – stores JWT in a cookie (compatible with server middleware)
// -------------------------------------------------------------------
import { API_BASE } from './config.js';

/**
 * Set the JWT cookie (HttpOnly cannot be set from JS, so we store a copy
 * for client‑side use). The server also sets the cookie on login.
 */
export function setToken(token) {
  // Store a copy for client‑side fetches (expires in 7 days)
  const expires = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toUTCString();
  document.cookie = `${AUTH_COOKIE}=${encodeURIComponent(token)}; expires=${expires}; path=/`;
}

/** Retrieve the JWT from the cookie (fallback to localStorage). */
export function getToken() {
  const match = document.cookie.match(new RegExp(`${AUTH_COOKIE}=([^;]+)`));
  return match ? decodeURIComponent(match[1]) : null;
}

/** Remove the JWT cookie – used on logout. */
export function clearToken() {
  document.cookie = `${AUTH_COOKIE}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`;
}

/**
 * Wrapper around fetch that automatically adds the Authorization header
 * when a token exists.
 */
export async function fetchJson(url, opts = {}) {
  const token = getToken();
  const headers = new Headers(opts.headers || {});
  if (token) headers.set('Authorization', `Bearer ${token}`);

  const response = await fetch(url, {
    ...opts,
    headers,
  });

  const data = await response.json();
  if (!response.ok) {
    const err = new Error(data.error || 'API error');
    err.status = response.status;
    err.body = data;
    throw err;
  }
  return data;
}

/** Login – returns the server‑generated JWT and stores it. */
export async function login(email, password) {
  const result = await fetchJson(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  setToken(result.token);
  return result.user;
}

/** Logout – clears the token locally and tells the server to clear its cookie. */
export async function logout() {
  await fetchJson(`${API_BASE}/auth/logout`, { method: 'POST' });
  clearToken();
}