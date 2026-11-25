# Panduan Penggunaan KasKuLine

## Pembaruan database
Jika memakai database dari versi KasKuLine sebelumnya, jalankan kembali `sql/kaskuline.sql` pada database yang sama. File ini menambahkan kolom nominal arsip dan status default `Belum bayar` tanpa menghapus catatan lama.

## Menjalankan aplikasi
1. Pastikan `.env.local` berisi `DATABASE_URL`, `ADMIN_PASSWORD`, `USER_PASSWORD`, dan `SESSION_SECRET`.
2. Jalankan `pnpm install` jika dependensi belum dipasang.
3. Jalankan `pnpm dev`, lalu buka `http://localhost:3000`.

## Peran
Admin mengelola data. User hanya melihat dashboard, pembayaran, pengeluaran, dan buku kas serta mengunduh Excel.

## Siklus pembayaran
Periode aktif dimulai setiap Senin. Status minggu baru otomatis tampil Belum bayar ketika data periode itu dimuat. Histori pembayaran, pemasukan, dan pengeluaran dari periode lama tetap disimpan.
