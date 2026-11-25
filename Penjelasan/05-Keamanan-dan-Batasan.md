# Keamanan dan Batasan MVP

- Password admin dan pengguna disimpan di environment server, bukan di source code.
- Cookie sesi memakai HttpOnly, SameSite Lax, dan tanda tangan HMAC dari `SESSION_SECRET`.
- `middleware.ts` memeriksa sesi sebelum halaman dibuka. Pengguna biasa hanya dapat membuka halaman siswa; halaman dashboard, pembayaran, anggota, pengeluaran, dan pengaturan khusus admin.
- Navigasi hanya menampilkan menu yang sesuai dengan role yang dikonfirmasi oleh endpoint sesi server.
- Endpoint tulis dan endpoint data administratif memeriksa role admin di server. Endpoint pembayaran GET hanya dapat dibaca oleh pengguna yang sudah login.
- Jangan mengunggah `.env.local` ke repositori publik.
- Untuk penggunaan produksi, tambahkan hashing password, rate limiting, audit log, backup database, dan pengelolaan akun individual.
- Tema disimpan di localStorage sehingga pengaturan berlaku per browser/perangkat.
- Ekspor Excel berjalan di browser berdasarkan data periode yang sedang dimuat.

## Pembagian akses

| Halaman | Admin | Pengguna biasa |
|---|---|---|
| Dashboard | Ya | Tidak |
| Pembayaran (kelola) | Ya | Tidak |
| Anggota | Ya | Tidak |
| Pengeluaran | Ya | Tidak |
| Halaman siswa | Ya | Ya |
| Pengaturan kelas | Ya | Tidak |
| Ganti tema | Ya | Ya, melalui tombol tema di bagian atas |
