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

Kebutuhan produk, keamanan, dan panduan onboarding PC baru dirangkum dalam
[PRD utama](./PRD/PRD_UTAMA_MEDIA_MADRASAH.md). Prompt setup WSL siap salin ada
di [PRD/PROMPT_SETUP_PC_BARU.md](./PRD/PROMPT_SETUP_PC_BARU.md).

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
   Untuk pengelolaan akun admin biasa, isi `ADMIN_ACCOUNTS_SECRET` dengan 32
   byte acak dalam base64url.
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
   `bun run dev` menunggu API siap dan otomatis mengarahkan proxy ke
   `DEV_API_PORT`. `DEV_API_PROXY_TARGET` hanya diperlukan untuk override proxy;
   `API_PROXY_TARGET` berlaku saat menjalankan Vite secara langsung.
   Jika port 3000 atau 3001 sudah dipakai, hentikan instance dev lain atau set
   `DEV_WEB_PORT` dan `DEV_API_PORT` ke port kosong yang berbeda. Untuk port web
   alternatif, sesuaikan `APP_ORIGIN` dengan origin frontend. Launcher akan
   berhenti dengan pesan konflik port dan tidak memindahkan Vite ke port acak.

Data publikasi dimuat dari API dan database, bukan dari data contoh lokal.
Konfigurasikan Supabase agar katalog dan fitur admin dapat digunakan.

### Menyiapkan akun admin

Superadmin root yang sudah ada tetap dikonfigurasi lewat environment. Hash
Argon2id untuk username dan password superadmin dibuat dengan input tersembunyi:

```bash
bun run hash:admin-credentials
```

Salin hasil `ADMIN_USERNAME_HASH` dan `ADMIN_PASSWORD_HASH` ke environment
server. Hash dibuat terpisah memakai Argon2id dan salt acak. Superadmin dapat
membuat serta mengelola akun admin biasa dari `/admin/accounts`; server
meng-hash username dan password admin dengan Argon2id sebelum menyimpannya.
Username admin terenkripsi agar dapat ditampilkan kembali hanya kepada
superadmin. Untuk mengganti password superadmin saja,
`bun run hash:admin-password` tetap tersedia. Jangan simpan kredensial asli
atau hash di frontend, log, maupun Git. Untuk `.env.local`, escape setiap
karakter `$` pada kedua hash superadmin sebagai `\$` di dalam nilai yang
dikutip; masukkan hash tanpa escape pada Vercel. `ADMIN_ACCOUNTS_SECRET`
adalah rahasia server-only 32 byte base64url untuk indeks dan enkripsi username
akun admin biasa; pertahankan nilainya karena akun yang sudah dibuat tidak bisa
ditemukan/dibaca tanpa kunci tersebut. Lihat
[panduan login admin](./docs/ADMIN-AUTH-SETUP.md) untuk rotasi kredensial dan
konfigurasi lokal/Vercel.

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

Pisahkan nilai `.env.local` ke dalam kelompok-kelompok berikut. Vite menyediakan
variabel berawalan `VITE_` ke kode browser; perlakukan nilainya sebagai publik
meskipun tidak setiap nilai pasti dipakai dalam bundle akhir.

| Kategori | Variabel | Aturan |
| --- | --- | --- |
| Publik — browser/build | `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY` | Vite memasukkan nilai `VITE_` ke kode browser. Publishable key memang untuk publik; lindungi data dengan RLS. |
| Rahasia — server saja | `SUPABASE_SECRET_KEY`, `ADMIN_USERNAME_HASH`, `ADMIN_PASSWORD_HASH`, `SESSION_SECRET`, `ADMIN_ACCOUNTS_SECRET` | Hanya server. Jangan beri awalan `VITE_`, jangan masukkan ke frontend, log, atau Git. Secret Supabase memiliki hak server dan dapat melewati RLS. |
| Konfigurasi server — bukan rahasia/publik browser | `SUPABASE_URL`, `APP_ORIGIN` | Bukan kredensial dan tidak perlu masuk bundle. Tetap tanpa awalan `VITE_`; API memerlukannya. |
| Lokal — opsional | `DEV_API_PROXY_TARGET`, `API_PROXY_TARGET`, `DEV_WEB_PORT`, `DEV_API_PORT` | Hanya untuk pengembangan lokal. Umumnya tidak perlu dicantumkan karena tersedia default. |

