import type { VercelApiHandler } from '@vercel/node';
import { ApiError } from '../_lib/errors';
import { apiHandler, sendData } from '../_lib/http';
import { getAdminClient } from '../_lib/supabase-admin';

const handler: VercelApiHandler = apiHandler('GET', async (_req, res) => {
  const { error } = await getAdminClient()
    .from('publications')
    .select('id')
    .limit(0);

  if (error) {
    throw new ApiError(
      503,
      'supabase_unavailable',
      'Supabase is not configured or is temporarily unavailable.',
    );
  }

  sendData(res, 200, { status: 'ok', supabase: 'connected' });
});

export default handler;
