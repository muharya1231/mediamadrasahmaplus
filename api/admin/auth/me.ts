import type { VercelApiHandler } from '@vercel/node';
import { requireAdmin } from '../../_lib/auth/session';
import { readEnv } from '../../_lib/env';
import { apiHandler, sendData } from '../../_lib/http';

const handler: VercelApiHandler = apiHandler('GET', async (req, res) => {
  const session = requireAdmin(req);
  const env = readEnv();
  sendData(res, 200, {
    admin: { id: session.sub, username: env.adminUsername },
    expiresAt: new Date(session.exp * 1000).toISOString(),
  });
});

export default handler;
