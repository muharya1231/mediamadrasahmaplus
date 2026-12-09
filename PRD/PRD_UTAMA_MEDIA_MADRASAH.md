# PRD Utama — Media Madrasah

- **Status:** Spesifikasi produk dan onboarding aktif
- **Produk:** Platform publikasi digital karya santri dan arsip majalah
- **Bahasa antarmuka:** Indonesia
- **Slogan:** Membaca Dan Berkarya

Dokumen ini menggantikan PRD desain, backend, frontend, redesign, dan setup PC
yang terpisah. Untuk detail implementasi yang harus selalu mengikuti kode,
gunakan [README](../README.md), [kontrak API](../docs/API_CONTRACT.md),
[kontrak database](../docs/DATABASE_SCHEMA.md), dan
[panduan login admin](../docs/ADMIN-AUTH-SETUP.md). Jika ada perbedaan,
implementasi serta dokumentasi teknis tersebut menjadi sumber perilaku aktual.

## 1. Tujuan dan batas produk

Media Madrasah mempublikasikan karya tulis santri dan arsip edisi majalah
dalam satu situs responsif. Pengunjung dapat menemukan dan membaca publikasi
yang telah diterbitkan. Administrator dapat mengelola metadata dan berkas
melalui panel redaksi.

### Sasaran

- Menyajikan karya dan majalah terbit dalam katalog yang mudah dijelajahi.
- Menjaga PDF tetap privat dan hanya memberi akses melalui alur server.
- Menyediakan proses editorial dan pengelolaan publikasi yang aman.
- Membuat pengembangan lokal dapat disiapkan kembali di PC baru tanpa
memindahkan atau mengubah layanan cloud yang sudah ada.

### Di luar cakupan setup rutin

- Membuat atau mengganti proyek Supabase, Firebase, Google Cloud, atau Vercel.
- Memindahkan data publikasi atau berkas PDF.
- Mengubah IAM, RLS, Storage, database production, atau domain.
- Menjalankan migrasi ulang pada proyek Supabase yang sudah digunakan.
- Melakukan deployment production tanpa persetujuan eksplisit pemilik.

## 2. Pengguna dan kebutuhan

| Pengguna | Kebutuhan |
|---|---|
| Pengunjung | Menemukan karya/majalah yang terbit, membaca deskripsi, dan membuka PDF. |
| Administrator redaksi | Masuk dengan username/password, mengelola metadata dan tahap editorial, serta mengunggah PDF. |
| Pengelola proyek | Menyiapkan environment, menjaga kredensial, dan memverifikasi rilis tanpa membocorkan rahasia. |

## 3. Ruang lingkup halaman

| Route | Kebutuhan |
|---|---|
| `/` | Beranda, identitas, tujuan, dan navigasi ke katalog. |
| `/about` | Informasi Media Madrasah tanpa fakta organisasi yang tidak diberikan pemilik. |
| `/karya` | Katalog karya berstatus `published`. |
| `/karya/:slug` | Detail karya dan akses baca PDF. |
| `/majalah` | Arsip edisi majalah terbit. |
| `/majalah/:slug` | Detail edisi dan akses baca PDF. |
| `/admin` | Login admin atau pengalihan jika sesi masih aktif. |
| `/admin/dashboard` | Ikhtisar publikasi dan alur editorial. |
| `/admin/accounts` | Superadmin mengelola akun admin biasa. |
| `/admin/publications` | Daftar, pencarian/filter, dan pengelolaan publikasi. |
| `/admin/publications/new` | Form metadata dan unggah PDF. |
| `/admin/publications/:id/edit` | Ubah metadata/tahap/status atau hapus publikasi. |

Route admin harus dilindungi di server. Guard di React hanya untuk UX dan tidak
boleh dianggap sebagai kontrol otorisasi.

## 4. Kebutuhan fungsional

### Katalog dan pembacaan

- Hanya publikasi `published` yang terlihat untuk publik.
- Karya dan edisi majalah dibedakan menurut tipe publikasi.
- Katalog, detail, loading, empty, dan error state harus menyampaikan keadaan
  sebenarnya dari API; jangan mengganti kegagalan dengan data contoh.
- PDF tersedia melalui signed URL sementara setelah server memeriksa status
  publikasi. Jangan membuat bucket publik.

### Panel redaksi

- Sistem memiliki satu superadmin root dan akun admin biasa.
- Superadmin root dikonfigurasi dengan hash username dan password Argon2id
  terpisah; superadmin dapat membuat, mengaktifkan/nonaktifkan, dan mereset
  password admin biasa.
