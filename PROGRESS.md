# PROGRESS

## Status
Fase saat ini: 1/Backend data GitHub (SELESAI)
Terakhir diperbarui: 2026-12-04 08:49 WIB

## Selesai
- [x] Cek scaffold Laravel + React starter kit (`Laravel 12.75.0`, `Node v24.20.0`, `npm run build` sukses) — file: `package.json`, `.gitignore`
- [x] Hubungkan repo lokal ke `https://github.com/monzyyswift/github-wrapped.git`, commit awal (`chore: initial scaffold`), dan push ke `origin main` — file: `.gitignore`
- [x] Tambah konfigurasi `GITHUB_TOKEN` (opsional) — file: `.env.example`, `config/services.php`
- [x] Buat tabel & model `WrappedSnapshot` serta exception `GithubApiException` untuk 404/rate-limit/error jaringan — file: `database/migrations/2026_12_04_000001_create_wrapped_snapshots_table.php`, `app/Models/WrappedSnapshot.php`, `app/Exceptions/GithubApiException.php`
- [x] Buat `GithubService` (ambil profil, repo, public events, hitung kontribusi, bahasa, jam commit favorit, streak, repo terbaik, persona, cache 1 jam + simpan DB) — file: `app/Services/GithubService.php`
- [x] Verifikasi unit test (`GithubServiceTest`: 5 passed, 33 assertions) dan uji manual dengan username asli (`taylorotwell`) — file: `tests/Unit/GithubServiceTest.php`

## Sedang dikerjakan
- [ ] Menunggu lanjut ke Fase 2 (Route, controller, dan halaman utama)

## Berikutnya
- Tambah route `GET /` dan `GET /u/{username}` di `routes/web.php`
- Buat controller untuk memanggil `GithubService`, mengirim props ke Inertia, dan menangani error 404 / rate limit
- Buat halaman utama React dengan form input username, validasi, tombol Generate, dan state loading

## Asumsi & catatan
- Akun GitHub terdeteksi via `gh api user`: `monzyyswift`.
- `.gitignore` ditambah aturan `/database/*.sqlite` agar file database SQLite lokal tidak ikut ter-commit.
- Perhitungan jam commit dan tanggal streak memakai timezone `Asia/Jakarta`.
- Tanpa `GITHUB_TOKEN`, API publik GitHub REST tetap berjalan normal (maksimal 3 halaman public events = 300 event terbaru).

## Cara menjalankan
- Install: `composer install && npm install`
- Migrate: `php artisan migrate`
- Dev: `composer run dev` (atau `php artisan serve` + `npm run dev`)
- Build: `npm run build`
- Test: `php artisan test`
