# Media Madrasah API Contract

Base path: `/api`. All API responses use JSON except direct browser-to-Supabase
storage transfers, which do not pass through a Vercel Function.

The same handlers run as Vercel Functions or through the standalone server in
`standalone/server.ts`. On other hosts, serve the SPA and `/api` from one public
origin, or reverse-proxy `/api` to the backend under the frontend's origin.
Cross-origin cookies are not supported. Set `APP_ORIGIN` to the exact public
origin in each deployment environment. `GET /api/health` returns
`{ "data": { "status": "ok" } }`. `GET /api/health/supabase` checks that the
server can query the publications table using its Supabase server key. It
returns a generic `503 supabase_unavailable` on configuration/connectivity
failure and does not expose provider error details.

Success responses use `{ "data": ... }`. Errors use
`{ "error": { "code": "...", "message": "...", "requestId": "..." } }`.
Every response includes `X-Request-Id` and `Cache-Control: no-store`. Error
messages do not contain database, storage, credential, or stack details.
API responses also set `X-Content-Type-Options: nosniff`,
`X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`,
and a restrictive baseline CSP (`frame-ancestors 'none'; object-src 'none';
base-uri 'self'; form-action 'self'`). Vercel applies the same baseline
security headers to the static site and adds HSTS for HTTPS deployments.

## Authentication

| Method and path | Auth | Response data |
|---|---|---|
| `POST /api/admin/auth/login` | Same-origin request | `{ "admin": { "id": "...", "username": "...", "role": "super_admin" } }`; role is `super_admin` or `admin`; sets `mm_admin_session` |
| `POST /api/admin/auth/logout` | Valid session + same-origin | `{ "success": true }`; expires the session cookie |
| `GET /api/admin/auth/me` | Valid session cookie | `{ "admin": { "id": "...", "username": "...", "role": "super_admin" }, "expiresAt": "..." }`; role is `super_admin` or `admin` |

Login accepts `{ "username": string, "password": string }`. The superadmin is
the single root account configured by `ADMIN_USERNAME_HASH` and
`ADMIN_PASSWORD_HASH`. Regular admin accounts are stored in
`public.admin_accounts`; each username and password is verified by its own
Argon2id hash. The admin username lookup uses a keyed HMAC, while its display
value is AES-256-GCM encrypted so plaintext usernames are not stored in the
database. Credential failures always return `401 invalid_credentials` with the
generic message `Invalid username or password`.

A persistent database rate limiter allows at most five failed/in-flight
attempts per username in 15 minutes. A successful login resets that
username's failed-attempt window.
Superadmin sessions are signed root sessions. Regular admin sessions carry a
database account ID and session version; every admin API request checks that
the account is still active and the version is current.

Public catalog, PDF access, and Supabase health endpoints require valid
server-side Supabase configuration. They do not require admin credential
hashes. Admin authentication and admin endpoints fail closed until the
superadmin username hash, password hash, and session secret are configured.
Regular admin login and account-management endpoints additionally require
`ADMIN_ACCOUNTS_SECRET`.

The `/admin` page verifies an existing session with
`GET /api/admin/auth/me` and submits credentials to
`POST /api/admin/auth/login`. Credentials and session tokens are never stored
in browser storage; authenticated API requests include the HttpOnly session
cookie. The frontend does not use Google/Firebase authentication.

The cookie is HttpOnly, SameSite=Strict, Path=/, and lasts eight hours. It is
Secure in production. Superadmin sessions remain stateless until expiry;
regular admin sessions are invalidated immediately when their account is
disabled or their password is reset. Rotate `SESSION_SECRET` to invalidate all
sessions.

## Admin accounts

| Method and path | Auth | Purpose |
|---|---|---|
| `GET /api/admin/accounts?page=1&pageSize=50` | Superadmin session | Paginated list of regular admin accounts |
| `POST /api/admin/accounts` | Superadmin session + same-origin | Create an admin account |
| `PATCH /api/admin/accounts/:id` | Superadmin session + same-origin | Activate/deactivate an account or reset its password |

Create accepts `{ "username": string, "password": string }`. Passwords must
contain at least 12 characters. The server hashes both credentials with
Argon2id; neither credential is hashed in browser code or logged. The account
username is encrypted at rest so the superadmin can identify it in the account
list. No API can create another superadmin.

Update accepts a strict body with `isActive?: boolean` and/or
`password?: string`. Deactivation and password reset increment the account's
session version, revoking all existing sessions for that admin. Accounts are
deactivated rather than deleted, retaining the account record while preventing
sign-in. Admin sessions may manage publications and uploads but receive `403`
from every account-management endpoint.

## Admin publications

| Method and path | Auth | Purpose |
|---|---|---|
| `GET /api/admin/publications` | Valid session cookie | Paginated list and search |
| `GET /api/admin/publications/:id` | Valid session cookie | Read a publication |
| `PATCH /api/admin/publications/:id` | Valid session + Origin | Update metadata and editorial stage |
| `DELETE /api/admin/publications/:id` | Valid session + Origin | Remove the object directly through Storage, then delete metadata |

List query parameters:

