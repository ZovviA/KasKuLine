# Fitur dan Pengujian Internal

## Fitur
1. Login terpisah admin dan pengguna biasa.
2. Dashboard kedua role dengan total pemasukan, pengeluaran, dan `TOTAL KESELURUHAN` (pemasukan dikurangi pengeluaran).
3. Manajemen anggota oleh admin.
4. Status pembayaran mingguan Lunas / Tidak jadi; status awal Belum bayar.
5. Pembayaran baru dimulai setiap Senin; histori minggu sebelumnya tetap disimpan.
6. Informasi tanggal mulai pembayaran (Senin) dan hari terakhir pembayaran (Minggu).
7. Catatan pengeluaran permanen, pencarian, dan tampilan baca-saja untuk user.
8. Halaman Buku Kas yang menggabungkan histori pembayaran dan pengeluaran, dengan pencarian dan ekspor Excel untuk kedua role.
9. Ekspor Excel pembayaran mingguan untuk admin dan user.
10. Pengaturan kelas dan tema terang/gelap.

## Pembagian akses
- Admin dapat melihat, menambah, dan mengubah data melalui halaman yang sesuai.
- User hanya dapat melihat dan mengunduh Excel. API POST pengeluaran dan pembayaran memerlukan role admin.
- Arsip buku kas tidak menyediakan fitur hapus.

## Skenario pengujian yang perlu dilakukan
- Login admin dan user; pastikan user tidak dapat mengakses halaman/API admin.
- Tandai siswa Lunas; pastikan pemasukan dan saldo keseluruhan bertambah.
- Tambahkan pengeluaran; pastikan total pengeluaran bertambah dan saldo berkurang.
- Buka Buku Kas dengan kedua role; cari nama siswa atau deskripsi pengeluaran; unduh Excel.
- Periksa tanggal Senin sebagai awal periode dan Minggu sebagai hari terakhir.
- Uji periode Senin berikutnya di lingkungan uji; status periode baru harus Belum bayar, sedangkan pemasukan, pengeluaran, dan buku kas lama tidak berubah.
- Pastikan akun user tidak dapat mengirim POST untuk mengubah data.

Catatan: jalankan file SQL yang diperbarui di DBeaver sebelum menjalankan versi aplikasi ini. Uji langsung di database lokal sebelum digunakan sebagai pencatatan resmi kelas.
