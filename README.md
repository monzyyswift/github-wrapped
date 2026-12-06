# GitHub Wrapped

Kilas balik aktivitas GitHub dalam bentuk 7 story cards interaktif ala Spotify Wrapped. Masukkan username GitHub, lalu lihat total kontribusi, bahasa andalan, jam ngoding favorit, streak terpanjang, repo paling bersinar, dan persona developer-mu.

Hasilnya bisa dibuka langsung lewat `/u/{username}` dan dibagikan ke teman.

## Fitur

- 7 story cards dengan animasi `framer-motion`: intro, kontribusi, bahasa, jam commit, streak, repo terbaik, dan persona.
- Navigasi tap kiri/kanan, swipe di mobile, tombol keyboard, progress bar, dan auto-advance.
- Data diambil dari GitHub GraphQL (`contributionsCollection`) untuk statistik setahun penuh.
- Hasil di-cache minimal 1 jam per username, baik di cache Laravel maupun tabel `wrapped_snapshots`.
- Halaman error ramah untuk username tidak ditemukan, format tidak valid, rate limit, dan gangguan GitHub.
- Meta tag OG/Twitter, favicon, dan tombol share (Web Share API + salin link).
- Responsif, mobile first.

## Stack

- Laravel 12 + Inertia + React + TypeScript
- Tailwind CSS + `framer-motion`
- SQLite
- GitHub REST API dan GraphQL API lewat `Http` facade Laravel

## Kebutuhan

- PHP 8.2+
- Composer
- Node.js 18+ dan npm
- SQLite (default Laravel)

## Instalasi

```powershell
composer install
npm install

copy .env.example .env
php artisan key:generate

# Buat file database SQLite kalau belum ada
if (-not (Test-Path database\database.sqlite)) { New-Item database\database.sqlite }

php artisan migrate
```

Opsional, supaya statistik memakai data setahun penuh:

1. Buat personal access token GitHub (classic atau fine-grained).
2. Isi `GITHUB_TOKEN` di `.env`.
3. Jangan commit `.env` atau token ke repository.

```env
GITHUB_TOKEN=token_github_kamu
```

Tanpa token aplikasi tetap jalan, tapi memakai fallback Events API 90 hari terakhir.

## Menjalankan

Mode development:

```powershell
composer run dev
```

Atau jalankan terpisah:

```powershell
php artisan serve
npm run dev
```

Build untuk produksi:

```powershell
npm run build
```

## Halaman

- `GET /` — form input username.
- `POST /generate` — validasi username lalu redirect ke halaman hasil.
- `GET /u/{username}` — halaman story cards yang bisa dibagikan.

## Tes

```powershell
php artisan test
```

Tes mencakup perhitungan statistik, jalur GraphQL, fallback Events API, logging alasan fallback, validasi username, halaman error, meta tag OG, dan empty state.

## Keterbatasan yang diketahui

- **Label zona waktu jam commit mengikuti zona server (`Asia/Jakarta`), bukan zona waktu user.** Jam commit dihitung dan dilabeli dengan WIB, jadi pengguna di zona waktu lain bisa melihat jam yang berbeda dari waktu lokal mereka.
- **Tanpa `GITHUB_TOKEN`, data jatuh ke fallback 90 hari.** Events API hanya menyediakan aktivitas publik terbaru, sehingga total kontribusi, jam commit, dan streak tidak mencerminkan setahun penuh. Rate limit GitHub juga jauh lebih ketat tanpa token.
- Data yang ditampilkan hanya data publik GitHub; kontribusi privat tidak ikut dihitung kecuali terlihat lewat token yang dipakai server.
- Hasil bisa tertinggal hingga 1 jam karena cache, dan snapshot di database juga dipakai ulang dalam rentang waktu tersebut.
