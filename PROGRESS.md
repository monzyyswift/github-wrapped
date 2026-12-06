# PROGRESS

## Status
Fase saat ini: Deploy Vercel + Supabase (persiapan selesai, menunggu nilai rahasia env)
Terakhir diperbarui: 2026-12-06 10:30 WIB

## Selesai
- [x] Cek scaffold Laravel + React starter kit (`Laravel 12.75.0`, `Node v24.20.0`, `npm run build` sukses) — file: `package.json`, `.gitignore`
- [x] Hubungkan repo lokal ke `https://github.com/monzyyswift/github-wrapped.git`, commit awal (`chore: initial scaffold`), dan push ke `origin main` — file: `.gitignore`
- [x] Tambah konfigurasi `GITHUB_TOKEN` (opsional) — file: `.env.example`, `config/services.php`
- [x] Buat tabel & model `WrappedSnapshot` serta exception `GithubApiException` untuk 404/rate-limit/error jaringan — file: `database/migrations/2026_12_04_000001_create_wrapped_snapshots_table.php`, `app/Models/WrappedSnapshot.php`, `app/Exceptions/GithubApiException.php`
- [x] Buat `GithubService` & upgrade ke GitHub GraphQL `contributionsCollection` (dengan fallback REST Events API + penanda `period`: `year` / `90_days`) — file: `app/Services/GithubService.php`, `tests/Unit/GithubServiceTest.php`
- [x] Buat `WrappedController` & route `GET /`, `POST /generate`, `GET /u/{username}` dengan penanganan error 404, 422, dan 429 — file: `app/Http/Controllers/WrappedController.php`, `routes/web.php`
- [x] Buat halaman utama (`home.tsx`) dengan form input username, validasi, tombol Generate, state loading, serta tipe TypeScript (`wrapped.ts`) — file: `resources/js/pages/home.tsx`, `resources/js/types/wrapped.ts`
- [x] Buat komponen `StoryViewer` (navigasi tap kiri/kanan, swipe mobile, keyboard Arrow/Space/P, progress bar 7 segmen, auto-advance, pause saat ditahan) — file: `resources/js/components/wrapped/story-viewer.tsx`
- [x] Buat 7 komponen story card terpisah (`IntroCard`, `ContributionsCard`, `LanguagesCard`, `CommitHoursCard`, `StreakCard`, `TopRepoCard`, `PersonaCard`) dan integrasikan ke `wrapped.tsx` — file: `resources/js/components/wrapped/cards/*.tsx`, `resources/js/pages/wrapped.tsx`
- [x] Buat komponen `AnimatedCounter` dan desain ulang ketujuh kartu dengan palet poster kontras tinggi serta animasi `framer-motion` — file: `resources/js/components/wrapped/animated-counter.tsx`, `resources/js/components/wrapped/cards/*.tsx`
- [x] Tambah field `timezone` ke `commit_hours` (`GithubService.php` & `wrapped.ts`), hapus hardcode `"WIB"` di `CommitHoursCard` (fallback `"waktu lokal"`), serta humanize copy seluruh kartu agar hangat dan jujur terhadap `period` (`year` vs `90_days`) — file: `app/Services/GithubService.php`, `resources/js/types/wrapped.ts`, `resources/js/components/wrapped/cards/*.tsx`
- [x] Verifikasi `npm run build`, `php artisan test` (`GithubServiceTest` + `WrappedControllerTest`: 13 passed, 121 assertions), dan uji 2 username GitHub asli berbeda (`taylorotwell`, `monzyyswift`) — file: `tests/Unit/GithubServiceTest.php`
- [x] Tambah log alasan fallback GraphQL → Events API (token kosong, error koneksi, HTTP error, error GraphQL, collection kosong) dan tes log untuk fallback 401 — file: `app/Services/GithubService.php`, `tests/Unit/GithubServiceTest.php`
- [x] Verifikasi ulang jalur GraphQL live dengan `taylorotwell` (cache & snapshot dibersihkan): `period = "year"`, total kontribusi `17.329`, commit `6.547`, active days `311`, streak `76` — tidak ada fallback
- [x] Pastikan tes cache tidak lagi memakai `GITHUB_TOKEN` asli dari `.env` (set token `null` di tes) — file: `tests/Unit/GithubServiceTest.php`
- [x] Selesaikan tombol share kartu persona: Web Share API, salin link `/u/{username}` sebagai fallback, fallback `execCommand`, dan tidak menyalin saat share sheet dibatalkan — file: `resources/js/components/wrapped/cards/persona-card.tsx`
- [x] Tambah meta tag OG/Twitter dinamis untuk halaman hasil dan error, favicon SVG baru, judul halaman, `theme-color`, `og:locale`, serta `noindex` untuk halaman error — file: `resources/views/app.blade.php`, `public/favicon.svg`
- [x] Rapikan halaman error: judul spesifik per tipe error (`not_found`, `invalid_username`, `rate_limit`, `unavailable`), tombol "Coba Lagi", dan empty state untuk kontribusi/streak — file: `resources/js/pages/wrapped.tsx`, `resources/js/components/wrapped/cards/contributions-card.tsx`, `resources/js/components/wrapped/cards/streak-card.tsx`
- [x] Tambah tes error username tidak valid (422 + OG title + `noindex`) dan perluas tes OG/empty state — file: `tests/Feature/WrappedControllerTest.php`
- [x] Verifikasi Fase 6: `npm run build` sukses tanpa warning, `php artisan test` 41 passed (220 assertions), Prettier & ESLint bersih untuk file yang diubah, render live `/u/taylorotwell` menampilkan OG title/description/image benar dengan `period: "year"` dan total `17.329`
- [x] Tulis `README.md`: deskripsi, fitur, stack, kebutuhan, instalasi, cara menjalankan, halaman, tes, dan bagian "Keterbatasan yang diketahui" (label zona waktu mengikuti server `Asia/Jakarta`, serta fallback 90 hari tanpa `GITHUB_TOKEN`) — file: `README.md`
- [x] Verifikasi akhir Fase 7: `npm run build` sukses dan `php artisan test` 41 passed (220 assertions) — tidak ada error/warning build atau tes
- [x] Siapkan deploy Vercel + Supabase: ubah default DB ke `pgsql` (`DB_SSLMODE` dari env), set `SESSION_DRIVER=database` & `CACHE_STORE=database`, tambah container FrankenPHP (`Dockerfile` + stage Node `npm ci`/`npm run build`), `Caddyfile`, `vercel.json`, `.dockerignore`, route `GET /health` (cek koneksi DB) — file: `config/database.php`, `.env.example`, `Dockerfile`, `Caddyfile`, `vercel.json`, `.dockerignore`, `routes/web.php`, `tests/Feature/HealthTest.php`
- [x] Dokumentasikan deploy di README: setup Supabase, tabel nama variabel env (tanpa nilai), perintah `vercel link`/`vercel deploy`, dan langkah verifikasi `/health`, `/up`, `/u/{username}` — file: `README.md`
- [x] Verifikasi: `php artisan test` 42 passed (222 assertions) dan `npm run build` sukses
- [ ] (BUTUH USER) Isi nilai rahasia env di Vercel/Supabase; build Docker lokal belum bisa diverifikasi karena daemon Docker Desktop tidak berjalan

