# Media Madrasah

<p align="center">
  <img src="./public/logo.svg" alt="Logo Media Madrasah" width="160" />
</p>

**Membaca dan berkarya.** Media Madrasah adalah platform publikasi digital
untuk memperkenalkan karya tulis santri dan menyediakan arsip majalah digital
yang dapat dibaca publik.

Website ini menggabungkan katalog publik dan panel redaksi. Pengunjung dapat
menjelajahi karya digital serta edisi majalah; administrator dapat mengelola
metadata publikasi dan mengunggah PDF melalui alur yang tervalidasi.

## Fitur

- Katalog publikasi karya santri dan arsip majalah, dengan halaman detail dan
  pembaca PDF.
- Panel admin untuk masuk, mengelola tahap editorial dan metadata publikasi, serta
  mengunggah PDF.
- Publikasi disimpan di Supabase; berkas PDF berada di bucket privat dan
  diakses melalui URL bertanda tangan yang sementara.
- Antarmuka responsif dengan pilihan tema terang dan gelap.

## Teknologi

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router.
- **Backend:** TypeScript Vercel Functions di `api/`, dengan server Bun mandiri
  untuk pengembangan lokal atau hosting lain.
- **Database dan penyimpanan:** Supabase PostgreSQL dan Supabase Storage privat.
- **Dependensi:** Bun; lockfile proyek adalah `bun.lock`.

## Struktur workspace

```text
api/                  Vercel Functions dan layanan backend
docs/                 Kontrak API, skema database, dan handoff desain
logo/svg/             Aset master logo transparan
public/               Aset statis situs, termasuk logo yang digunakan aplikasi
scripts/              Skrip development dan pembuatan hash kata sandi admin
src/                  Aplikasi React, halaman, komponen, dan aset
standalone/           Server Bun untuk menjalankan frontend/API pada satu origin
supabase/migrations/  Migrasi database, kebijakan RLS, dan Storage
tests/backend/        Pengujian unit backend
```

## Menjalankan secara lokal

