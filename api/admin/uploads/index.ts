import type { VercelApiHandler } from '@vercel/node';
import { assertSameOrigin } from '../../_lib/auth/origin-check';
import { requireAdmin } from '../../_lib/auth/session';
import { readEnv } from '../../_lib/env';
import { apiHandler, logEvent, readJsonBody, requestIdFromResponse, sendData } from '../../_lib/http';
import { getAdminClient } from '../../_lib/supabase-admin';
import { createUploadIntent } from '../../_lib/services/upload-service';
import { parseBody, uploadIntentBodySchema } from '../../_lib/validation';

const handler: VercelApiHandler = apiHandler('POST', async (req, res) => {
  const env = readEnv();
  assertSameOrigin(req, env.appOrigin);
  await requireAdmin(req);
  const input = parseBody(uploadIntentBodySchema, await readJsonBody(req));
  const intent = await createUploadIntent(getAdminClient(), input);
  logEvent('upload_intent_created', requestIdFromResponse(res));
  sendData(res, 201, intent);
});

export default handler;
