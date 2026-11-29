import { jsonResp, errResp } from '../helpers/response.js';
import { getDb } from '../helpers/db.js';

export async function handleHealth(request, env, { mongo }) {
  try {
    const db = getDb(mongo, env);
    await db.command({ ping: 1 });
    return jsonResp({ success: true, status: 'ok', db: 'connected', env: env.ENVIRONMENT ?? 'unknown' });
  } catch {
    return errResp('Database connection failed', 500, 'SERVER_ERROR');
  }
}
