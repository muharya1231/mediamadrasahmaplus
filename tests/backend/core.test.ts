import assert from 'node:assert/strict';
import { randomBytes } from 'node:crypto';
import test from 'node:test';
import type { VercelRequest } from '@vercel/node';
import { assertSameOrigin } from '../../api/_lib/auth/origin-check';
import { readEnv } from '../../api/_lib/env';
import {
  createSessionToken,
  SESSION_TTL_SECONDS,
  verifySessionToken,
} from '../../api/_lib/auth/session';
import { ApiError } from '../../api/_lib/errors';
import { deleteAdminPublicationRecord } from '../../api/_lib/services/publication-service';
import {
  isStorageObjectNotFound,
  removeStoredObject,
} from '../../api/_lib/services/storage-service';
import { apiRequest, ApiClientError } from '../../src/lib/api';
import { createApp } from '../../standalone/app';
import {
  listQuerySchema,
  loginBodySchema,
  parseBody,
  parseListQuery,
  toSlug,
  updatePublicationBodySchema,
  uploadIntentBodySchema,
} from '../../api/_lib/validation';

const sessionSecret = randomBytes(32).toString('base64url');

test('session tokens accept a valid signature and reject tampering and expiry', () => {
  const now = 1_800_000_000;
  const token = createSessionToken(sessionSecret, now);
  const [payload, signature] = token.split('.');
  assert.ok(payload && signature);
  const tamperedSignature = `${signature[0] === 'a' ? 'b' : 'a'}${signature.slice(1)}`;
  const tamperedToken = `${payload}.${tamperedSignature}`;

  assert.equal(verifySessionToken(token, sessionSecret, now + 1)?.sub, 'root-admin');
  assert.equal(verifySessionToken(tamperedToken, sessionSecret, now + 1), null);
  assert.equal(
    verifySessionToken(token, sessionSecret, now + SESSION_TTL_SECONDS),
    null,
  );
  assert.equal(verifySessionToken(token, randomBytes(32).toString('base64url'), now), null);
});

test('same-origin validation rejects absent, opaque, and foreign origins', () => {
  const request = (origin?: string) =>
    ({
      headers: origin === undefined ? {} : { origin },
    }) as VercelRequest;

  assert.doesNotThrow(() => assertSameOrigin(request('https://media.example'), 'https://media.example'));
  for (const origin of [undefined, 'null', 'https://attacker.example']) {
    assert.throws(
      () => assertSameOrigin(request(origin), 'https://media.example'),
      (error: unknown) => error instanceof ApiError && error.statusCode === 403,
    );
  }
});

test('Vercel preview uses its deployment origin for same-origin session checks', () => {
  const env = readEnv({
    NODE_ENV: 'production',
    VERCEL_ENV: 'preview',
    VERCEL_URL: 'media-madrasah-preview-abc123.vercel.app',
    APP_ORIGIN: 'https://stale-preview-origin.vercel.app',
    SUPABASE_URL: 'https://project.supabase.co',
    SUPABASE_SECRET_KEY: 'server-secret',
    ADMIN_USERNAME: 'admin',
    ADMIN_PASSWORD_HASH: '$argon2id$v=19$m=19456,t=2,p=1$c2FsdA$dmFsdWU=',
    SESSION_SECRET: randomBytes(48).toString('base64url'),
  });

  assert.equal(env.appOrigin, 'https://media-madrasah-preview-abc123.vercel.app');
  assert.equal(env.isProduction, true);
});

test('non-local deployments require HTTPS and secure cookies without relying on NODE_ENV', () => {
  const baseEnv = {
    SUPABASE_URL: 'https://project.supabase.co',
    SUPABASE_SECRET_KEY: 'server-secret',
    ADMIN_USERNAME: 'admin',
    ADMIN_PASSWORD_HASH: '$argon2id$v=19$m=19456,t=2,p=1$c2FsdA$dmFsdWU=',
    SESSION_SECRET: randomBytes(48).toString('base64url'),
  };

  const deployment = readEnv({
    ...baseEnv,
    APP_ORIGIN: 'https://media.example',
  });
  assert.equal(deployment.isProduction, true);

  assert.throws(
    () =>
      readEnv({
        ...baseEnv,
        APP_ORIGIN: 'http://media.example',
      }),
    (error: unknown) =>
      error instanceof ApiError &&
      error.statusCode === 503 &&
      error.code === 'server_configuration_error',
  );
});

