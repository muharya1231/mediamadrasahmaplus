import { randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import express, { type NextFunction, type Request, type Response } from 'express';
import type { VercelApiHandler, VercelRequest, VercelResponse } from '@vercel/node';
import login from '../api/admin/auth/login';
import logout from '../api/admin/auth/logout';
import me from '../api/admin/auth/me';
import adminAccounts from '../api/admin/accounts';
import adminAccount from '../api/admin/accounts/[id]';
import adminPublications from '../api/admin/publications';
import adminPublication from '../api/admin/publications/[id]';
import adminUploads from '../api/admin/uploads';
import completeUpload from '../api/admin/uploads/[intentId]/complete';
import health from '../api/health';
import supabaseHealth from '../api/health/supabase';
import publicFileUrl from '../api/publications/[slug]/file-url';
import publicPublications from '../api/publications';

const distDirectory = fileURLToPath(new URL('../dist/', import.meta.url));

function useHandler(handler: VercelApiHandler) {
  return (req: Request, res: Response, next: NextFunction) => {
    Object.assign(req.query, req.params);
    // Express has the same response operations but narrower chain return types.
    const vercelResponse = res as unknown as VercelResponse;
    Promise.resolve(handler(req as VercelRequest, vercelResponse)).catch(next);
  };
}

export function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use('/api', express.json({ limit: '64kb', strict: true }));

  app.all('/api/health', useHandler(health));
  app.all('/api/health/supabase', useHandler(supabaseHealth));

  app.all('/api/admin/auth/login', useHandler(login));
  app.all('/api/admin/auth/logout', useHandler(logout));
  app.all('/api/admin/auth/me', useHandler(me));
  app.all('/api/admin/accounts', useHandler(adminAccounts));
  app.all('/api/admin/accounts/:id', useHandler(adminAccount));
  app.all('/api/admin/publications', useHandler(adminPublications));
  app.all('/api/admin/publications/:id', useHandler(adminPublication));
  app.all('/api/admin/uploads', useHandler(adminUploads));
  app.all('/api/admin/uploads/:intentId/complete', useHandler(completeUpload));
  app.all('/api/publications', useHandler(publicPublications));
  app.all('/api/publications/:slug/file-url', useHandler(publicFileUrl));

  app.use('/api', (_req, res) => {
    const requestId = randomUUID();
    res
      .setHeader('X-Request-Id', requestId)
      .setHeader('Cache-Control', 'no-store')
      .status(404)
      .json({
        error: {
          code: 'not_found',
          message: 'API route not found.',
          requestId,
        },
      });
  });

  app.use('/api', (error: unknown, _req: Request, res: Response, _next: NextFunction) => {
    const requestId = randomUUID();
    const status =
      typeof error === 'object' &&
      error !== null &&
      'status' in error &&
      typeof error.status === 'number'
        ? error.status
        : 400;
    const code =
      typeof error === 'object' &&
      error !== null &&
      'type' in error &&
      error.type === 'entity.too.large'
        ? 'request_too_large'
        : 'invalid_json';
    res
      .setHeader('X-Request-Id', requestId)
      .setHeader('Cache-Control', 'no-store')
      .status(status)
      .json({
        error: {
          code,
          message: status === 413 ? 'Request body is too large.' : 'Request body must be valid JSON.',
          requestId,
        },
      });
  });

  app.use(express.static(distDirectory, { index: false }));
  app.get('*', (_req, res) => {
    res.sendFile('index.html', { root: distDirectory });
  });

  return app;
}
