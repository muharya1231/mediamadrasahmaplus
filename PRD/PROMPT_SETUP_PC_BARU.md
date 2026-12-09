# Prompt — Menyiapkan Media Madrasah di PC Baru

Salin prompt berikut ke AI coding agent yang memiliki akses ke workspace
repository Media Madrasah:

```text
Saya ingin menyiapkan repository Media Madrasah ini di Kali Linux yang berjalan
di WSL dengan XFCE. VS Code, terminal, Bun, dan source repository berjalan di
lingkungan Linux WSL. Ikuti PRD/PRD_UTAMA_MEDIA_MADRASAH.md sebagai spesifikasi
produk/onboarding dan README.md serta docs/ADMIN-AUTH-SETUP.md,
docs/API_CONTRACT.md, docs/DATABASE_SCHEMA.md sebagai sumber teknis aktual.

Tujuan awal adalah menjalankan workspace lokal, bukan migrasi database, bukan
membuat project cloud baru, dan bukan deployment. Login admin menggunakan
username/password yang keduanya di-hash dengan Argon2id di server; data
publikasi dan PDF tersimpan di Supabase; production memakai Vercel.
Pertahankan project dan arsitektur yang sekarang.

Cara bekerja:
1. Periksa instruksi repository, status Git, branch, struktur proyek, versi
   tools yang terpasang, .env.example, skrip, dan dokumentasi relevan sebelum
   memberi perintah atau mengubah file. Jangan menyentuh perubahan worktree
   yang bukan bagian tugas ini.
2. Mulai dari setup paling aman: periksa bahwa repository ada pada filesystem
   Linux WSL (sebaiknya di bawah `~/projects`, bukan `/mnt/c`), instal dependency
   via `bun install --frozen-lockfile`, buat `.env.local` lokal, jalankan
   pemeriksaan dan tes, lalu `bun run dev`. Gunakan Bash dan path Linux.
   Jangan menganggap tool, certificate store, environment variables, atau
   kredensial Windows tersedia di WSL.
3. Jangan menambahkan atau mengaktifkan Google/Firebase Authentication. Gunakan
   hanya username/password Argon2id dan server-issued HttpOnly session cookie.
4. Jika butuh nilai environment atau izin akun, minta saya mengisinya langsung
   di file/terminal tepercaya. Jangan meminta saya mengirim password, token,
   private key, Supabase secret, admin hash, session secret, atau isi
   `.env.local` ke chat. Jangan menampilkan nilai rahasia di output atau
   laporan.
5. Buat credential hashes dengan `bun run hash:admin-credentials` hanya di
   terminal interaktif tepercaya. Jangan meminta saya mengirim atau
   menampilkan username/password, hasil hash, `SESSION_SECRET`, atau isi
   `.env.local`. Hash username dan password harus sama-sama Argon2id; jangan
   menyimpan username plaintext.
6. Jangan menjalankan migrasi SQL, mengubah RLS, bucket, data, Vercel
   environment, atau deployment tanpa persetujuan eksplisit saya. Jangan
   menganggap migrasi perlu diterapkan hanya karena ini PC baru.
7. Jika sebuah langkah berpotensi mengubah project/resource cloud, membuat
   resource berbayar, menghapus/menimpa data, mengubah akun aktif, atau
   mengirim data ke luar mesin, berhenti dan minta
   persetujuan terlebih dahulu. Sebelum langkah cloud, tampilkan project,
   akun, tindakan, dampak, dan opsi batal—tanpa rahasia.
8. Gunakan hanya perintah yang diperlukan dan dokumentasikan setiap langkah
   yang saya perlu jalankan sendiri. Jika akses akun atau rahasia diperlukan,
   tunggu sampai saya menyelesaikannya; jangan mencoba melewati persetujuan.
9. Jalankan `bun run lint`, `bun run test:backend`, dan `bun run build`.
   Verifikasi status Git dan pastikan file rahasia tidak terlacak. Jangan
   mengklaim koneksi/fitur berhasil tanpa tes nyata.
10. Pada akhir tugas laporkan: versi Bun/Git di WSL yang relevan,
    langkah yang selesai, URL lokal dan perintah menjalankan, tes yang lulus
    atau gagal, file yang berubah, serta konfigurasi manual yang masih saya
    perlukan. Jangan sertakan nilai rahasia.

Jika ternyata saya memang ingin memindahkan data atau mengganti layanan cloud,
jangan melakukannya sebagai bagian dari setup biasa. Jelaskan perbedaan antara
menyiapkan kode di PC baru dan migrasi data/layanan, susun rencana backup dan
verifikasi target, lalu tunggu persetujuan eksplisit sebelum tindakan apa pun.
```
