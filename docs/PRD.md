# PRD — Mini E-Commerce & Realtime Dashboard

| | |
|---|---|
| **Nama Proyek** | Mini E-Commerce and Realtime Dashboard (Guest Checkout + Admin Dashboard) |
| **Jenis Dokumen** | Product Requirement Document (PRD) — Sederhana |
| **Konteks** | Tes Teknis Mini Project — Amarta Wiraguna Mandiri |
| **Tanggal** | 14 Agustus 2026 |

---

## 1. Latar Belakang

Dibutuhkan sebuah aplikasi web responsif yang memungkinkan pelanggan melakukan pemesanan produk secara cepat tanpa harus membuat akun (Guest Checkout / Quick Order), sekaligus menyediakan panel admin untuk memantau transaksi dan penjualan secara real-time. Aplikasi ini terdiri dari dua sisi utama: sisi publik (customer) dan sisi terproteksi (admin).

## 2. Tujuan Produk

- Memudahkan customer memesan produk tanpa hambatan proses registrasi/login.
- Mendukung pemesanan lebih dari satu produk dalam satu transaksi (multi-produk).
- Memberikan visibilitas data transaksi dan penjualan kepada admin secara real-time.
- Menyajikan data dalam format yang mudah dipahami: tabel rinci, ringkasan statistik, dan grafik.

## 3. Target Pengguna & Role

| Role | Deskripsi | Hak Akses Utama |
|---|---|---|
| **Customer (Guest)** | Pengunjung publik yang ingin memesan produk tanpa akun. | Melihat produk, menambah ke keranjang, submit pesanan. |
| **Admin** | Pengelola toko yang memantau transaksi dan penjualan. | Login, melihat dashboard real-time, tabel transaksi, statistik, grafik. |

## 4. Ruang Lingkup (Scope)

### 4.1 Dalam Lingkup (In-Scope)
- Halaman katalog produk publik.
- Alur guest checkout multi-produk (tanpa login).
- Penyimpanan data pesanan ke database.
- Login admin dengan area terproteksi.
- Dashboard admin real-time: tabel transaksi, summary statistik, dan grafik visual.

### 4.2 Luar Lingkup (Out-of-Scope)
- Pembayaran online (payment gateway) — dapat disimulasikan sebagai status pesanan.
- Manajemen pengiriman/logistik.
- Sistem akun/loyalitas untuk customer.

## 5. Fitur Utama & User Story

### 5.1 Guest Checkout
Sebagai customer, saya ingin memesan produk tanpa perlu membuat akun, sehingga saya bisa langsung memilih produk, menentukan quantity, dan mengirim pesanan dengan cepat.

### 5.2 Dukungan Multi-Produk
Sebagai customer, saya ingin dapat memilih lebih dari satu jenis produk dalam satu transaksi, sehingga saya tidak perlu melakukan checkout berulang kali.

### 5.3 Dashboard Admin Real-time
Sebagai admin, saya ingin login ke area terproteksi dan melihat data transaksi serta laporan penjualan yang selalu ter-update, sehingga saya dapat memantau performa penjualan secara langsung melalui tabel, ringkasan statistik, dan grafik visual.

## 6. Functional Requirements

| ID | Requirement | Deskripsi | Prioritas |
|---|---|---|---|
| FR-01 | Katalog Produk | Menampilkan daftar produk beserta nama, harga, stok, dan gambar. | Must Have |
| FR-02 | Guest Checkout | Customer dapat memesan produk tanpa membuat akun / login. | Must Have |
| FR-03 | Keranjang Multi-Produk | Customer dapat menambahkan lebih dari satu jenis produk dan mengatur quantity sebelum checkout. | Must Have |
| FR-04 | Submit Pesanan | Sistem menyimpan data pesanan (produk, quantity, total harga, data pemesan) ke database dan menyediakan proses pembayaran melalui Midtrans Snap. | Must Have |
| FR-05 | Login Admin | Halaman admin diproteksi dan hanya dapat diakses setelah autentikasi berhasil. | Must Have |
| FR-06 | Dashboard Real-time | Data transaksi & penjualan pada dashboard admin ter-update otomatis tanpa reload manual. | Must Have |
| FR-07 | Tabel Rincian Transaksi | Menampilkan daftar transaksi lengkap (produk, quantity, total, waktu, status). | Must Have |
| FR-08 | Ringkasan Statistik (Summary) | Menampilkan ringkasan seperti total penjualan, jumlah order, dan produk terlaris. | Must Have |
| FR-09 | Grafik Visual Penjualan | Menampilkan tren penjualan dalam bentuk grafik (chart) pada dashboard admin. | Must Have |
| FR-10 | Notifikasi Status Pesanan | Konfirmasi visual kepada customer setelah pesanan berhasil dikirim. | Nice to Have |
| FR-11 | Manajemen Produk (CRUD) | Admin dapat menambah, mengubah, dan menghapus data produk. | Nice to Have |
| FR-12 | Filter & Pencarian Transaksi | Admin dapat memfilter transaksi berdasarkan tanggal atau status. | Nice to Have |

## 7. Non-Functional Requirements

- **Responsive**: tampilan optimal di perangkat mobile maupun desktop.
- **Performance**: dashboard admin melakukan update data secara real-time (mis. via subscription/polling) dengan latensi rendah.
- **Security**: halaman admin wajib melalui autentikasi; data pesanan divalidasi sebelum disimpan.
- **Usability**: alur checkout sederhana dan minim langkah (frictionless) bagi guest.
- **Reliability**: transaksi tersimpan konsisten walau diakses bersamaan oleh banyak pengguna.

## 8. Tech Stack

- **Frontend & Backend**: Next.js
- **Database**: Supabase
- **Deployment**: Vercel

## 9. Metrik Keberhasilan (Success Metrics)

| Metrik | Target |
|---|---|
| Waktu penyelesaian checkout (guest) | < 2 menit dari pilih produk hingga pesanan terkirim |
| Latensi update dashboard real-time | Data baru tampil di admin dalam < 5 detik setelah order masuk |
| Tingkat keberhasilan transaksi | > 95% percobaan checkout berhasil tanpa error |
| Aksesibilitas admin | 100% halaman admin terproteksi autentikasi |