## Sedang dikerjakan
- [ ] Menunggu user mengisi environment variables di Vercel (lihat daftar di README) dan membuka Docker Desktop bila ingin build image lokal

## Berikutnya
- Setelah env terisi: `vercel link --yes --project github-wrapped`, jalankan migrasi ke Supabase (via container/psql), lalu `vercel deploy` untuk preview
- Verifikasi preview: `GET /health` (=200, database ok), `GET /u/taylorotwell` tampil tanpa error
- Perbarui `PROGRESS.md`, commit, dan push

## Asumsi & catatan
- Akun GitHub terdeteksi via `gh api user`: `monzyyswift`.
- `.gitignore` ditambah aturan `/database/*.sqlite` agar file database SQLite lokal tidak ikut ter-commit.
- Perhitungan jam commit dan tanggal streak memakai timezone `Asia/Jakarta` dan dikirim di `commit_hours.timezone`; di UI, label zona waktu dipetakan dinamis (`WIB`/`WITA`/`WIT`/`UTC`/nama zona) dengan fallback `"waktu lokal"`.
- Jika `GITHUB_TOKEN` terisi di `.env`, statistik kontribusi, jam commit, dan streak diambil penuh 1 tahun (`period: "year"`) dari GraphQL `contributionsCollection`. Jika token kosong/gagal, otomatis fallback ke Events API (`period: "90_days"`); setiap alasan fallback sekarang dicatat di `storage/logs/laravel.log` (info untuk token kosong, warning untuk error GraphQL).
- Verifikasi live 2026-12-06: `taylorotwell` via GraphQL menghasilkan `period: "year"` dan total `17.329`, jadi jalur utama bukan fallback. Tes unit menyetel token `null` agar tidak diam-diam memakai token asli dari `.env` atau menembak API GitHub sungguhan.
- Form di `/` mengirim `POST /generate` untuk validasi server-side lalu redirect ke `/u/{username}` agar URL bisa langsung di-share.
- `npx tsc --noEmit` menunjukkan error bawaan starter kit hanya pada file auth/welcome yang tidak dipakai (`auth/login.tsx`, `auth/register.tsx`, `auth/reset-password.tsx`, `welcome.tsx`); seluruh file baru/ubah di Fase 2–6 bersih dari error TypeScript.
- Desain kartu memakai layout poster `max-w-[430px]` responsif penuh di mobile (`360px`) serta terpusat dengan tombol navigasi samping di tablet (`768px`) dan desktop (`1280px`).
- Deploy memakai container FrankenPHP sesuai panduan resmi Vercel (https://vercel.com/kb/guide/laravel-php-with-docker); database production memakai Supabase PostgreSQL (`pgsql`). Driver default di `config/database.php` diubah ke `pgsql` (fallback), sementara `phpunit.xml` tetap memaksa `sqlite` untuk tes.
- Migration dijalankan terpisah (`php artisan migrate --force`), bukan otomatis saat container start, karena Vercel bisa menjalankan beberapa instance sekaligus.
- Project Vercel `github-wrapped` sudah ada di team `monnn1` (production `https://github-wrapped-monnn1.vercel.app`); belum di-link lokal. Akun `vercel whoami` = `monzyyswift`.
- Docker terpasang (v29.9.2) tapi daemon Docker Desktop tidak berjalan, jadi build image belum diverifikasi lokal. PHP lokal juga tidak punya `pdo_pgsql`, jadi migrasi ke Supabase harus lewat container atau `psql`.

## Cara menjalankan
- Install: `composer install && npm install`
- Migrate: `php artisan migrate`
- Dev: `composer run dev` (atau `php artisan serve` + `npm run dev`)
- Build: `npm run build`
- Test: `php artisan test`
