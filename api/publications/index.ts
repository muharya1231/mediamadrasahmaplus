import type { VercelApiHandler } from '@vercel/node';
import { ApiError } from '../_lib/errors';
import { apiHandler, sendData } from '../_lib/http';
import { getAdminClient } from '../_lib/supabase-admin';

const handler: VercelApiHandler = apiHandler('GET', async (_req, res) => {
  const { data, error } = await getAdminClient()
    .from('publications')
    .select(
      'id, title, slug, description, publication_type, semester, theme, status, published_at',
    )
    .eq('status', 'published')
    .order('published_at', { ascending: false })
    .limit(1000);

  if (error || !data) {
    throw new ApiError(503, 'publication_unavailable', 'Publications are temporarily unavailable.');
  }

  sendData(res, 200, { items: data });
});

export default handler;
