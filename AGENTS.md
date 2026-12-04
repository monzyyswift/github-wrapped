# AGENTS.md: GitHub Wrapped

Baca file ini sampai habis sebelum mengerjakan apa pun. Semua aturan, brief, dan workflow ada di sini. Pesan dari user hanya pembuka singkat.

## 1. Tujuan

Bangun web **GitHub Wrapped**: user memasukkan username GitHub, lalu melihat rangkuman aktivitasnya dalam bentuk story cards animasi ala Spotify Wrapped.

Target akhir (harus tercapai semua):
1. Halaman utama dengan input username dan tombol "Generate".
2. Backend Laravel mengambil data dari GitHub API, menyimpannya di cache (dan DB), lalu mengirim hasilnya ke React.
3. 7 story cards bergantian (swipe/klik/auto-advance), animasi halus:
   - Intro (avatar, nama, tahun)
   - Total kontribusi tahun ini
   - Bahasa pemrograman terbanyak (bar/donut)
   - Jam commit favorit (heatmap atau jam analog)
   - Streak terpanjang
   - Repo paling bersinar (stars/commits)
   - Kartu penutup + "persona" developer + tombol share
4. Halaman hasil bisa dibuka lewat URL `/u/{username}` dan di-share.
5. Responsif (mobile first), ada state loading, error, dan username tidak ditemukan.

Di luar target ini: jangan menambah fitur lain.

## 1b. Lokasi & Environment

