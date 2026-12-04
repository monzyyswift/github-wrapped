# PROGRESS

## Status
Fase saat ini: 0/Persiapan
Terakhir diperbarui: 2026-12-04 08:43 WIB

## Selesai
- [x] Cek scaffold Laravel + React starter kit (`Laravel 12.75.0`, `Node v24.20.0`, `npm run build` sukses) — file: `package.json`, `.gitignore`
- [x] Hubungkan repo lokal ke `https://github.com/monzyyswift/github-wrapped.git`, commit awal (`chore: initial scaffold`), dan push ke `origin main` — file: `.gitignore`

## Sedang dikerjakan
- [ ] Lanjut ke Fase 1: Backend data GitHub

## Berikutnya
- Tambah `GITHUB_TOKEN` (opsional) ke `.env.example` dan konfigurasi `config/services.php`
- Buat `app/Services/GithubService.php` untuk mengambil profil, repo, dan event/kontribusi publik dari GitHub API dengan caching
- Hitung statistik: total kontribusi, bahasa terbanyak, jam commit favorit, streak terpanjang, repo terbaik, dan persona
- Buat unit test perhitungan statistik dan lakukan uji manual dengan username GitHub asli

## Asumsi & catatan
- Akun GitHub terdeteksi via `gh api user`: `monzyyswift`.
- `.gitignore` ditambah aturan `/database/*.sqlite` agar file database SQLite lokal tidak ikut ter-commit.

## Cara menjalankan
- Install: `composer install && npm install`
- Dev: `composer run dev` (atau `php artisan serve` + `npm run dev`)
- Build: `npm run build`
- Test: `php artisan test`
