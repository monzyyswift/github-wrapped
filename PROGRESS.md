# PROGRESS

## Status
Fase saat ini: 1/Backend data GitHub (Perbaikan Akurasi GraphQL SELESAI)
Terakhir diperbarui: 2026-12-04 21:40 WIB

## Selesai
- [x] Cek scaffold Laravel + React starter kit (`Laravel 12.75.0`, `Node v24.20.0`, `npm run build` sukses) — file: `package.json`, `.gitignore`
- [x] Hubungkan repo lokal ke `https://github.com/monzyyswift/github-wrapped.git`, commit awal (`chore: initial scaffold`), dan push ke `origin main` — file: `.gitignore`
- [x] Tambah konfigurasi `GITHUB_TOKEN` (opsional) — file: `.env.example`, `config/services.php`
- [x] Buat tabel & model `WrappedSnapshot` serta exception `GithubApiException` untuk 404/rate-limit/error jaringan — file: `database/migrations/2026_12_04_000001_create_wrapped_snapshots_table.php`, `app/Models/WrappedSnapshot.php`, `app/Exceptions/GithubApiException.php`
- [x] Buat `GithubService` (ambil profil, repo, public events, hitung kontribusi, bahasa, jam commit favorit, streak, repo terbaik, persona, cache 1 jam + simpan DB) — file: `app/Services/GithubService.php`
- [x] Upgrade `GithubService` untuk memakai GitHub GraphQL `contributionsCollection` (ketika `GITHUB_TOKEN` tersedia) dengan fallback ke REST Events API dan penanda `period` (`year` atau `90_days`) di payload — file: `app/Services/GithubService.php`
- [x] Verifikasi unit test (`GithubServiceTest`: 7 passed, 56 assertions) termasuk skenario GraphQL dan fallback — file: `tests/Unit/GithubServiceTest.php`

## Sedang dikerjakan
- [ ] Lanjut ke Fase 2: Route, controller, dan halaman utama

## Berikutnya
- Tambah route `GET /` dan `GET /u/{username}` di `routes/web.php`
- Buat `WrappedController` untuk memanggil `GithubService`, mengirim props ke Inertia, dan menangani error 404 / rate limit
- Buat halaman utama React (`resources/js/pages/home.tsx`) dengan form input username, validasi, tombol Generate, dan state loading
- Buat placeholder halaman hasil (`resources/js/pages/wrapped.tsx`) untuk Fase 2 sebelum StoryViewer di Fase 3

## Asumsi & catatan
- Akun GitHub terdeteksi via `gh api user`: `monzyyswift`.
- `.gitignore` ditambah aturan `/database/*.sqlite` agar file database SQLite lokal tidak ikut ter-commit.
- Perhitungan jam commit dan tanggal streak memakai timezone `Asia/Jakarta`.
- Jika `GITHUB_TOKEN` terisi di `.env`, statistik kontribusi, jam commit, dan streak diambil penuh 1 tahun (`period: "year"`) dari GraphQL `contributionsCollection`. Jika token kosong/gagal, otomatis fallback ke Events API (`period: "90_days"`).

## Cara menjalankan
- Install: `composer install && npm install`
- Migrate: `php artisan migrate`
- Dev: `composer run dev` (atau `php artisan serve` + `npm run dev`)
- Build: `npm run build`
- Test: `php artisan test`
