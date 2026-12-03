// -------------------------------------------------------------------
// auth.js – DEPRECATED (proxies to authSupabase.js)
// -------------------------------------------------------------------
// Authentication is now handled via Supabase JWTs in `server/authSupabase.js`.
// This file re-exports those helpers for backwards compatibility with any
// legacy imports.

const {
  extractToken,
  requireAuth,
  optionalAuth,
  clearAuthCookie,
  requireAdmin,
} = require('./authSupabase');

function getCookie(req, name) {
  const cookieHeader = req.headers.cookie;
  if (!cookieHeader) return null;
  const matches = cookieHeader.match(new RegExp('(?:^|; )' + name + '=([^;]*)'));
  return matches ? decodeURIComponent(matches[1]) : null;
}

module.exports = {
  getCookie,
  extractToken,
  requireAuth,
  optionalAuth,
  clearAuthCookie,
  requireAdmin,
};