- `page`: 1-based, default 1, maximum 100,000.
- `pageSize`: default 20, range 1–100.
- `search`: optional literal substring over title and slug, maximum 100 characters.
- `status`: `draft`, `published`, or `all`; default `all`.
- `type`: `work`, `magazine_issue`, or `all`; default `all`.

List data is `{ "items": Publication[], "pagination": { "page", "pageSize",
"total", "totalPages" } }`. Admin records follow the `publications` row shape in
the database contract. Title edits deliberately do not regenerate slugs.

Mutation bodies use camelCase request properties and are strict: unknown fields
are rejected. `PATCH` allows `title`, `description`, `semester`, `theme`,
`status`, `editorialStage`, and `publicationType`; it never accepts storage
paths, object size, MIME type, IDs, or timestamps. Editorial stages are
`review`, `editing`, and `published`. The API keeps stage and publication status
aligned: the first two stages are drafts, while `published` makes the item
public. Title edits deliberately do not regenerate slugs.

## PDF upload

`POST /api/admin/uploads` requires an admin session and exact `Origin` match.
It accepts:

```json
{
  "title": "Judul publikasi",
  "description": "Deskripsi",
  "publicationType": "work",
  "semester": null,
  "theme": null,
  "originalFilename": "karya.pdf",
  "mimeType": "application/pdf",
  "fileSizeBytes": 123456,
  "desiredStatus": "draft"
}
```

It returns `201` with `{ "intentId", "slug", "storagePath", "uploadToken",
"bucket", "expiresAt" }`. The returned path is generated by the server; clients
must not construct or override it. The private bucket is fixed to `media-pdfs` for this deployment.
Supabase Storage signed upload tokens have a fixed two-hour validity; the
database intent expires slightly earlier, after 7,100 seconds. Uploads are
limited to 100 MiB by default and by the bucket migration. The Supabase
project-level file-size limit must also be set to at least 100 MiB.

The browser uploads directly to Supabase Storage with the publishable key and
the returned `storagePath`/`uploadToken`. The PDF bytes never pass through the
Vercel Function, avoiding its request-body limit.

`POST /api/admin/uploads/:intentId/complete` requires a session and exact
`Origin`. It accepts no request body. It verifies the pending unexpired intent,
object size, stored content type, and the first five file bytes (`%PDF-`), then
atomically creates the publication and completes the intent. Invalid uploaded
objects are marked failed and removed from the bucket.

## Public publications and PDF access

`GET /api/publications` returns up to 1,000 most recently published
publications with only catalog metadata (`id`, `title`, `slug`, `description`,
`publication_type`, `semester`, `theme`, `status`, and `published_at`). It never
includes draft rows, filenames, MIME types, file sizes, storage object paths,
or internal timestamps. The
publications and admin interfaces read from the database API rather than a
browser-local mock.

Editorial-stage metadata and counts are available only through the authenticated
admin publications API. Public pages describe the editorial process without
requesting or exposing counts for unpublished work.

`GET /api/publications/:slug/file-url` is public. It only returns a signed URL
for a `published` publication:

```json
{
  "data": {
    "url": "https://...",
    "expiresAt": "..."
  }
}
```

Draft, unpublished, and missing publications all return `404 not_found`.
Signed URLs are temporary bearer credentials and may remain usable until their
expiry even if the publication is unpublished. The endpoint does not return the
storage path.

If a published row points to a PDF object that has been deleted, the file URL
endpoint returns `404 file_not_found`; it does not remove the publication
metadata. The public detail page explains that the document is unavailable and
directs readers to the publication administrator.

## Status codes

`400` malformed JSON, `401` unauthenticated/invalid credentials,
`403` invalid Origin or insufficient role, `404` not found, `405` unsupported
method, `409` conflict or expired intent, `413` configured PDF size exceeded,
`415` unsupported request media type, `422` invalid fields/object, `429` rate
limited, `503` unavailable server configuration or dependency, and `500`
unexpected internal error.

## Environment

Browser build-time configuration: `VITE_SUPABASE_URL` and
`VITE_SUPABASE_PUBLISHABLE_KEY`. The publishable key is intentionally exposed
to the browser and grants no server-side privileges; direct uploads use only
server-issued signed tokens.

Server-only: `SUPABASE_URL`, `SUPABASE_SECRET_KEY` (legacy
`SUPABASE_SERVICE_ROLE_KEY` is accepted), `ADMIN_USERNAME_HASH`,
`ADMIN_PASSWORD_HASH`, `SESSION_SECRET`, `APP_ORIGIN`,
`SUPABASE_STORAGE_BUCKET`, `MAX_PDF_SIZE_MB`, and
`SIGNED_PDF_URL_TTL_SECONDS`. `ADMIN_ACCOUNTS_SECRET` is also server-only and
must be a 32-byte base64url secret to create, authenticate, or manage regular
admin accounts. Preserve it: changing it requires re-encrypting account
usernames and rebuilding their lookup hashes. Keep production secrets out of
untrusted Preview builds; use a separate Supabase project and credentials for
trusted previews.
Never prefix server secrets with `VITE_`. Non-local deployments require HTTPS
for both `APP_ORIGIN` and `SUPABASE_URL`; the session cookie is Secure there.
Plain HTTP is accepted only for local development origins.
