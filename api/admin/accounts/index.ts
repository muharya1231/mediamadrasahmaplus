import type { VercelApiHandler } from '@vercel/node';
import { createAdminAccountCrypto } from '../../_lib/auth/admin-account-crypto';
import { assertSameOrigin } from '../../_lib/auth/origin-check';
import { requireSuperAdmin } from '../../_lib/auth/session';
import { readEnv } from '../../_lib/env';
import {
  apiHandler,
  logEvent,
  readJsonBody,
  requestIdFromResponse,
  sendData,
} from '../../_lib/http';
import { getAdminClient } from '../../_lib/supabase-admin';
import {
  createAdminAccount,
  listAdminAccounts,
} from '../../_lib/services/admin-account-service';
import {
  createAdminAccountBodySchema,
  parseAdminAccountsQuery,
  parseBody,
} from '../../_lib/validation';

const handler: VercelApiHandler = apiHandler(['GET', 'POST'], async (req, res) => {
  const env = readEnv();
  const superAdmin = await requireSuperAdmin(req, env);
  const client = getAdminClient();
  const crypto = createAdminAccountCrypto(env.adminAccountsSecret);

  if (req.method === 'GET') {
    const query = parseAdminAccountsQuery(req.query);
    sendData(
      res,
      200,
      await listAdminAccounts(client, crypto, query.page, query.pageSize),
    );
    return;
  }

  assertSameOrigin(req, env.appOrigin);
  const input = parseBody(
    createAdminAccountBodySchema,
    await readJsonBody(req),
  );
  const account = await createAdminAccount(
    client,
    crypto,
    input,
    env.adminUsernameHash,
    superAdmin.sub,
  );
  logEvent('admin_account_created', requestIdFromResponse(res));
  sendData(res, 201, { account });
});

export default handler;
