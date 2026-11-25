# Struktur Proyek

- `app/`: halaman Next.js dan API route.
- `app/api/`: endpoint autentikasi, anggota, pembayaran, pengeluaran, pengaturan, dan ringkasan.
- `components/`: komponen antarmuka bersama seperti navigasi dan tema.
- `lib/`: koneksi PostgreSQL, autentikasi, dan perhitungan minggu.
- `sql/`: skema database yang dijalankan melalui DBeaver.
- `Penjelasan/`: dokumentasi proyek dalam Markdown.
- `.env.local`: konfigurasi rahasia lokal, jangan diunggah ke GitHub.

- `middleware.ts`: memvalidasi sesi dan membatasi akses halaman berdasarkan role sebelum halaman dirender.
- `app/api/auth/session/route.ts`: menyediakan role dari cookie sesi yang sudah diverifikasi untuk navigasi aplikasi.


## Penambahan versi pengembangan
- `app/ledger/page.tsx`: halaman buku kas gabungan untuk arsip pembayaran dan pengeluaran, pencarian, dan ekspor Excel.
- `app/api/ledger/route.ts`: API baca-saja untuk menggabungkan histori keuangan.
- `app/api/summary/route.ts`: ringkasan saldo sepanjang waktu untuk admin dan pengguna.
- `lib/week.ts`: menghitung Senin sebagai awal periode dan Minggu sebagai hari terakhir periode.