test('environment validation rejects an unconfigured Supabase server key', () => {
  assert.throws(
    () =>
      readEnv({
        SUPABASE_URL: 'https://project.supabase.co',
        SUPABASE_SECRET_KEY: 'REPLACE_WITH_SERVER_ONLY_SUPABASE_SECRET_KEY',
        ADMIN_USERNAME: 'admin',
        ADMIN_PASSWORD_HASH: '$argon2id$v=19$m=19456,t=2,p=1$c2FsdA$dmFsdWU=',
        SESSION_SECRET: randomBytes(48).toString('base64url'),
        APP_ORIGIN: 'http://localhost:3000',
      }),
    (error: unknown) =>
      error instanceof ApiError &&
      error.statusCode === 503 &&
      error.code === 'server_configuration_error',
  );
});

test('PDF upload limit defaults to 100 MiB and cannot exceed the bucket limit', () => {
  const baseEnv = {
    SUPABASE_URL: 'https://project.supabase.co',
    SUPABASE_SECRET_KEY: 'server-secret',
    ADMIN_USERNAME: 'admin',
    ADMIN_PASSWORD_HASH: '$argon2id$v=19$m=19456,t=2,p=1$c2FsdA$dmFsdWU=',
    SESSION_SECRET: randomBytes(48).toString('base64url'),
    APP_ORIGIN: 'http://localhost:3000',
  };

  assert.equal(readEnv(baseEnv).maxPdfSizeBytes, 100 * 1024 * 1024);
  assert.equal(readEnv({ ...baseEnv, MAX_PDF_SIZE_MB: '100' }).maxPdfSizeBytes, 100 * 1024 * 1024);
  assert.throws(
    () => readEnv({ ...baseEnv, MAX_PDF_SIZE_MB: '101' }),
    (error: unknown) =>
      error instanceof ApiError &&
      error.statusCode === 503 &&
      error.code === 'server_configuration_error',
  );
});

test('deleted Storage objects are distinguished from unavailable buckets', () => {
  assert.equal(isStorageObjectNotFound({ status: 404, code: 'NoSuchKey' }), true);
  assert.equal(isStorageObjectNotFound({ status: 404, statusCode: 'NoSuchKey' }), true);
  assert.equal(isStorageObjectNotFound({ status: 404, code: 'NoSuchBucket' }), false);
  assert.equal(isStorageObjectNotFound({ status: 503, code: 'NoSuchKey' }), false);
  assert.equal(isStorageObjectNotFound(null), false);
});

test('stored PDF deletion calls Storage remove directly without an info preflight', async () => {
  const calls: { bucket: string; paths: string[] }[] = [];
  const client = {
    storage: {
      from(bucket: string) {
        return {
          async remove(paths: string[]) {
            calls.push({ bucket, paths });
            return { error: null };
          },
        };
      },
    },
  };

  await removeStoredObject(
    client,
    'media-pdfs',
    'publications/00000000-0000-4000-8000-000000000001/00000000-0000-4000-8000-000000000002.pdf',
  );

  assert.deepEqual(calls, [{
    bucket: 'media-pdfs',
    paths: [
      'publications/00000000-0000-4000-8000-000000000001/00000000-0000-4000-8000-000000000002.pdf',
    ],
  }]);
});

