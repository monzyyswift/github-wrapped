# PROGRESS

## Status
Fase saat ini: 3/Kerangka story cards (SELESAI)
Terakhir diperbarui: 2026-12-05 15:35 WIB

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
- [x] Verifikasi `npm run build` sukses dan `php artisan test` lulus (`GithubServiceTest` + `WrappedControllerTest`: 13 passed, 120 assertions) — file: `tests/Feature/WrappedControllerTest.php`

## Sedang dikerjakan
- [ ] Menunggu lanjut ke Fase 4 (Desain dan animasi tiap kartu)

## Berikutnya
- Beri palet warna dan animasi masuk khas tiap kartu dengan `framer-motion` (counter naik, bar tumbuh, jam/grafik beranimasi, dll)
- Tingkatkan tipografi tebal bergaya poster dan kontras tinggi yang tetap rapi di lebar 360px, 768px, dan 1280px

## Asumsi & catatan
- Akun GitHub terdeteksi via `gh api user`: `monzyyswift`.
- `.gitignore` ditambah aturan `/database/*.sqlite` agar file database SQLite lokal tidak ikut ter-commit.
- Perhitungan jam commit dan tanggal streak memakai timezone `Asia/Jakarta`.
- Jika `GITHUB_TOKEN` terisi di `.env`, statistik kontribusi, jam commit, dan streak diambil penuh 1 tahun (`period: "year"`) dari GraphQL `contributionsCollection`. Jika token kosong/gagal, otomatis fallback ke Events API (`period: "90_days"`).
- Form di `/` mengirim `POST /generate` untuk validasi server-side lalu redirect ke `/u/{username}` agar URL bisa langsung di-share.
- `npx tsc --noEmit` menunjukkan error bawaan starter kit hanya pada file auth/welcome yang tidak dipakai (`auth/login.tsx`, `auth/register.tsx`, `auth/reset-password.tsx`, `welcome.tsx`); seluruh file baru/ubah di Fase 2 & 3 bersih dari error TypeScript.

## Cara menjalankan
- Install: `composer install && npm install`
- Migrate: `php artisan migrate`
- Dev: `composer run dev` (atau `php artisan serve` + `npm run dev`)
- Build: `npm run build`
- Test: `php artisan test`
