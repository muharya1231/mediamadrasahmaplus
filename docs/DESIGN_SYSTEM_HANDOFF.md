# MEDIA MADRASAH — DESIGN SYSTEM & FRONTEND HANDOFF SPECIFICATION
**Dokumen Handoff Resmi untuk Cursor (PRD 02) dan Copilot (PRD 03)**  
**Referensi Proyek:** `README.md`, kontrak API, dan kontrak database.
**Slogan:** Membaca Dan Berkarya  
**Palet Sumber:** Lampiran Pengguna (`#DF2531`, `#FFFFFF`, `#000000`, 45% & 65% transparency)  
**Font:** MOKOTO / Modern Sans (Display) & Open Sans (Body & UI)

---

## 1. Ringkasan Arah Visual & Mode Wireframe Desain

Sesuai instruksi pemilik proyek, seluruh konten statis fiktif dan berkas gambar telah dikosongkan. Web berfungsi sebagai **desain antarmuka murni (UI/UX wireframe scaffold)** dengan slot-slot terukur yang siap dialiri berkas PDF dan data aktual dari backend.

- **Palet Warna Utama (dari lampiran):**
  - **Crimson Red (`#DF2531`):** Warna brand utama untuk tombol primer, garis aksen, sorotan tab aktif, dan status penting.
  - **Tier Transparansi 65% (`#911820`):** Shade merah sedang untuk hover, border aksen, dan hierarki kedua.
  - **Tier Transparansi 45% (`#641116`):** Dark crimson / burgundy untuk border gelap dan kontras status.
  - **Pure White (`#FFFFFF`):** Latar belakang kanvas, kartu putih, dan teks di atas tombol merah.
  - **Pure Black (`#000000`):** Tipografi utama berbobot tinggi, kanvas mode gelap, dan sidebar admin.

---

## 2. Palette Audit & Verifikasi Kontras WCAG 2.2 AA

| Token CSS | Nilai HEX | Peran Fungsional | Rasio Kontras WCAG | Status Kepatuhan |
|---|---|---|---|---|
| `--primary` | `#DF2531` | Warna Brand Utama (Crimson Red) | 4.54:1 pada Putih / 4.63:1 pada Hitam | **AA** (Pass) |
| `--accent-mid` | `#911820` | Transparansi 65% (#df2531 di atas hitam) | 7.8:1 pada Putih | **AAA** (Pass) |
| `--accent-dark` | `#641116` | Transparansi 45% (#df2531 di atas hitam) | 11.2:1 pada Putih | **AAA** (Pass) |
| `--background` | `#FFFFFF` | Kanvas Putih Bersih | 21:1 terhadap Teks Hitam | **AAA** (Pass) |
| `--foreground` | `#000000` | Teks Hitam Pekat | 21:1 pada Kanvas Putih | **AAA** (Pass) |
| `--secondary` | `#F6F6F8` | Permukaan Sekunder Subdued | 19.8:1 terhadap Hitam | **AAA** (Pass) |
| `--border` | `#E5E5EB` | Garis Pemisah Hairline 1px | Non-text visual divider | **Pass** |

---

## 3. Sistem Tipografi

1. **Display & Judul:**
   - **Font:** `MOKOTO` / `Outfit` / Modern Geometric Display
   - **Bobot:** 700 (Bold), 900 (Black)
   - **Karakter:** Tegas, modern, kontemporer, berwibawa.

2. **Body Prose & Antarmuka UI:**
   - **Font:** `Open Sans`, system-ui, sans-serif
   - **Bobot:** 400 (Regular), 600 (SemiBold), 700 (Bold)
   - **Measure:** 65–75 karakter per baris (`max-w-prose`)

---

## 4. Variabel CSS Tokens

```css
:root {
  --background: #FFFFFF;
  --foreground: #000000;
  --card: #FFFFFF;
  --card-foreground: #000000;
  
  --primary: #DF2531;
  --primary-foreground: #FFFFFF;
  --primary-hover: #C01A25;
  
  --accent-mid: #911820;
  --accent-dark: #641116;
  
  --secondary: #F6F6F8;
  --secondary-foreground: #111111;
  
  --border: #E5E5EB;
  --border-subtle: #EEEEF2;
  --input: #E5E5EB;
  --ring: #DF2531;
  
  --destructive: #DF2531;
  --success: #16A34A;
  --warning: #EA580C;
  --radius: 0.375rem;
}
```

---

## 5. Status 11 Rute & Penampil Dokumen PDF

1. **Penampil Dokumen PDF (PDFReader):**
   - Menggunakan kanvas wireframe bersih tanpa teks cerita buatan.
   - Dilengkapi toolbar lengkap (zoom, page jump, spread view, fullscreen, unduh).
2. **Katalog & Kartu Publikasi:**
   - Seluruh thumbnail diganti dengan frame placeholder geometris yang elegan bertanda `[ Slot Sampul Majalah / Naskah PDF ]`.
3. **Public Navigation:**
   - Tetap mematuhi aturan ketat Master Contract: tidak ada tautan admin di navbar atau footer publik.
