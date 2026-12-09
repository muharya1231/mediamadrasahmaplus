import type { VercelApiHandler } from '@vercel/node';
import { assertSameOrigin } from '../../../_lib/auth/origin-check';
import { requireAdmin } from '../../../_lib/auth/session';
import { readEnv } from '../../../_lib/env';
import { ApiError } from '../../../_lib/errors';
import { apiHandler, assertEmptyBody, logEvent, requestIdFromResponse, sendData } from '../../../_lib/http';
import { getAdminClient } from '../../../_lib/supabase-admin';
import { completeUploadIntent } from '../../../_lib/services/upload-service';
import { parseQueryValue } from '../../../_lib/validation';
import { z } from 'zod';

const intentIdSchema = z.string().uuid();

const handler: VercelApiHandler = apiHandler('POST', async (req, res) => {
  const env = readEnv();
  assertSameOrigin(req, env.appOrigin);
  await requireAdmin(req);
  assertEmptyBody(req);
  const intentId = parseQueryValue(intentIdSchema, req.query.intentId, 'upload intent id');
  const publication = await completeUploadIntent(getAdminClient(), intentId);
  logEvent('upload_intent_completed', requestIdFromResponse(res));
  sendData(res, 201, publication);
});

export default handler;
