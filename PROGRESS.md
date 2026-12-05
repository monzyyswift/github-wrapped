# PROGRESS

## Status
Fase saat ini: 5/Sambungkan data asli (SELESAI)
Terakhir diperbarui: 2026-12-05 17:49 WIB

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

## Sedang dikerjakan
- [ ] Menunggu lanjut ke Fase 6 (Share dan polish)

## Berikutnya
- Tambah meta tag OG dasar, favicon, dan judul halaman yang rapi
- Pastikan tombol share (`/u/{username}`), halaman error yang ramah, dan empty state untuk user tanpa aktivitas berjalan mulus
- Verifikasi `npm run build` dan seluruh tes lulus tanpa warning

## Asumsi & catatan
- Akun GitHub terdeteksi via `gh api user`: `monzyyswift`.
- `.gitignore` ditambah aturan `/database/*.sqlite` agar file database SQLite lokal tidak ikut ter-commit.
- Perhitungan jam commit dan tanggal streak memakai timezone `Asia/Jakarta` dan dikirim di `commit_hours.timezone`; di UI, label zona waktu dipetakan dinamis (`WIB`/`WITA`/`WIT`/`UTC`/nama zona) dengan fallback `"waktu lokal"`.
- Jika `GITHUB_TOKEN` terisi di `.env`, statistik kontribusi, jam commit, dan streak diambil penuh 1 tahun (`period: "year"`) dari GraphQL `contributionsCollection`. Jika token kosong/gagal, otomatis fallback ke Events API (`period: "90_days"`).
- Form di `/` mengirim `POST /generate` untuk validasi server-side lalu redirect ke `/u/{username}` agar URL bisa langsung di-share.
- `npx tsc --noEmit` menunjukkan error bawaan starter kit hanya pada file auth/welcome yang tidak dipakai (`auth/login.tsx`, `auth/register.tsx`, `auth/reset-password.tsx`, `welcome.tsx`); seluruh file baru/ubah di Fase 2–5 bersih dari error TypeScript.
- Desain kartu memakai layout poster `max-w-[430px]` responsif penuh di mobile (`360px`) serta terpusat dengan tombol navigasi samping di tablet (`768px`) dan desktop (`1280px`).

## Cara menjalankan
- Install: `composer install && npm install`
- Migrate: `php artisan migrate`
- Dev: `composer run dev` (atau `php artisan serve` + `npm run dev`)
- Build: `npm run build`
- Test: `php artisan test`
