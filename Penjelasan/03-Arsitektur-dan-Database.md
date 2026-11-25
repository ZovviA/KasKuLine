# Arsitektur dan Database

## Teknologi
- Next.js App Router dan React untuk halaman serta API.
- TypeScript untuk tipe data.
- PostgreSQL sebagai database dan `pg` untuk koneksi.
- Lucide React untuk ikon, Framer Motion tersedia untuk animasi, dan XLSX untuk ekspor Excel.

## Tabel
- `settings`: identitas kelas dan nominal iuran mingguan.
- `members`: data siswa; anggota dinonaktifkan (soft delete) agar histori tidak hilang.
- `payments`: satu status per anggota per minggu, termasuk status default `Belum bayar`. Nilai `amount` menyimpan nominal iuran saat pembayaran dinyatakan Lunas.
- `expenses`: arsip pengeluaran permanen.

## Periode pembayaran
Periode dihitung dari hari Senin lokal. Saat endpoint pembayaran dibuka, sistem membuat status awal `Belum bayar` untuk semua anggota aktif pada periode itu. Data minggu lama tidak dihapus. Pemasukan dihitung dari pembayaran berstatus Lunas sepanjang riwayat; pengeluaran dijumlahkan dari seluruh tabel expenses.

## Buku Kas
Endpoint `/api/ledger` menggabungkan semua status pembayaran (Lunas, Tidak jadi, Belum bayar) dan semua pengeluaran. Halaman Buku Kas bersifat baca-saja untuk admin maupun user dan mendukung pencarian serta ekspor Excel. Tidak tersedia endpoint penghapusan arsip.

## Hak akses
- Admin: melihat dan mengelola anggota, pembayaran, pengeluaran, pengaturan, dashboard, dan buku kas.
- User: melihat dashboard, status pembayaran, pengeluaran, buku kas, serta mengunduh Excel. API perubahan tetap memeriksa role di server.
