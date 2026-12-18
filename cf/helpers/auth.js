import { jwtVerify } from 'jose';
import { errResp } from './response.js';

// TODO(auth): Add login, signup, OTP, OAuth, and token-revocation routes once auth is built.
// This module handles only verification. The login/signup handlers will live in cf/routes/auth.js.

export async function requireAuth(request, env) {
  if (!env.JWT_SECRET) return { payload: null, err: errResp('Authentication unavailable', 503) };
  const auth = request.headers.get('Authorization') ?? '';
  if (!auth.startsWith('Bearer ')) {
    return { payload: null, err: errResp('Authentication required', 401, 'UNAUTHENTICATED') };
  }

  const token = auth.slice(7);
  try {
    const secret = new TextEncoder().encode(env.JWT_SECRET);
    const { payload } = await jwtVerify(token, secret, { algorithms: ['HS256'] });
    return { payload, err: null };
  } catch (e) {
    if (e.code === 'ERR_JWT_EXPIRED') {
      return { payload: null, err: errResp('Token expired', 401, 'TOKEN_EXPIRED') };
    }
    return { payload: null, err: errResp('Invalid token', 401, 'UNAUTHENTICATED') };
  }
}

/**
 * Check that payload.role meets the minimum required role.
 * Role hierarchy: viewer < editor < admin
 * Returns an errResp(403) or null.
 */
export function requireRole(payload, minRole) {
  const hierarchy = ['viewer', 'editor', 'admin'];
  const userIdx = hierarchy.indexOf(payload?.role);
  const minIdx = hierarchy.indexOf(minRole);
  if (userIdx < minIdx) {
    return errResp('Forbidden', 403, 'FORBIDDEN');
  }
  return null;
}