- Project ini berada di `D:\projects\github-wrapped\`. Semua pekerjaan HANYA boleh terjadi di dalam folder ini.
- OS: Windows. Pakai perintah yang kompatibel dengan PowerShell/CMD (bukan bash-only), dan path dengan format Windows jika perlu.
- Jangan menyentuh folder project lain di `D:\projects\`.

## 2. Stack

- Laravel (versi terbaru yang terpasang) + Inertia + React + TypeScript (starter kit React)
- Tailwind CSS
- Animasi: `framer-motion`
- Database: SQLite (default, tanpa setup tambahan)
- HTTP ke GitHub: `Http` facade bawaan Laravel
- Cache: driver `database` atau `file`

## 3. Perintah WAJIB

1. WAJIB baca `PROGRESS.md` di awal setiap sesi. Lanjutkan dari status terakhir, jangan mengulang yang sudah selesai.
2. WAJIB memperbarui `PROGRESS.md` setiap selesai SATU perintah/tugas kecil (bukan di akhir saja). Isi: apa yang selesai, file yang diubah, status, dan langkah berikutnya. Tujuannya supaya pekerjaan bisa dilanjutkan oleh AI agent lain tanpa konteks tambahan.
3. WAJIB mengerjakan sesuai urutan fase di bagian 5, satu fase tuntas dulu baru lanjut.
4. WAJIB menjalankan verifikasi di akhir tiap fase (lihat bagian 5), dan memperbaiki error sebelum lanjut.
5. WAJIB menyimpan token dan secret hanya di `.env` (dan menambah contohnya ke `.env.example` tanpa nilai asli).
6. WAJIB memakai cache untuk setiap panggilan GitHub API (minimal 1 jam per username) dan menangani rate limit serta error 404/403 dengan pesan yang jelas.
7. WAJIB menulis semua teks yang tampil ke user (copy di cards, error, tombol) dalam Bahasa Indonesia yang natural dan terdengar manusiawi, seperti ngobrol dengan teman: hangat, ringan, tidak kaku, tidak terdengar seperti terjemahan mesin. Hindari frasa klise ala robot ("Sebagai sebuah...", "Dengan demikian...").
8. WAJIB hemat rate limit AI: kerjakan per file/per fase secukupnya, jangan membaca ulang file besar tanpa perlu, jangan mencetak ulang isi file panjang di output, gabungkan perubahan kecil dalam satu edit, dan jawab ringkas.
9. WAJIB commit kecil dan bermakna setelah tiap fase selesai (pesan commit singkat, format `feat:` / `fix:` / `chore:`), lalu `git push` ke `origin main`.
11. WAJIB berhenti dengan rapi jika terkena rate limit, kuota habis, atau error 429/503 yang berulang: selesaikan langkah yang sedang berjalan, perbarui `PROGRESS.md` (status, file terakhir, langkah berikutnya), commit, lalu berhenti. DILARANG mengulang-ulang request tanpa henti. Agent atau sesi berikutnya melanjutkan dari `PROGRESS.md`.
10. WAJIB langsung mengeksekusi mulai dari Fase 0 begitu file ini dibaca, tanpa menunggu konfirmasi tambahan, lalu terus berjalan fase demi fase sampai Fase 7 selesai (berhenti hanya jika terblokir, sesuai aturan di bagian 4 poin 8).

## 4. Perintah DILARANG

1. DILARANG mem-hardcode token, password, atau API key di kode atau commit.
2. DILARANG membaca, menghapus, atau menimpa file di luar `D:\projects\github-wrapped\` (termasuk project lain di `D:\projects\`).
3. DILARANG menjalankan perintah destruktif (`rm -rf` di luar `node_modules`/`vendor`/cache project, `git push --force`, `migrate:fresh` setelah ada data yang perlu dipertahankan) tanpa izin user.
4. DILARANG menambah dependency besar yang tidak perlu. Pakai yang ada di bagian 2 dulu.
5. DILARANG membuat fitur di luar tujuan bagian 1 (tidak ada login, pembayaran, admin panel, dll).
6. DILARANG melompati fase atau mengerjakan beberapa fase sekaligus.
7. DILARANG memakai data palsu/dummy permanen. Dummy hanya boleh sementara untuk UI dan harus diganti data asli sebelum fase 6 selesai.
8. DILARANG bertanya berulang-ulang. Kalau ada hal yang ambigu, ambil keputusan paling masuk akal, catat asumsinya di `PROGRESS.md`, lalu lanjut. Bertanya hanya jika benar-benar terblokir.
9. DILARANG menulis teks UI yang kaku, generik, atau terdengar seperti AI.
10. DILARANG meninggalkan error, warning build, atau `console.log` sisa debugging di akhir fase.
11. DILARANG membuat repo GitHub baru, mengganti nama repo, atau mengarahkan remote ke repo selain `github-wrapped` milik akun yang terhubung.
12. DILARANG meng-commit `.env`, token, atau file kredensial apa pun. Jika terlanjur ter-stage, batalkan sebelum commit.

## 5. Workflow Terstruktur

Kerjakan berurutan. Di akhir tiap fase: jalankan verifikasi, update `PROGRESS.md`, commit.

**Fase 0: Persiapan**
- Cek project sudah ter-scaffold (Laravel + React starter kit). Jika belum, bilang ke user dan berhenti.
- Cek `php artisan --version`, `node -v`, dan `npm run build` berjalan.
- Hubungkan project ke GitHub (repo sudah dibuat user di GitHub, JANGAN membuat repo baru):
  1. Pastikan folder sudah repo git (`git status`). Jika belum, jalankan `git init` dan set branch utama ke `main`.
  2. Deteksi akun GitHub yang terhubung di mesin ini: coba `gh auth status` (atau `gh api user --jq .login`). Jika `gh` tidak ada, pakai `git config user.name` dan credential yang tersimpan. Pakai akun yang terdeteksi, jangan menebak username.
  3. Nama repo WAJIB `github-wrapped`. Buat URL remote: `https://github.com/<username-terdeteksi>/github-wrapped.git`.
  4. Cek `git remote -v`. Jika `origin` belum ada, tambahkan dengan `git remote add origin <url>`. Jika sudah ada tapi salah, perbaiki dengan `git remote set-url origin <url>`.
  5. Pastikan `.gitignore` sudah menutup `.env`, `vendor`, `node_modules`, dan `database/*.sqlite`. Pastikan `.env` tidak ikut ter-commit.
  6. Buat commit awal jika belum ada (`chore: initial scaffold`), lalu `git push -u origin main`.
  7. Verifikasi dengan `git remote -v` dan `git status` (branch ter-track ke `origin/main`, tidak ada selisih).
  8. Jika push gagal karena autentikasi atau repo tidak ditemukan, catat penyebab persisnya di `PROGRESS.md`, hentikan hanya langkah push, dan beri tahu user satu kali dengan jelas apa yang perlu dilakukan (misalnya `gh auth login`). Setelah user beres, ulangi dari langkah 6.
