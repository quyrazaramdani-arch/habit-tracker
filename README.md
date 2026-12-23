# Habit Tracker — Pelacak Kebiasaan

Web app sederhana untuk melacak kebiasaan harian (habit tracking). Dibuat dengan **HTML, CSS, dan JavaScript murni** — tanpa framework, tanpa library eksternal, jadi ringan dan tetap jalan walau offline.

> Proyek ke-2 latihan vibe coding. Proyek pertama: [catatan-transaksi](https://github.com/quyrazaramdani-arch/catatan-transaksi).

Live: https://quyrazaramdani-arch.github.io/habit-tracker/

## Fitur

- **Tambah kebiasaan** — isi nama, pilih emoji (opsional).
- **Checklist harian** — centang kotak "sudah dikerjakan hari ini" di tiap kebiasaan.
- **Streak otomatis** — hitungan berapa hari berturut-turut kebiasaan dicentang.
- **Riwayat 7 hari** — grid kotak 7 hari terakhir per kebiasaan; kotaknya bisa diklik untuk mengubah catatan hari-hari lalu.
- **Hapus dengan konfirmasi** — kebiasaan tidak langsung hilang, ada dialog konfirmasi dulu.
- **Data di localStorage** — semuanya tersimpan di browser sendiri, tidak dikirim ke server mana pun.

Desain memakai palet tiga warna: putih sebagai dasar, biru cerah untuk aksi utama, dan pink cerah sebagai aksen.

## Cara Menjalankan

Paling gampang: buka langsung halaman live di **https://quyrazaramdani-arch.github.io/habit-tracker/**

Kalau mau menjalankan di komputer sendiri:

1. Download atau clone repo ini:
   ```bash
   git clone https://github.com/quyrazaramdani-arch/habit-tracker.git
   cd habit-tracker
   ```
2. Buka file `index.html` di browser (dobel-klik saja, tidak perlu server).

Data yang kamu masukkan tersimpan di browser yang dipakai. Kalau ganti browser atau hapus data browser, datanya ikut hilang.

## Cara Deploy (GitHub Pages)

Repo ini ter-deploy otomatis ke GitHub Pages setiap ada commit baru di branch `main`, memakai GitHub Actions (file: `.github/workflows/pages.yml`).

Kalau ingin menyalin pola ini ke repo lain:

1. Buat folder `.github/workflows/` di repo, lalu salin `pages.yml` dari repo ini.
2. Aktifkan Pages sekali saja: **Settings → Pages → Build and deployment → Source: GitHub Actions** (langkah ini hanya bisa dilakukan pemilik repo).
3. Selesai — setiap push ke `main` akan otomatis membangun dan men-deploy situs dalam 1–2 menit.

## Struktur Proyek

```
habit-tracker/
├── index.html                  → struktur halaman
├── style.css                   → tampilan (CSS murni)
├── script.js                   → logika aplikasi (JS murni)
└── .github/
    └── workflows/
        └── pages.yml           → deploy otomatis ke GitHub Pages
```

## Lisensi

Bebas dipakai dan dimodifikasi untuk belajar.
