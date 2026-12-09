# Media Madrasah Database and Storage Contract

All tables use the `public` schema. Apply the SQL files in lexical order from
`supabase/migrations/` through the Supabase Dashboard SQL Editor. The numbered
local files are not reconciled with timestamped Supabase CLI migration history;
do not use `supabase db push` against an existing project until that history is
baselined. Select and review the target project before applying SQL.

## `publications`

| Column | Type | Constraints |
|---|---|---|
| `id` | uuid | Primary key, generated |
| `title` | text | Required, 1–200 characters |
| `slug` | text | Required, unique, lowercase URL-safe |
| `description` | text | Required, 1–5,000 characters |
| `publication_type` | text | `work` or `magazine_issue` |
| `semester` | text | Nullable, maximum 100 characters |
| `theme` | text | Nullable, maximum 200 characters |
| `original_filename` | text | Required, 1–200 characters |
| `storage_bucket` | text | Required, default `media-pdfs` |
| `storage_path` | text | Required, unique server-generated object path |
| `mime_type` | text | `application/pdf` |
| `file_size_bytes` | bigint | Positive |
| `status` | text | `draft` or `published` |
| `published_at` | timestamptz | Nullable; set while published |
| `editorial_stage` | text | `review`, `editing`, or `published`; published stage must match published status |
| `created_at` | timestamptz | Generated |
| `updated_at` | timestamptz | Generated and updated by trigger |

Indexes: unique slug (constraint), `(status, published_at DESC)`, and
`(publication_type, status)`.

RLS is enabled. `anon`/`authenticated` can select only rows whose status is
`published`, and only the public metadata columns are granted:
`id`, `title`, `slug`, `description`, `publication_type`, `semester`, `theme`,
`status`, `published_at`, `created_at`, and `updated_at`. Browser roles cannot
read `storage_path`, bucket, filename, size, or MIME metadata and cannot mutate
rows.

## `upload_intents`

Stores validated publication metadata and server-generated path until upload
completion. Includes publication fields, `storage_bucket`, `storage_path`,
`desired_status`, workflow `status` (`pending`, `completed`, `failed`, or
`expired`), `expires_at`, `created_at`, and `completed_at`. Active pending slugs
are unique. Browser roles receive no table access.

## `admin_login_attempts`

Stores `attempt_id`, an HMAC-derived `identifier_hash` (never raw username/IP),
`attempted_at`, `succeeded`, and nullable `completed_at`. The rate-limit RPC
serializes account checks with a PostgreSQL advisory lock, allows no more than
five in-flight/failed attempts per 15-minute window, resets that account's
window on successful login, and prunes records older than one day. Browser
roles receive no table access.

## `admin_accounts`

Stores regular admin accounts. The root superadmin remains the only account
configured with server environment hashes and is not stored in this table.

| Column | Type | Purpose |
|---|---|---|
| `id` | uuid | Account/session subject |
| `username_hash` | text | Argon2id username verifier |
| `username_lookup_hash` | text | Unique HMAC-SHA-256 lookup index; never plaintext |
| `username_encrypted` | text | AES-256-GCM encrypted display username |
| `password_hash` | text | Argon2id password verifier |
| `is_active` | boolean | Whether login is allowed |
| `session_version` | integer | Incremented when account is disabled/reactivated or password is reset |
| `created_by` | text | Superadmin subject that created the account |
| `created_at`, `updated_at` | timestamptz | Creation and last security change |

The username lookup and encryption keys are derived for separate purposes from
the server-only `ADMIN_ACCOUNTS_SECRET`, a base64url-encoded 32-byte value.
Losing or rotating this key without re-encrypting the rows prevents account
lookup and display. RLS is enabled with no browser policies; `anon` and
`authenticated` receive no table privileges. The server `service_role` receives
only `SELECT`, `INSERT`, and `UPDATE`; accounts are deactivated rather than
deleted. A trigger increments `session_version` on password or active-state
changes, and the server checks the version on each admin API request.

## Database functions

- `begin_admin_login_attempt(...)` and `finish_admin_login_attempt(...)`
  implement persistent, atomic login rate limiting.
- `admin_list_publications(...)` provides parameterized admin list search,
  filters, and pagination.
- `public_editorial_stage_counts()` returns aggregate workflow counts without
  exposing publication identifiers or draft metadata. Execution is restricted
  to `service_role`.
- `complete_upload_intent(uuid)` locks an unexpired pending intent, inserts its
  publication row with the matching initial editorial stage, and marks the
  intent completed in one transaction.

Execution is revoked from `PUBLIC`, `anon`, and `authenticated`; only
`service_role` may call these functions.

## RLS and Storage

The `media-pdfs` Storage bucket is private, allows only `application/pdf`, and
has a 100 MiB server-side bucket size limit. No public object-read policy is
created. Browser uploads are limited to server-generated paths and short-lived
signed upload tokens. Public reads use a short-lived signed download URL issued
only after checking the publication status.

After applying migrations, verify in Supabase:

1. `storage.buckets` contains `media-pdfs` with `public = false`,
   `file_size_limit = 104857600`, and only `application/pdf` in
   `allowed_mime_types`.
2. No `storage.objects` policy allows `anon` to read objects from
   `media-pdfs`.
3. RLS is enabled on all four `public` tables, including `admin_accounts`.
4. Anonymous select can see published metadata but cannot select storage fields
   or see draft rows; anonymous insert/update/delete are denied.
5. Anonymous access to upload intents, login-attempt rows, admin accounts, and
   RPCs is denied.

The application caps `MAX_PDF_SIZE_MB` at 100 to match the bucket migration.
The Supabase project-level maximum upload size must also allow at least 100 MiB.
Supabase Storage signed upload tokens are valid for two hours;
upload intents expire after 7,100 seconds. Expired incomplete objects are
private but may remain as storage orphans; periodically review expired intents
and remove objects only after verifying their intent-owned paths.
