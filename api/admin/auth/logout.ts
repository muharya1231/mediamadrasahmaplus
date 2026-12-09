import type { VercelApiHandler } from '@vercel/node';
import { assertSameOrigin } from '../../_lib/auth/origin-check';
import { requireAdmin, clearSessionCookie } from '../../_lib/auth/session';
import { readEnv } from '../../_lib/env';
import { apiHandler, sendData } from '../../_lib/http';

const handler: VercelApiHandler = apiHandler('POST', async (req, res) => {
  const env = readEnv();
  assertSameOrigin(req, env.appOrigin);
  await requireAdmin(req);
  clearSessionCookie(res, env.isProduction);
  sendData(res, 200, { success: true });
});

export default handler;
