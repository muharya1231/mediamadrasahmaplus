import type { VercelApiHandler } from '@vercel/node';
import { z } from 'zod';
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
import { updateAdminAccount } from '../../_lib/services/admin-account-service';
import {
  parseBody,
  parseQueryValue,
  updateAdminAccountBodySchema,
} from '../../_lib/validation';

const handler: VercelApiHandler = apiHandler('PATCH', async (req, res) => {
  const env = readEnv();
  assertSameOrigin(req, env.appOrigin);
  const superAdmin = await requireSuperAdmin(req, env);
  const id = parseQueryValue(z.string().uuid(), req.query.id, 'account id');
  const input = parseBody(
    updateAdminAccountBodySchema,
    await readJsonBody(req),
  );
  const account = await updateAdminAccount(
    getAdminClient(),
    createAdminAccountCrypto(env.adminAccountsSecret),
    id,
    input,
  );
  logEvent('admin_account_updated', requestIdFromResponse(res), {
    actor: superAdmin.sub,
  });
  sendData(res, 200, { account });
});

export default handler;