- Akun admin biasa hanya dapat mengelola publikasi dan unggahan. Otorisasi
  pengelolaan akun selalu diperiksa di backend.
- Username dan password akun admin biasa diverifikasi menggunakan Argon2id.
  Username dienkripsi untuk ditampilkan di daftar akun; database tidak
  menyimpan username plaintext.
- Login berhasil menerbitkan cookie sesi HttpOnly; logout mengakhirinya.
- Admin dapat meninjau, mengedit metadata/tahap publikasi, menerbitkan, dan
  menghapus publikasi sesuai kontrak API.
- Login gagal harus menggunakan pesan umum dan dibatasi rate limit persisten.

### Unggah PDF

- Browser meminta upload intent dan signed upload token dari backend.
- Browser mengirim PDF langsung ke Supabase Storage; bytes PDF tidak boleh
  diproxy melalui Vercel Function.
- Backend memvalidasi metadata, ukuran, MIME, objek, dan signature `%PDF-`
  sebelum membuat publikasi.
- Bucket `media-pdfs` harus privat; batas aplikasi dan bucket adalah 100 MiB.

## 5. Brand, visual, dan aksesibilitas

- Arah visual: editorial minimalism, publikasi modern, tipografi premium, dan
  whitespace yang terukur.
- Pertahankan logo Media Madrasah dan warna merah brand. Gunakan latar netral
  hangat serta kontras teks yang kuat.
- Batasi sistem tipografi pada dua keluarga yang saling melengkapi; ikuti
  keputusan desain yang sudah ada, jangan mengganti font atau warna tanpa alasan.
- Tata letak harus responsif untuk ponsel, tablet, dan desktop.
- Gunakan label yang terlihat, navigasi keyboard, fokus yang jelas, target
  sentuh memadai, dan pesan error di dekat konteksnya.
- Animasi hanya bila membantu pemahaman; hormati `prefers-reduced-motion`.
- Jangan mengarang statistik, testimoni, karya, atau fakta organisasi.

## 6. Arsitektur dan kontrak teknis

- **Frontend:** React, TypeScript, Vite, Tailwind CSS, React Router.
- **Backend:** TypeScript Vercel Functions di `api/`; server standalone Bun
  untuk pengembangan lokal.
- **Database/berkas:** Supabase PostgreSQL dan Storage privat.
- **Package manager:** Bun; pertahankan `bun.lock` dan gunakan frozen lockfile
  saat instalasi rutin.
- **Autentikasi admin:** username/password Argon2id, cookie HttpOnly,
  pemeriksaan same-origin untuk mutasi, dan rate limit berbasis database.
- **Firebase/Google Auth:** tidak digunakan oleh jalur login admin.

Nama endpoint, bentuk request/response, tabel, enum, kebijakan akses, dan
migrasi yang sah ditentukan oleh
[API Contract](../docs/API_CONTRACT.md) dan
[Database Schema](../docs/DATABASE_SCHEMA.md), bukan oleh salinan spek lama.
Backend dan frontend tetap mengikuti batas file serta ownership dalam
[instruksi proyek](../AGENTS.md).

## 7. Environment dan perlindungan rahasia

| Variabel | Lingkup | Ketentuan |
|---|---|---|
| `VITE_SUPABASE_URL` | Browser/build | URL proyek Supabase. |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Browser/build | Publishable key, bukan server secret. |
| `SUPABASE_URL` | Server | URL proyek Supabase untuk API. |
| `SUPABASE_SECRET_KEY` | Server saja | Secret/service-role key; tidak boleh memakai prefix `VITE_`. |
| `ADMIN_USERNAME_HASH` | Server saja | Hash Argon2id username admin. |
| `ADMIN_PASSWORD_HASH` | Server saja | Hash Argon2id password admin. |
| `SESSION_SECRET` | Server saja | Nilai acak minimal 32 byte. |
| `ADMIN_ACCOUNTS_SECRET` | Server saja | Secret base64url 32 byte untuk lookup/enkripsi username admin biasa; wajib untuk fitur akun. |
| `APP_ORIGIN` | Server | Origin persis situs/API, termasuk origin lokal. |

- Buat hash melalui `bun run hash:admin-credentials` pada terminal interaktif
  tepercaya. Jangan meminta atau mengirim username, password, hash, token,
  session secret, atau isi `.env.local` melalui chat.
