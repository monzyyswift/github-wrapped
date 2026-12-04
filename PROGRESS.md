# PROGRESS

## Status
Fase saat ini: 2/Route, controller, dan halaman utama (SELESAI)
Terakhir diperbarui: 2026-12-04 21:43 WIB

## Selesai
- [x] Cek scaffold Laravel + React starter kit (`Laravel 12.75.0`, `Node v24.20.0`, `npm run build` sukses) — file: `package.json`, `.gitignore`
- [x] Hubungkan repo lokal ke `https://github.com/monzyyswift/github-wrapped.git`, commit awal (`chore: initial scaffold`), dan push ke `origin main` — file: `.gitignore`
- [x] Tambah konfigurasi `GITHUB_TOKEN` (opsional) — file: `.env.example`, `config/services.php`
- [x] Buat tabel & model `WrappedSnapshot` serta exception `GithubApiException` untuk 404/rate-limit/error jaringan — file: `database/migrations/2026_12_04_000001_create_wrapped_snapshots_table.php`, `app/Models/WrappedSnapshot.php`, `app/Exceptions/GithubApiException.php`
- [x] Buat `GithubService` & upgrade ke GitHub GraphQL `contributionsCollection` (dengan fallback REST Events API + penanda `period`: `year` / `90_days`) — file: `app/Services/GithubService.php`, `tests/Unit/GithubServiceTest.php`
- [x] Buat `WrappedController` & route `GET /`, `POST /generate`, `GET /u/{username}` dengan penanganan error 404, 422, dan 429 — file: `app/Http/Controllers/WrappedController.php`, `routes/web.php`
- [x] Buat halaman utama (`home.tsx`) dengan form input username, validasi, tombol Generate, state loading, serta halaman hasil sementara (`wrapped.tsx`) & tipe TypeScript (`wrapped.ts`) — file: `resources/js/pages/home.tsx`, `resources/js/pages/wrapped.tsx`, `resources/js/types/wrapped.ts`
- [x] Verifikasi `npm run build` sukses dan `php artisan test` lulus (`GithubServiceTest` + `WrappedControllerTest`: 13 passed, 120 assertions) — file: `tests/Feature/WrappedControllerTest.php`

## Sedang dikerjakan
- [ ] Menunggu lanjut ke Fase 3 (Kerangka story cards)

## Berikutnya
- Buat komponen `StoryViewer` (navigasi klik/swipe/keyboard, progress bar di atas, auto-advance, pause saat ditahan)
- Buat 7 komponen story card terpisah (Intro, Total Kontribusi, Bahasa Terbanyak, Jam Commit Favorit, Streak Terpanjang, Repo Terbaik, Penutup/Persona) dengan data dummy sementara atau props
- Integrasikan `StoryViewer` ke `resources/js/pages/wrapped.tsx`

## Asumsi & catatan
- Akun GitHub terdeteksi via `gh api user`: `monzyyswift`.
- `.gitignore` ditambah aturan `/database/*.sqlite` agar file database SQLite lokal tidak ikut ter-commit.
- Perhitungan jam commit dan tanggal streak memakai timezone `Asia/Jakarta`.
- Jika `GITHUB_TOKEN` terisi di `.env`, statistik kontribusi, jam commit, dan streak diambil penuh 1 tahun (`period: "year"`) dari GraphQL `contributionsCollection`. Jika token kosong/gagal, otomatis fallback ke Events API (`period: "90_days"`).
- Form di `/` mengirim `POST /generate` untuk validasi server-side lalu redirect ke `/u/{username}` agar URL bisa langsung di-share.

## Cara menjalankan
- Install: `composer install && npm install`
- Migrate: `php artisan migrate`
- Dev: `composer run dev` (atau `php artisan serve` + `npm run dev`)
- Build: `npm run build`
- Test: `php artisan test`
