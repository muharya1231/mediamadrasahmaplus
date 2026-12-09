# Menyiapkan login administrator

Media Madrasah menyediakan dua peran:

- **Superadmin** adalah akun root tunggal dari `ADMIN_USERNAME_HASH` dan
  `ADMIN_PASSWORD_HASH`. Akun ini dapat mengelola publikasi sekaligus membuat,
  menonaktifkan/mengaktifkan, dan mengatur ulang password admin biasa.
- **Admin** adalah akun yang dibuat superadmin melalui `/admin/accounts`.
  Admin dapat mengelola publikasi dan unggahan, tetapi tidak dapat mengakses
  endpoint atau halaman pengelolaan akun.

Semua otorisasi diperiksa di backend. Menyembunyikan navigasi di React hanya
untuk UX dan bukan batas keamanan.

## Kredensial superadmin

Jalankan di terminal lokal yang tepercaya:

```bash
bun run hash:admin-credentials
```

Masukkan username dan password pada prompt tersembunyi, lalu konfirmasi
password. Simpan output `ADMIN_USERNAME_HASH` dan `ADMIN_PASSWORD_HASH` secara
aman ke environment server. Script tidak mencetak nilai aslinya.

Hash memakai Argon2id dengan salt acak. Karena itu setiap pembuatan hash
menghasilkan string berbeda. Untuk mengganti password superadmin saja,
`bun run hash:admin-password` tetap tersedia. Untuk mengganti username,
generate ulang `ADMIN_USERNAME_HASH` dengan `bun run hash:admin-credentials`.
Username tetap dikirim oleh browser ke server saat login melalui HTTPS; hash
melindunginya dari penyimpanan plaintext di environment, tetapi bukan metode
untuk menyembunyikan username dari orang yang mengetiknya.

Untuk `.env.local`, escape setiap karakter `$` pada kedua hash sebagai `\$`
di dalam nilai yang dikutip agar parsing environment Vite tidak menganggapnya
sebagai interpolasi. Simpan hash tanpa escape pada Vercel Environment
Variables. Jangan commit `.env.local`, hash, username plaintext, atau password.

## Akun admin biasa dan kunci akun

Superadmin membuat akun di **Panel Admin → Kelola Akun Admin**. Username dan
password baru dikirim ke API same-origin; server membuat hash Argon2id untuk
keduanya. Password minimal 12 karakter. Username di database hanya tersimpan
sebagai hash Argon2id, HMAC untuk lookup, dan ciphertext AES-256-GCM agar
superadmin dapat melihat nama akun tanpa menyimpan username plaintext.

Atur `ADMIN_ACCOUNTS_SECRET` sebagai secret server-only berupa 32 byte acak
dalam base64url. Contoh pembuatan nilai (salin hasil langsung ke penyimpanan
secret lokal atau deployment tepercaya; jangan kirim ke chat):

```bash
node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
```

Jangan hilangkan atau rotasi `ADMIN_ACCOUNTS_SECRET` setelah akun dibuat:
tanpanya backend tidak dapat mencari atau mendekripsi username akun. Rotasi
membutuhkan migrasi data yang menghitung ulang HMAC dan mengenkripsi ulang
username. `ADMIN_ACCOUNTS_SECRET` tidak memakai prefix `VITE_`.

Superadmin dapat mengaktifkan/nonaktifkan akun dan mereset password. Perubahan
status atau password mencabut seluruh sesi akun tersebut. Akun dinonaktifkan,
bukan dihapus. Superadmin tidak dapat membuat role superadmin kedua; root tetap
dikelola melalui environment server.

## Variabel server

| Variabel | Tujuan |
|---|---|
| `ADMIN_USERNAME_HASH` | Hash Argon2id username superadmin root |
| `ADMIN_PASSWORD_HASH` | Hash Argon2id password superadmin root |
| `SESSION_SECRET` | Secret acak minimal 32 byte untuk menandatangani sesi |
| `ADMIN_ACCOUNTS_SECRET` | Secret base64url 32 byte untuk lookup/enkripsi username admin biasa |
| `APP_ORIGIN` | Origin persis situs/API, misalnya `http://localhost:3000` saat lokal |

Selain itu, backend memerlukan konfigurasi server Supabase sesuai
[`API_CONTRACT.md`](./API_CONTRACT.md). `ADMIN_ACCOUNTS_SECRET` dapat belum
disetel jika hanya memakai root superadmin, tetapi wajib untuk login atau
pengelolaan akun admin biasa.

## Alur login dan perlindungan

- `POST /api/admin/auth/login` memeriksa root superadmin terlebih dahulu, lalu
  mencari admin biasa memakai HMAC username dan memverifikasi hash Argon2id.
- Pesan kegagalan username maupun password sama agar tidak mengungkap
  kredensial mana yang salah.
- Rate limit login disimpan secara persisten di Supabase: maksimum lima
  kegagalan per username dalam jendela 15 menit.
- Cookie bernama `mm_admin_session` memiliki atribut HttpOnly, SameSite=Strict,
  dan Path=/; production menambahkan Secure. Masa sesi delapan jam.
- Mutasi admin memerlukan Origin yang sama dengan `APP_ORIGIN`. Semua endpoint
  admin memverifikasi sesi dan role pada server.
- Endpoint akun admin hanya menerima sesi superadmin. Admin biasa ditolak
  dengan `403`, termasuk jika memanggil API secara langsung.
- Sesi admin biasa diverifikasi terhadap status akun dan `session_version` di
  database pada setiap request; status nonaktif atau reset password langsung
  mencabut sesi lama.
- Mengubah hash root tidak membatalkan sesi superadmin yang sudah terbit.
  Untuk membatalkan sesi superadmin, rotasi `SESSION_SECRET`; ini juga
  mengeluarkan seluruh superadmin dari sesi aktif.

## Migrasi database

Migrasi akun adalah `supabase/migrations/0009_admin_accounts.sql`. Migrasi ini
membuat tabel dengan RLS aktif, menolak akses browser, dan memberi server
`service_role` hanya izin baca/tambah/ubah. Tinjau target dan dampaknya sebelum
menerapkan SQL. Jangan menjalankan migrasi terhadap Supabase produksi tanpa
persetujuan eksplisit pemilik.

Untuk Vercel, atur hash dan secret hanya pada **Project → Settings →
Environment Variables** pada environment yang tepat. Tambahkan
`ADMIN_ACCOUNTS_SECRET` pada lingkungan yang akan membuat dan memakai akun
admin biasa. Setelah mengganti variable Vercel, redeploy agar Function memakai
konfigurasi baru. Jangan melakukan deployment atau perubahan resource
production tanpa persetujuan pemilik.