- Simpan kredensial server di `.env.local` yang diabaikan Git atau environment
  Vercel. Escape `$` pada hash dalam `.env.local` sesuai
  [panduan login admin](../docs/ADMIN-AUTH-SETUP.md); pada Vercel masukkan hash
  tanpa escape.
- Pisahkan environment Development, Preview, dan Production. Jangan menyalin
  secret production ke browser atau preview yang tidak tepercaya.
- Jangan menaruh secret di frontend, log, screenshot, dokumentasi, commit, atau
  hasil build.

## 8. Menyiapkan workspace baru di Kali Linux WSL

### Lingkungan

- Gunakan Kali Linux di WSL dengan XFCE dan VS Code yang berjalan di WSL.
- Clone repository pada filesystem Linux, misalnya `~/projects/`, bukan
  `/mnt/c/...`, agar instalasi dependency dan file watcher bekerja di WSL.
- Gunakan Bash dan tool Linux; konfigurasi, PATH, sertifikat, serta kredensial
  Windows tidak otomatis tersedia di WSL.
- Data dan PDF tetap berada pada proyek Supabase yang sudah disetujui. PC baru
  hanya menerima source dan konfigurasi lokal yang diperlukan.

### Langkah onboarding

1. Periksa instruksi repo, branch, status Git, dan versi Bun/Git.
2. Clone repository resmi ke filesystem WSL dan masuk ke root repository.
3. Pasang dependency tanpa mengubah lockfile:

   ```bash
   bun install --frozen-lockfile
   ```

4. Buat environment lokal dan isi nilainya sendiri melalui kanal rahasia:

   ```bash
   cp .env.example .env.local
   bun run hash:admin-credentials
   ```

   Atur `APP_ORIGIN=http://localhost:3000`. Jangan salin file credential dari
   PC lama atau menampilkan rahasia ke AI/terminal yang direkam.
5. Jalankan pemeriksaan, lalu mulai aplikasi:

   ```bash
   bun run lint
   bun run test:backend
   bun run build
   bun run dev
   ```

6. Buka `http://localhost:3000`; Vite meneruskan `/api` ke standalone backend
   lokal pada port 3001. Periksa `/api/health` dan, bila environment server
   tersedia, `/api/health/supabase`.
7. Pastikan `.env.local` tidak terlacak Git. Laporkan versi tool, tes, error,
   dan langkah manual yang tersisa tanpa menyertakan nilai rahasia.

PC baru tidak memerlukan Firebase CLI, Google Cloud CLI, proyek cloud baru,
migrasi, perubahan bucket, atau deployment. Jangan jalankan migrasi pada
Supabase existing hanya untuk onboarding. Untuk project baru atau migrasi data,
buat rencana backup dan pemulihan, verifikasi target, lalu tunggu persetujuan
eksplisit sebelum perubahan.

## 9. Kriteria penerimaan

- Semua route publik dan admin bekerja pada refresh/deep link.
- Publik hanya dapat melihat metadata publikasi yang sudah terbit.
- Semua endpoint admin memeriksa sesi di server; mutasi memeriksa Origin.
- Username dan password diverifikasi dengan Argon2id; kegagalan login dibatasi
  secara persisten.
- PDF disimpan privat, upload langsung memakai signed token, dan validasi file
  dijalankan di server.
- Tidak ada rahasia atau kredensial plaintext di bundle, log, Git, atau laporan.
- UI berfungsi di mobile/desktop, memiliki loading/empty/error state, dan dapat
  digunakan dengan keyboard.
- `bun run lint`, `bun run test:backend`, dan `bun run build` lulus untuk
  perubahan yang relevan.
- Setup lokal tidak mengubah Supabase, Vercel, Firebase, Google Cloud, atau
  akun yang sudah ada.
- Deployment production dan operasi cloud hanya dilakukan setelah persetujuan
  eksplisit pemilik.

## 10. Prompt onboarding dan sumber informasi

Prompt siap salin untuk meminta agen memandu langkah PC baru tersedia di
[PROMPT_SETUP_PC_BARU.md](./PROMPT_SETUP_PC_BARU.md).

Untuk konfigurasi runtime, lihat [README](../README.md); untuk API dan database,
lihat [API Contract](../docs/API_CONTRACT.md) serta
[Database Schema](../docs/DATABASE_SCHEMA.md). Untuk status environment,
migrasi, dan deployment, verifikasi kondisi aktual; dokumen ini tidak
menggantikan hasil pemeriksaan sistem atau persetujuan pemilik.