- Buat `PROGRESS.md` dengan format di bagian 7, lalu commit dan push.
- Verifikasi: build sukses dan remote `origin` terhubung ke `github-wrapped`.

**Fase 1: Backend data GitHub**
- Buat `GithubService` (ambil profil, repo, event/kontribusi publik).
- Tambah `GITHUB_TOKEN` (opsional) di `.env.example`; pakai token jika ada, tanpa token tetap jalan dengan batas rendah.
- Hitung statistik: total kontribusi, bahasa terbanyak, jam commit favorit, streak terpanjang, repo terbaik, persona.
- Cache hasil per username.
- Verifikasi: tes (Pest/PHPUnit) untuk perhitungan statistik pakai data contoh, dan satu uji manual dengan username asli.

**Fase 2: Route, controller, dan halaman utama**
- Route `GET /` (form) dan `GET /u/{username}` (hasil).
- Controller memanggil service, mengirim props ke Inertia, menangani error 404 dan rate limit.
- Halaman utama: input username, validasi, tombol Generate, state loading.
- Verifikasi: submit username valid dan tidak valid, keduanya berperilaku benar.

**Fase 3: Kerangka story cards**
- Komponen `StoryViewer`: navigasi klik/swipe/keyboard, progress bar di atas, auto-advance, pause saat ditahan.
- 7 kartu sebagai komponen terpisah dengan data dummy sementara.
- Verifikasi: bisa maju-mundur antar kartu tanpa glitch di mobile dan desktop.

**Fase 4: Desain dan animasi tiap kartu**
- Tiap kartu punya palet warna dan animasi masuk sendiri (counter naik, bar tumbuh, jam berputar, dll) memakai `framer-motion`.
- Tipografi tebal dan berani, kontras tinggi, terasa seperti poster, bukan dashboard.
- Verifikasi: tidak ada layout patah di lebar 360px, 768px, 1280px.

**Fase 5: Sambungkan data asli**
- Ganti semua dummy dengan props dari backend.
- Tulis copy tiap kartu sesuai aturan humanize (bagian 3 poin 7).
- Verifikasi: tes dengan minimal 2 username asli berbeda.

**Fase 6: Share dan polish**
- Tombol share (salin link `/u/{username}`), meta tag OG dasar, favicon, judul halaman.
- Halaman error yang ramah, empty state untuk user tanpa aktivitas.
- Verifikasi: `npm run build` dan seluruh tes lulus, tidak ada warning.

**Fase 7: Dokumentasi**
- `README.md` singkat: deskripsi, cara install, cara jalan, env yang dibutuhkan.
- Verifikasi akhir, update `PROGRESS.md` ke status SELESAI, commit terakhir.

## 6. Gaya Kerja

- Satu perubahan fokus per langkah, kode rapi dan konsisten dengan struktur starter kit.
- Nama file, komponen, dan fungsi dalam bahasa Inggris. Teks untuk user dalam bahasa Indonesia.
- Output ke user singkat: apa yang dikerjakan, hasil verifikasi, dan langkah berikutnya.

## 7. Format `PROGRESS.md`

```
# PROGRESS

## Status
Fase saat ini: <angka>/<nama>
Terakhir diperbarui: <tanggal/jam>

## Selesai
- [x] <tugas> — file: <daftar file>

## Sedang dikerjakan
- [ ] <tugas>

## Berikutnya
- <langkah konkret berikutnya>

## Asumsi & catatan
- <keputusan yang diambil sendiri, masalah yang ditemui>

## Cara menjalankan
- <perintah install, dev, test>
```