test('stored PDF deletion rejects untrusted paths and reports Storage failures', async () => {
  const calls: string[][] = [];
  const failingClient = {
    storage: {
      from() {
        return {
          async remove(paths: string[]) {
            calls.push(paths);
            return { error: new Error('Storage delete failed') };
          },
        };
      },
    },
  };
  const validPath =
    'publications/00000000-0000-4000-8000-000000000001/00000000-0000-4000-8000-000000000002.pdf';

  await assert.rejects(
    removeStoredObject(failingClient, 'media-pdfs', '../untrusted.pdf'),
    (error: unknown) =>
      error instanceof ApiError &&
      error.statusCode === 500 &&
      error.code === 'invalid_storage_record',
  );
  assert.deepEqual(calls, []);

  await assert.rejects(
    removeStoredObject(failingClient, 'media-pdfs', validPath),
    (error: unknown) =>
      error instanceof ApiError &&
      error.statusCode === 503 &&
      error.code === 'storage_unavailable',
  );
  assert.equal(calls.length, 1);
});

test('admin publication deletion removes the row directly without an editorial-stage update', async () => {
  const calls: string[] = [];
  const id = '00000000-0000-4000-8000-000000000001';
  const client = {
    from(table: 'publications') {
      assert.equal(table, 'publications');
      return {
        delete() {
          calls.push('delete');
          return {
            eq(column: 'id', value: string) {
              assert.equal(column, 'id');
              assert.equal(value, id);
              return {
                select(columns: 'id') {
                  assert.equal(columns, 'id');
                  return {
                    async maybeSingle() {
                      calls.push('maybeSingle');
                      return { data: { id }, error: null };
                    },
                  };
                },
              };
            },
          };
        },
      };
    },
  };

  const result = await deleteAdminPublicationRecord(client, id);

  assert.deepEqual(result, { data: { id }, error: null });
  assert.deepEqual(calls, ['delete', 'maybeSingle']);
});

test('login schema rejects unknown fields and oversized credentials', () => {
  assert.equal(
    loginBodySchema.safeParse({
      username: 'admin',
      password: randomBytes(1025).toString('hex'),
    }).success,
    false,
  );
  assert.equal(
    loginBodySchema.safeParse({
      username: 'admin',
      password: randomBytes(16).toString('base64url'),
      admin: true,
    }).success,
    false,
  );
});

test('upload schema only accepts PDF names, MIME type, and positive sizes', () => {
  const valid = {
    title: 'Karya Pertama',
    description: 'Deskripsi publikasi',
    publicationType: 'work',
    originalFilename: 'karya.pdf',
    mimeType: 'application/pdf',
    fileSizeBytes: 1200,
    desiredStatus: 'draft',
  };
  assert.equal(uploadIntentBodySchema.safeParse(valid).success, true);
  assert.equal(
    uploadIntentBodySchema.safeParse({ ...valid, originalFilename: '../karya.pdf' }).success,
    false,
  );
  assert.equal(
    uploadIntentBodySchema.safeParse({ ...valid, mimeType: 'application/octet-stream' }).success,
    false,
  );
  assert.equal(
    uploadIntentBodySchema.safeParse({ ...valid, fileSizeBytes: 0 }).success,
    false,
  );
});

test('publication list query bounds pagination and accepts documented filters', () => {
  assert.deepEqual(parseListQuery({}), {
    page: 1,
    pageSize: 20,
    search: undefined,
    status: 'all',
    type: 'all',
  });
  assert.deepEqual(
    parseListQuery({ page: '2', pageSize: '50', status: 'draft', type: 'work', search: 'kitab' }),
    { page: 2, pageSize: 50, status: 'draft', type: 'work', search: 'kitab' },
  );
  assert.equal(listQuerySchema.safeParse({ page: '0' }).success, false);
  assert.equal(listQuerySchema.safeParse({ pageSize: '101' }).success, false);
});

test('slug normalization is URL-safe and handles titles without Latin letters', () => {
  assert.equal(toSlug('  Buku Café: Edisi 1  '), 'buku-cafe-edisi-1');
  assert.equal(toSlug('القراءة'), 'publikasi');
});

test('body parser reports structured validation failures', () => {
  assert.throws(
    () => parseBody(loginBodySchema, { username: ' ' }),
    (error: unknown) => error instanceof ApiError && error.statusCode === 422,
  );
});

