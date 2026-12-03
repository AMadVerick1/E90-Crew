// authSupabase.js – JWT authentication middleware for Supabase
// ---------------------------------------------------------------
// This module provides middleware that verifies a Supabase JWT (either from the
// `Authorization: Bearer <token>` header or from the `e90_session` cookie) and
// attaches the decoded user object to `req.user`.
// It also exports a helper to clear the authentication cookie on logout.

require('dotenv').config(); // ensure .env is loaded
const { supabase } = require('./supabase');

/**
 * Extract a token from the request.
 *   - Prefer the Authorization header.
 *   - Fallback to the `e90_session` cookie (kept for backwards compatibility).
 */
function extractToken(req) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  // Simple cookie parser – looks for e90_session=...
  const cookieHeader = req.headers.cookie;
  if (cookieHeader) {
    const match = cookieHeader.match(/(?:^|;\s*)e90_session=([^;]+)/);
    if (match) return decodeURIComponent(match[1]);
  }
  return null;
}

/** Resolve the application role from a Supabase user object. */
function getUserRole(user) {
  if (!user) return null;
  return (
    (user.user_metadata && user.user_metadata.role) ||
    (user.app_metadata && user.app_metadata.role) ||
    user.role ||
    null
  );
}

/** Middleware – require a valid JWT. */
async function requireAuth(req, res, next) {
  const token = extractToken(req);
  if (!token) {
    return res.status(401).json({ error: 'Missing authentication token' });
  }
  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data?.user) {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
  req.user = data.user; // full Supabase user payload
  req.authToken = token;
  next();
}

/** Middleware – optional authentication (used for public routes that may expose extra data). */
async function optionalAuth(req, res, next) {
  const token = extractToken(req);
  if (!token) return next();
  const { data, error } = await supabase.auth.getUser(token);
  if (!error && data?.user) {
    req.user = data.user;
    req.authToken = token;
  }
  next();
}

/** Helper to clear the auth cookie (used in logout). */
function clearAuthCookie(res) {
  res.clearCookie('e90_session');
}

/** Middleware – require an authenticated admin user (role === 'admin'). */
async function requireAdmin(req, res, next) {
  const checkRole = () => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    if (getUserRole(req.user) !== 'admin') {
      return res.status(403).json({ error: 'Admin privileges required' });
    }
    next();
  };

  if (!req.user) {
    return requireAuth(req, res, checkRole);
  }
  return checkRole();
}

module.exports = {
  extractToken,
  getUserRole,
  requireAuth,
  optionalAuth,
  clearAuthCookie,
  requireAdmin,
};
