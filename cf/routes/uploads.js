import { requireAuth, requireRole } from '../helpers/auth.js';
import { generateSignedUrl } from '../helpers/storage.js';
import { jsonResp, errResp } from '../helpers/response.js';

const ALLOWED_EXT = new Set(['jpg', 'jpeg', 'png', 'webp', 'gif', 'svg', 'mp4', 'mov', 'pdf']);
const MAX_BYTES = 50 * 1024 * 1024; // 50 MB

// POST /web/admin/uploads/sign
export async function handleSignUpload(request, env, _ctx) {
  const { payload, err } = await requireAuth(request, env);
  if (err) return err;
  const roleErr = requireRole(payload, 'admin');
  if (roleErr) return roleErr;

  const body = await request.json().catch(() => ({}));
  const { filename, size } = body;

  if (!filename || typeof filename !== 'string') {
    return errResp('filename is required', 400, 'VALIDATION_ERROR');
  }
  if (!size || typeof size !== 'number' || size <= 0) {
    return errResp('size must be a positive number', 400, 'VALIDATION_ERROR');
  }
  if (size > MAX_BYTES) {
    return errResp(`File exceeds the ${MAX_BYTES / 1024 / 1024} MB limit`, 400, 'VALIDATION_ERROR');
  }

  const ext = filename.split('.').pop()?.toLowerCase() ?? '';
  if (!ALLOWED_EXT.has(ext)) {
    return errResp(
      `Extension not allowed. Allowed: ${[...ALLOWED_EXT].join(', ')}`,
      400,
      'VALIDATION_ERROR'
    );
  }

  const key = `uploads/${Date.now()}-${crypto.randomUUID()}.${ext}`;
  const url = await generateSignedUrl(key, env);

  return jsonResp({ success: true, data: { url, key } });
}