test('publication updates accept editorial stages and reject invalid or unknown fields', () => {
  assert.equal(updatePublicationBodySchema.safeParse({ editorialStage: 'editing' }).success, true);
  assert.equal(updatePublicationBodySchema.safeParse({ editorialStage: 'queued' }).success, false);
  assert.equal(updatePublicationBodySchema.safeParse({ editorialStage: 'review', storagePath: 'x' }).success, false);
  assert.equal(updatePublicationBodySchema.safeParse({ status: 'published', editorialStage: 'editing' }).success, false);
});

test('browser API client includes session cookies and unwraps successful data', async () => {
  const originalFetch = globalThis.fetch;
  let requestInit: RequestInit | undefined;
  globalThis.fetch = async (_input, init) => {
    requestInit = init;
    return new Response(JSON.stringify({ data: { admin: { username: 'editor' } } }), {
      status: 200,
      headers: { 'Content-Type': 'application/json' },
    });
  };

  try {
    const result = await apiRequest<{ admin: { username: string } }>(
      '/api/admin/auth/login',
      { method: 'POST', body: JSON.stringify({ username: 'editor', password: 'secret' }) },
    );
    assert.deepEqual(result, { admin: { username: 'editor' } });
    assert.equal(requestInit?.credentials, 'include');
    assert.equal(new Headers(requestInit?.headers).get('Content-Type'), 'application/json');
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('browser API client preserves server errors for login handling', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () =>
    new Response(JSON.stringify({ error: { code: 'invalid_credentials', message: 'Invalid credentials.' } }), {
      status: 401,
      headers: { 'Content-Type': 'application/json' },
    });

  try {
    await assert.rejects(
      apiRequest('/api/admin/auth/login', { method: 'POST', body: '{}' }),
      (error: unknown) =>
        error instanceof ApiClientError &&
        error.status === 401 &&
        error.code === 'invalid_credentials',
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('browser API client explains when the dev server has no API routes', async () => {
  const originalFetch = globalThis.fetch;
  globalThis.fetch = async () =>
    new Response('<!doctype html><html></html>', {
      status: 200,
      headers: { 'Content-Type': 'text/html' },
    });

  try {
    await assert.rejects(
      apiRequest('/api/admin/auth/me'),
      (error: unknown) =>
        error instanceof ApiClientError &&
        error.code === 'invalid_response' &&
        error.message.includes('satu origin'),
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test('standalone API exposes health and structured method errors', async (t) => {
  const server = createApp().listen(0, '127.0.0.1');
  await new Promise<void>((resolve) => server.once('listening', resolve));
  t.after(() => new Promise<void>((resolve, reject) => {
    server.close((error) => (error ? reject(error) : resolve()));
  }));
  const address = server.address();
  assert.ok(address && typeof address !== 'string');
  const baseUrl = `http://127.0.0.1:${address.port}`;

  const healthResponse = await fetch(`${baseUrl}/api/health`);
  assert.equal(healthResponse.status, 200);
  assert.match(healthResponse.headers.get('x-request-id') ?? '', /^[0-9a-f-]{36}$/);
  assert.equal(healthResponse.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(healthResponse.headers.get('x-frame-options'), 'DENY');
  assert.equal(healthResponse.headers.get('referrer-policy'), 'strict-origin-when-cross-origin');
  assert.equal(
    healthResponse.headers.get('content-security-policy'),
    "frame-ancestors 'none'; object-src 'none'; base-uri 'self'; form-action 'self'",
  );
  assert.deepEqual(await healthResponse.json(), { data: { status: 'ok' } });

  const methodResponse = await fetch(`${baseUrl}/api/admin/auth/login`);
  assert.equal(methodResponse.status, 405);
  assert.equal((await methodResponse.json()).error.code, 'method_not_allowed');

  const editorialFlowResponse = await fetch(`${baseUrl}/api/publications/editorial-flow`);
  assert.equal(editorialFlowResponse.status, 404);
  assert.equal((await editorialFlowResponse.json()).error.code, 'not_found');
});
