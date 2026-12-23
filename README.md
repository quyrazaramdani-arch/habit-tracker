# Habit Planner — Pelacak Kebiasaan

Web app ringan untuk menyusun rutinitas harian. Dibuat dengan **HTML, CSS, dan JavaScript murni**, tanpa framework atau library eksternal.

Proyek ke-2 latihan vibe coding. Proyek pertama: [catatan-transaksi](https://github.com/quyrazaramdani-arch/catatan-transaksi).

## Fitur

- **Planner harian** dengan daftar kebiasaan yang bisa dicentang.
- **Ringkasan progres**: jumlah tugas selesai, kebiasaan aktif, persentase progres, dan streak terpanjang.
- **Grafik mingguan** untuk melihat jumlah kebiasaan selesai per hari.
- **Riwayat 7 hari** pada setiap kebiasaan, kotaknya bisa diklik untuk memperbarui catatan.
- **Tambah dan hapus kebiasaan**, dengan konfirmasi sebelum menghapus.
- **Penyimpanan lokal** lewat localStorage. Data tetap di browser/perangkat dan tidak dikirim ke server.
- **Tampilan responsif** untuk desktop dan HP, tanpa stiker atau emoji dekoratif.

## Cara Menjalankan

Buka aplikasi live: **https://quyrazaramdani-arch.github.io/habit-tracker/**

Atau unduh/clone repo ini lalu buka `index.html` di browser:

```bash
git clone https://github.com/quyrazaramdani-arch/habit-tracker.git
cd habit-tracker
```

Data tersimpan di browser yang digunakan. Data tidak otomatis ikut pindah bila berganti browser/perangkat atau menghapus data browser.

## Cara Deploy

Repo ini memakai GitHub Pages melalui GitHub Actions. Workflow berada di `.github/workflows/pages.yml` dan otomatis berjalan setiap ada perubahan di branch `main`.

Untuk mengaktifkan pola yang sama di repo lain:

1. Salin workflow `pages.yml` ke folder `.github/workflows/`.
2. Di pengaturan repo, buka **Settings → Pages → Build and deployment** lalu atur **Source: GitHub Actions**.
3. Setelah itu, perubahan yang masuk ke `main` akan otomatis di-deploy.
