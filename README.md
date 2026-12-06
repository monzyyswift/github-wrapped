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
- SQLite untuk development lokal, PostgreSQL (Supabase) untuk production di Vercel
- GitHub REST API dan GraphQL API lewat `Http` facade Laravel

## Kebutuhan

- PHP 8.2+
- Composer
- Node.js 18+ dan npm
- SQLite untuk development lokal, atau PostgreSQL untuk deploy
- Docker (untuk build/deploy container Vercel)

## Instalasi

```powershell
composer install
npm install

copy .env.example .env
php artisan key:generate
```

Untuk development lokal dengan SQLite, ubah dua baris ini di `.env`:

```env
DB_CONNECTION=sqlite
DB_DATABASE=database/database.sqlite
```

Lalu buat file database dan jalankan migrasi:

```powershell
if (-not (Test-Path database\database.sqlite)) { New-Item database\database.sqlite }
php artisan migrate
```

Untuk deploy, gunakan PostgreSQL Supabase seperti di bagian [Deploy ke Vercel](#deploy-ke-vercel-dengan-supabase).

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
- `GET /health` — health check JSON yang juga mengecek koneksi database.
- `GET /up` — health check bawaan Laravel.

## Deploy ke Vercel dengan Supabase

Deploy memakai container **FrankenPHP** (`Dockerfile`), `Caddyfile`, dan `vercel.json` sesuai panduan Vercel [Deploy Laravel on Vercel with Docker](https://vercel.com/kb/guide/laravel-php-with-docker). Frontend ikut dibangun di dalam image lewat stage Node (`npm ci` + `npm run build`), jadi `public/build` selalu tersedia saat runtime.

### 1. Siapkan Supabase

1. Buat project PostgreSQL di Supabase.
2. Ambil detail koneksi dari dashboard Supabase: host, port, nama database, username, dan password.
3. Gunakan **Session Pooler** (port `5432`) atau **Transaction Pooler** (port `6543`) kalau koneksi langsung tidak tersedia di lingkungan deploy.
4. Set `DB_SSLMODE` ke `require`.
5. Jalankan migrasi ke database Supabase secara terpisah sebelum deploy:

```powershell
php artisan migrate --force
```

Jangan menjalankan migrasi otomatis di startup container, karena Vercel bisa menjalankan beberapa instance sekaligus.

### 2. Environment variables Vercel

Isi variabel berikut di dashboard Vercel (Project → Settings → Environment Variables) atau lewat `vercel env add`. Nama di bawah ini sengaja tanpa nilai; nilai rahasia cukup diisi di Vercel dan jangan pernah di-commit.

| Variabel | Wajib | Keterangan |
| --- | --- | --- |
| `APP_NAME` | Ya | Nama aplikasi |
| `APP_ENV` | Ya | Gunakan `production` untuk deploy |
| `APP_KEY` | Ya | Kunci enkripsi Laravel, buat dengan `php artisan key:generate --show` |
| `APP_DEBUG` | Ya | `false` untuk production |
| `APP_URL` | Ya | URL deployment Vercel |
| `APP_TIMEZONE` | Ya | `Asia/Jakarta` |
| `APP_LOCALE` | Ya | `id` |
| `APP_FALLBACK_LOCALE` | Ya | `en` |
| `LOG_CHANNEL` | Ya | `stderr` agar log masuk ke Vercel |
| `DB_CONNECTION` | Ya | `pgsql` |
| `DB_HOST` | Ya | Host database Supabase |
| `DB_PORT` | Ya | Port database Supabase |
| `DB_DATABASE` | Ya | Nama database Supabase |
| `DB_USERNAME` | Ya | Username database Supabase |
| `DB_PASSWORD` | Ya | Password database Supabase (rahasia) |
| `DB_SSLMODE` | Ya | `require` untuk Supabase |
| `SESSION_DRIVER` | Ya | `database` |
| `CACHE_STORE` | Ya | `database` |
| `QUEUE_CONNECTION` | Ya | `sync` untuk deployment ini |
| `GITHUB_TOKEN` | Opsional | Token GitHub agar statistik setahun penuh dan rate limit lebih longgar |
| `VITE_APP_NAME` | Opsional | Nama aplikasi untuk build frontend |

`SESSION_DRIVER` dan `CACHE_STORE` wajib memakai `database` karena filesystem container Vercel tidak persisten. Tabel `sessions`, `cache`, dan `cache_locks` sudah tersedia lewat migrasi.

### 3. Deploy

```powershell
vercel link
vercel deploy
```

Perintah `vercel deploy` membuat Preview Deployment. Setelah lolos verifikasi, deploy production dengan:

```powershell
vercel deploy --prod
```

### 4. Verifikasi

- `GET /health` harus mengembalikan `200` dengan status database `ok`.
- `GET /up` harus mengembalikan `200`.
- `GET /u/taylorotwell` harus menampilkan halaman story cards tanpa error.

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
- Filesystem container Vercel tidak persisten. Session dan cache karena itu memakai tabel database; jangan mengandalkan penyimpanan file lokal untuk data penting.