`SUPABASE_STORAGE_BUCKET`, `MAX_PDF_SIZE_MB`, dan
`SIGNED_PDF_URL_TTL_SECONDS` bersifat opsional dan memiliki default aplikasi;
hapus dari `.env.local` kecuali memang ingin override.

`VITE_SUPABASE_URL` dan `SUPABASE_URL` biasanya berisi URL proyek yang sama,
tetapi yang pertama masuk ke browser sedangkan yang kedua dipakai API server.
`ADMIN_ACCOUNTS_SECRET` diperlukan untuk mengelola akun admin biasa dan harus
tetap sama di deployment yang menggunakan database akun yang sama.

`[.env.example](./.env.example)` berisi placeholder yang aman untuk Git.
Simpan nilai lokal di `.env.local`, yang dikecualikan dari Git; jangan salin
secret nyata ke contoh tersebut. Login admin memakai username/password yang
keduanya diverifikasi dengan Argon2id serta sesi HttpOnly yang dikeluarkan
server. Superadmin root berasal dari environment; admin biasa dikelola di
database dan tidak dapat mengakses endpoint pengelolaan akun.

Jika `.env.local` lama masih memiliki `VITE_FIREBASE_*`,
`FIREBASE_LOCAL_AUTH`, atau `FIREBASE_PROJECT_ID`, itu adalah konfigurasi
warisan dan tidak dipakai oleh kode aplikasi saat ini. Nilai `VITE_FIREBASE_*`
bersifat publik jika dipertahankan, tetapi tidak diperlukan untuk login admin;
hapus setelah memastikan tidak dipakai tooling terpisah.

### Kode backend dan konfigurasi browser

Vercel membangun berkas di `api/` sebagai Functions di sisi server; source API
tidak disalin ke direktori statis `dist/`. Browser tetap dapat melihat route,
permintaan, dan respons API yang memang dipakai situs—route tersebut tidak
dapat disembunyikan—tetapi tidak menerima source Function, server secret, hash
kata sandi, cookie sesi, atau signed upload token kecuali token sementara yang
diberikan khusus untuk satu unggahan. Aplikasi tidak memerlukan Firebase
Authentication atau Google OAuth untuk login admin.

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
   publishable key, serta secret key server. Pastikan bucket `media-pdfs`
   privat, batas unggah proyek minimal 100 MiB, serta RLS, grants, dan Storage
   sesuai [kontrak database](./docs/DATABASE_SCHEMA.md). Jangan tempel secret
   server ke terminal yang direkam, browser code, atau Git.
2. **Verifikasi migrasi.** Untuk proyek Supabase yang sebelumnya disiapkan
   bersama workspace ini, migrasi `0001`–`0009` sudah diterapkan dan diverifikasi.
   Untuk proyek baru, periksa skema aktual lalu jalankan hanya migrasi yang
   belum ada, berurutan dari `supabase/migrations/` melalui SQL Editor. Jangan
   menjalankan ulang migrasi yang sudah diterapkan. Riwayat migrasi SQL lokal
   belum dibaseline ke format timestamp Supabase CLI; jangan gunakan
   `supabase db push` terhadap proyek tersebut tanpa membaseline dan meninjau
   riwayatnya terlebih dahulu. Pastikan target proyek benar sebelum menjalankan
   SQL; jangan mengubah database produksi tanpa persetujuan.
