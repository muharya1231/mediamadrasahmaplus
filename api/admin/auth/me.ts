import type { VercelApiHandler } from '@vercel/node';
import { createAdminAccountCrypto } from '../../_lib/auth/admin-account-crypto';
import { requireAdmin } from '../../_lib/auth/session';
import { readEnv } from '../../_lib/env';
import { apiHandler, sendData } from '../../_lib/http';
import { getAdminClient } from '../../_lib/supabase-admin';
import { getAdminAccountUsername } from '../../_lib/services/admin-account-service';

const handler: VercelApiHandler = apiHandler('GET', async (req, res) => {
  const env = readEnv();
  const session = await requireAdmin(req, env);
  const username =
    session.role === 'super_admin'
      ? 'Super Admin'
      : await getAdminAccountUsername(
          getAdminClient(),
          session.sub,
          createAdminAccountCrypto(env.adminAccountsSecret),
        );
  sendData(res, 200, {
    admin: {
      id: session.sub,
      username,
      role: session.role,
    },
    expiresAt: new Date(session.exp * 1000).toISOString(),
  });
});

export default handler;