Prasyarat: [Bun](https://bun.sh/) dan proyek Supabase untuk menjalankan fitur
yang memerlukan database atau penyimpanan.

1. Pasang dependensi dan siapkan konfigurasi lokal:

   ```bash
   bun install --frozen-lockfile
   cp .env.example .env.local
   ```

2. Isi nilai Supabase pada `.env.local`. Gunakan nilai browser
   `VITE_SUPABASE_URL` dan `VITE_SUPABASE_PUBLISHABLE_KEY`, serta nilai server
   yang dijelaskan pada bagian [Konfigurasi environment](#konfigurasi-environment).
   Jangan masukkan kredensial produksi ke file lokal yang akan dibagikan.

3. Terapkan migrasi secara berurutan dan siapkan bucket privat. Lihat
   [kontrak database](./docs/DATABASE_SCHEMA.md) sebelum memilih proyek
   Supabase tujuan.

4. Jalankan aplikasi:

   ```bash
   bun run dev
   ```

   Situs tersedia di `http://localhost:3000`; server API lokal berjalan di
   `http://localhost:3001`. Vite meneruskan permintaan `/api` ke server tersebut.
   `API_PROXY_TARGET` dapat digunakan untuk mengubah alamat tujuan proxy.

Data publikasi dimuat dari API dan database, bukan dari data contoh lokal.
Konfigurasikan Supabase agar katalog dan fitur admin dapat digunakan.

### Menyiapkan akun admin

Buat hash Argon2id dengan input tersembunyi:

```bash
bun run hash:admin-password
```

Simpan hash yang dihasilkan sebagai `ADMIN_PASSWORD_HASH` di environment
server. Jangan simpan kata sandi asli atau hash di frontend, log, maupun Git.
Untuk `.env.local`, escape setiap karakter `$` pada hash sebagai `\$` di dalam
nilai yang dikutip; masukkan hash tanpa escape pada Vercel.

## Pemeriksaan

Jalankan pemeriksaan sebelum mengirim perubahan atau membuat deployment:

```bash
bun run lint
bun run test:backend
bun run build
```

GitHub Actions menjalankan typecheck, pengujian backend, dan build pada setiap
push dan pull request. Workflow menggunakan `bun install --frozen-lockfile`.

## Konfigurasi environment

| Variabel | Lingkup | Keterangan |
| --- | --- | --- |
| `VITE_SUPABASE_URL` | Browser/build | URL proyek Supabase. |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Browser/build | Publishable key untuk akses browser dan unggahan bertanda tangan. Bukan secret server. |
| `SUPABASE_URL` | Server | URL proyek Supabase untuk API. |
| `SUPABASE_SECRET_KEY` | Server saja | Secret/service-role key. Jangan gunakan awalan `VITE_` atau masukkan ke kode browser. |
| `ADMIN_USERNAME` | Server saja | Nama akun administrator. |
| `ADMIN_PASSWORD_HASH` | Server saja | Hash Argon2id yang dibuat dengan perintah di atas. |
| `SESSION_SECRET` | Server saja | Rahasia penandatanganan sesi, minimal 32 byte acak. |
| `APP_ORIGIN` | Server | Origin publik yang tepat, misalnya `https://contoh.id`; gunakan `http://localhost:3000` untuk pengembangan lokal. |
| `SUPABASE_STORAGE_BUCKET` | Server, opsional | Nama bucket; default `media-pdfs`. |
| `MAX_PDF_SIZE_MB` | Server, opsional | Batas ukuran PDF; default maksimum aplikasi 100 MiB. |
| `SIGNED_PDF_URL_TTL_SECONDS` | Server, opsional | Masa berlaku URL unduhan bertanda tangan. |
| `API_PROXY_TARGET` | Lokal, opsional | Tujuan proxy `/api` Vite; default `http://127.0.0.1:3001`. |

`.env.example` berisi contoh nilai untuk pengembangan. `.env.local` dikecualikan
dari Git; jangan pernah mengunggah file yang berisi kredensial nyata.

### Kode backend dan konfigurasi browser

Vercel membangun berkas di `api/` sebagai Functions di sisi server; source API
tidak disalin ke direktori statis `dist/`. Browser tetap dapat melihat route,
permintaan, dan respons API yang memang dipakai situs—route tersebut tidak
dapat disembunyikan—tetapi tidak menerima source Function, server secret, hash
kata sandi, cookie sesi, atau signed upload token kecuali token sementara yang
diberikan khusus untuk satu unggahan. Hanya `VITE_SUPABASE_URL` dan
`VITE_SUPABASE_PUBLISHABLE_KEY` yang boleh masuk ke bundle browser.

Vercel juga menambahkan header keamanan untuk mencegah MIME sniffing,
framing, pengiriman referrer penuh lintas-origin, akses fitur browser yang
tidak dipakai, dan eksekusi plugin/objek tertanam. Kebijakan CSP sengaja
membatasi framing, object, base URL, dan form action tanpa memblokir URL PDF
bertanda tangan dari Supabase. Tinjau lagi kebijakan tersebut sebelum
menambahkan layanan pihak ketiga atau sumber konten baru.

## Publikasi ke GitHub dan deployment Vercel

### Sebelum mengunggah ke GitHub

1. Tinjau perubahan lokal dan pastikan hanya file proyek yang memang ingin
   dipublikasikan yang disertakan.
2. Pastikan `.env.local`, kredensial, kata sandi, hash admin, session secret,
   dan token bertanda tangan tidak masuk ke commit.
3. Jalankan seluruh perintah pada bagian [Pemeriksaan](#pemeriksaan).
4. Push branch ke GitHub. Workflow CI akan memeriksa push dan pull request.

### Men-deploy ke Vercel dari awal

1. **Siapkan Supabase.** Buat atau pilih proyek yang benar dan catat Project URL,
   publishable key, serta server secret key. Jangan tempel server secret ke
   terminal yang direkam, browser code, atau Git. Atur batas file proyek ke
   setidaknya 100 MiB.
2. **Terapkan skema database.** Buka Supabase SQL Editor dan jalankan berkas
   dalam `supabase/migrations/` berurutan dari `0001` sampai `0008`. Jika
   migrasi `0001`–`0007` sudah diterapkan, jalankan hanya
   `0008_publication_editorial_workflow.sql`. Pastikan target proyek benar
   sebelum menjalankan SQL; jangan menerapkan migrasi ke produksi tanpa
   persetujuan. Jalankan verifikasi RLS dan Storage dalam
   [kontrak database](./docs/DATABASE_SCHEMA.md).
3. **Siapkan kredensial admin.** Jalankan `bun run hash:admin-password` secara
   lokal dan masukkan kata sandi di prompt tersembunyi. Siapkan username admin
   dan secret acak minimal 32 byte untuk sesi, misalnya dengan
   `node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"`.
   Jangan masukkan kata sandi mentah ke Vercel; gunakan hanya hash Argon2id.
4. **Push repository ke GitHub.** Pastikan `.env.local` tidak ikut masuk commit.
   Jalankan `bun run lint`, `bun run test:backend`, dan `bun run build`.
5. **Import repository di Vercel.** Buat project baru, pilih repository dan
   branch, lalu pertahankan pengaturan dari `vercel.json`: `bun install
   --frozen-lockfile`, `bun run build`, output `dist`. Fungsi backend otomatis
   ditemukan dari folder `api/`; jangan mengubah output menjadi `api/` atau
   memasukkan source Function ke `public/`.
6. **Isi environment variables.** Di Vercel, buka **Project → Settings →
   Environment Variables**. Tambahkan nilai berikut untuk **Production**.
   Tandai dua nilai `VITE_` sebagai konfigurasi browser/build; sisanya hanya
   untuk runtime server:

   | Key | Nilai |
   | --- | --- |
   | `VITE_SUPABASE_URL` | Project URL; boleh tersedia di bundle browser |
   | `VITE_SUPABASE_PUBLISHABLE_KEY` | Publishable key; boleh tersedia di bundle browser |
   | `SUPABASE_URL` | Project URL untuk Function |
   | `SUPABASE_SECRET_KEY` | Secret key untuk Function saja |
   | `ADMIN_USERNAME` | Nama pengguna administrator |
   | `ADMIN_PASSWORD_HASH` | Hash Argon2id dari langkah 3 |
   | `SESSION_SECRET` | Secret acak minimal 32 byte dari langkah 3 |
   | `APP_ORIGIN` | Origin HTTPS produksi yang tepat |

   `SUPABASE_STORAGE_BUCKET=media-pdfs`,
   `MAX_PDF_SIZE_MB=100`, dan `SIGNED_PDF_URL_TTL_SECONDS=3600` dapat
   ditambahkan untuk mengubah nilai default yang diizinkan. Bucket aplikasi
   ditetapkan ke `media-pdfs`; batas ukuran tidak dapat melebihi 100 MiB dan
   masa URL bertanda tangan dibatasi sampai 3.600 detik.
7. **Pisahkan Preview.** Untuk Preview tepercaya, gunakan project Supabase,
   akun administrator, hash, dan `SESSION_SECRET` tersendiri. Jangan menyalin
   kredensial Production ke Preview yang menerima perubahan dari pull request
   tidak tepercaya. Vercel menyediakan `VERCEL_URL` untuk origin Preview;
   kode menggunakan hostname deployment itu untuk pemeriksaan origin. Untuk
   Production, Vercel memakai `VERCEL_PROJECT_PRODUCTION_URL` bila tersedia,
   atau `APP_ORIGIN` sebagai fallback. Pastikan nilainya sama persis dengan
   origin HTTPS situs.
8. **Deploy dan verifikasi.** Deploy, lalu buka domain yang Vercel berikan.
   Periksa `/api/health` dan `/api/health/supabase`,
   katalog publik, pembaca PDF, login admin, unggah PDF, perubahan tahap
   editorial, filter tahap dan jenis publikasi pada dashboard, serta tombol
   keluar. Verifikasi header respons dan pastikan route API tidak muncul
   sebagai berkas statis di `dist/`.
9. **Domain kustom (opsional).** Tambahkan domain di **Project → Settings →
   Domains**, selesaikan verifikasi DNS, ubah `APP_ORIGIN` menjadi origin
   domain tersebut, lalu redeploy agar cookie sesi Secure dan pemeriksaan
   same-origin menggunakan domain final.

Vercel dan situs harus memakai satu origin publik. Jangan aktifkan CORS yang
permisif. Migrasi workflow editorial versi `0008` pada workspace ini belum
diterapkan ke proyek Supabase; terapkan setelah memastikan proyek tujuan.

**Penting:** API dan situs harus tersedia pada origin yang sama. Pemeriksaan
Origin dan cookie sesi admin `HttpOnly` bergantung pada hal ini. Jangan
mengaktifkan CORS yang permisif. Jangan menjalankan migrasi terhadap proyek
produksi atau mengubah resource produksi tanpa persetujuan dan verifikasi target.

## Dokumentasi backend

- [Kontrak API](./docs/API_CONTRACT.md) — endpoint, autentikasi, unggahan PDF,
  dan format respons.
- [Kontrak database](./docs/DATABASE_SCHEMA.md) — tabel, migrasi, RLS, fungsi
  database, dan konfigurasi Storage.
- [Handoff design system](./docs/DESIGN_SYSTEM_HANDOFF.md) — referensi desain.
# mediamadrasahmaplus
# mediamadrasahmaplus
# mediamadrasahmaplus
# mediamadrasahmaplus
# mediamadrasahmaplus
# mediamadrasahmaplus