3. **Siapkan kredensial superadmin.** Jalankan `bun run hash:admin-credentials`
   secara lokal. Masukkan username dan password pada prompt tersembunyi;
   salin hanya kedua hash yang dihasilkan. Buat secret sesi acak minimal 32
   byte dan `ADMIN_ACCOUNTS_SECRET` acak 32 byte base64url:

   ```bash
   node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
   ```

   Untuk `SESSION_SECRET`, buat nilai terpisah (contoh 48 byte):

   ```bash
   node -e "console.log(require('node:crypto').randomBytes(48).toString('base64url'))"
   ```

   Jangan masukkan kata sandi mentah ke Vercel; gunakan hanya hash Argon2id.
   Jangan gunakan ulang `SESSION_SECRET` atau `ADMIN_ACCOUNTS_SECRET` lintas
   environment. `ADMIN_ACCOUNTS_SECRET` harus tetap sama untuk semua deployment
   yang sengaja memakai database akun yang sama.
4. **Verifikasi kode sebelum menghubungkan Vercel.** Pastikan `.env.local`,
   kredensial, dan file rahasia tidak masuk Git. Jalankan `bun run lint`,
   `bun run test:backend`, dan `bun run build`; pastikan CI GitHub lulus.
5. **Import repository.** Di Vercel, pilih repository dan set **Root Directory**
   ke root repository. Pertahankan konfigurasi `vercel.json`: preset Vite,
   `bun install --frozen-lockfile`, `bun run build`, dan output `dist`. Jangan
   mengubah output menjadi `api/` atau menaruh source Function di `public/`.
   Bun di sini hanya package manager; jangan tambahkan `bunVersion` karena itu
   mengubah runtime Functions. Gunakan Node.js 26.x (default Vercel saat ini)
   dan pastikan build log menunjukkan versi Node yang diharapkan ([versi Node
   Vercel](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)).
   Vercel otomatis membuat Function dari endpoint di `api/`; pertahankan
   pengaturan build dalam [`vercel.json`](https://vercel.com/docs/project-configuration/vercel-json).
6. **Perhatikan deployment pertama.** Deployment pertama project Vercel selalu
   bertipe **Production**, sekalipun repository di-import dari branch lain.
   Isi environment Production yang benar sebelum menekan **Deploy** pada wizard
   import. Jika perlu menguji tanpa menyentuh data produksi, gunakan project
   Vercel dan project Supabase staging yang terpisah; jangan menganggap deploy
   pertama sebagai Preview ([dokumentasi deployment pertama](https://vercel.com/docs/deployments/environments#first-deployment)).
7. **Isi environment Production.** Buka **Project → Settings → Environment
   Variables** dan tambahkan nilai sebelum build/deploy. Pisahkan scope
   **Production** dan **Preview**; hanya dua nilai di kelompok publik boleh
   dikirim ke browser:

   **Publik — browser/build (bukan rahasia):**

   | Key | Nilai |
   | --- | --- |
   | `VITE_SUPABASE_URL` | Project URL; akan tersedia di bundle browser |
   | `VITE_SUPABASE_PUBLISHABLE_KEY` | Publishable key; akan tersedia di bundle browser |

   **Rahasia — server saja:**

   | Key | Nilai |
   | --- | --- |
   | `SUPABASE_SECRET_KEY` | Secret key Supabase untuk Function |
   | `ADMIN_USERNAME_HASH` | Hash Argon2id username dari langkah 3 |
   | `ADMIN_PASSWORD_HASH` | Hash Argon2id password dari langkah 3 |
   | `SESSION_SECRET` | Secret acak minimal 32 byte dari langkah 3 |
   | `ADMIN_ACCOUNTS_SECRET` | Secret base64url 32 byte dari langkah 3 |

   **Konfigurasi server — bukan secret, tetap server-only:**

   | Key | Nilai |
   | --- | --- |
   | `SUPABASE_URL` | Project URL untuk Function |
   | `APP_ORIGIN` | Origin HTTPS produksi yang tepat, tanpa path atau trailing slash |

   Jangan menaruh hash, secret server, atau password mentah pada variabel
   berawalan `VITE_`. `SUPABASE_STORAGE_BUCKET=media-pdfs`,
   `MAX_PDF_SIZE_MB=100`, dan `SIGNED_PDF_URL_TTL_SECONDS=3600` opsional karena
   sama dengan default aplikasi; tidak perlu dibuat di Vercel kecuali ingin
   override yang didukung.
8. **Amankan Preview dan Git.** Tambahkan variabel Preview secara terpisah.
   Arahkan Preview ke project Supabase staging dengan bucket dan migrasi yang
   sesuai; gunakan akun, hash, `SESSION_SECRET`, dan `ADMIN_ACCOUNTS_SECRET`
   tersendiri. Jangan berikan kredensial Production ke Preview yang menjalankan
   branch atau pull request yang tidak tepercaya. Lindungi production branch,
   wajibkan CI lulus, dan batasi siapa yang boleh menggabungkan perubahan.
   Perubahan environment variables baru berlaku setelah deployment baru.
9. **Periksa origin dan region.** Pada Preview, server memakai `VERCEL_URL`
   otomatis sebagai origin. Pada Production, `APP_ORIGIN` yang disetel secara
   eksplisit diutamakan; bila tidak ada, kode memakai
   `VERCEL_PROJECT_PRODUCTION_URL`. Pastikan origin adalah HTTPS persis tanpa
   path atau trailing slash dan sama dengan origin situs yang digunakan browser.
   Tempatkan Functions sedekat mungkin dengan region Supabase setelah memeriksa
   lokasi database. Situs dan API harus satu origin; jangan aktifkan CORS
   permisif.
10. **Deploy dan smoke test.** Periksa build/deployment log dan lakukan
    verifikasi berikut pada URL deployment:
    - `/api/health` dan `/api/health/supabase` merespons sesuai kontrak; tidak
      mengembalikan konfigurasi atau secret.
    - Muat root, refresh route React langsung, katalog publik, pencarian/filter,
      dan pembaca PDF. Pastikan URL berkas tetap bertanda tangan dan sementara.
    - Di Preview, uji login superadmin, daftar dan pengelolaan akun admin,
      penolakan akses admin biasa ke endpoint superadmin, logout, serta invalidasi
      sesi setelah akun dinonaktifkan.
    - Di Preview, uji unggah PDF melalui signed upload langsung ke bucket
      privat, penyelesaian intent, dan alur editorial. Jangan menguji unggah
      dengan data sensitif atau membuat akun uji di Production tanpa persetujuan.
    - Periksa cookie sesi (`HttpOnly`, `Secure` di HTTPS, dan atribut SameSite),
      header keamanan, console, dan Function logs. Pastikan tidak ada secret,
      hash, token upload, atau URL bertanda tangan yang tercetak di log.
    - Pastikan build mengeluarkan frontend ke `dist/` dan API tetap dilayani
      sebagai Functions, bukan berkas statis.
11. **Domain dan rollback.** Setelah smoke test, tambahkan domain di
    **Project → Settings → Domains**, selesaikan DNS, set `APP_ORIGIN` ke origin
    HTTPS final, lalu redeploy. Jika perlu rollback, arahkan kembali ke
    deployment Vercel yang sebelumnya sehat. Database migration tidak otomatis
    dibatalkan; jaga kompatibilitas kode dengan skema dan lakukan perubahan
    database secara maju melalui migration yang ditinjau.

Persiapan ini belum menautkan repository ke project Vercel, menambahkan
environment variables, atau melakukan deployment. `.vercel/` tetap diabaikan
Git; jangan commit file konfigurasi lokal yang memuat identitas project.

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
# mediamadrasahmaplus
