# Development Plan — Mini E-Commerce & Realtime Dashboard

Rencana pengembangan disusun berdasarkan `prd.md` dan `erd.md`, mengikuti tech stack **Next.js (frontend & backend) + Supabase (database & realtime) + Vercel (deployment)**.

## 1. Ringkasan Pendekatan

- Monorepo Next.js (App Router) — halaman publik (customer) dan area admin (`/admin/*`) dalam satu proyek.
- Supabase sebagai database (Postgres), autentikasi admin, dan sumber **realtime subscription** untuk dashboard.
- Skema database mengikuti 5 entitas di `erd.md`: `admin`, `products`, `order`, `order_item`, `payment`.
- Fitur "Must Have" dikerjakan lebih dulu (MVP), "Nice to Have" menyusul jika waktu memungkinkan.

## 2. Fase Pengembangan

### Fase 0 — Setup Proyek
- Inisialisasi project Next.js + konfigurasi Supabase client (env vars, keys).
- Buat schema database di Supabase sesuai `erd.md` (tabel, PK/FK, constraint).
- Setup autentikasi admin via Supabase Auth.
- Setup deployment awal ke Vercel (CI/CD dari repo).

### Fase 1 — Sisi Publik / Customer (MVP)
Mengacu ke FR-01, FR-02, FR-03, FR-04.
- Halaman katalog produk (`products`): nama, harga, stok, gambar.
- Keranjang belanja multi-produk (state di client, quantity per item).
- Form checkout tanpa login (guest): data pemesan → `order`.
- Simpan `order` + `order_item` ke database.
- Integrasi Midtrans Snap untuk proses pembayaran → simpan `snap_token`, `midtrans_order_id`.
- Halaman/status konfirmasi setelah pesanan terkirim (dasar untuk FR-10).

### Fase 2 — Sisi Admin & Dashboard Realtime (MVP)
Mengacu ke FR-05, FR-06, FR-07, FR-08, FR-09.
- Halaman login admin (area terproteksi, middleware auth check).
- Tabel rincian transaksi (produk, quantity, total, waktu, status), dengan Supabase Realtime subscription agar update otomatis tanpa reload.
- Ringkasan statistik: total penjualan, jumlah order, produk terlaris.
- Grafik tren penjualan (chart library, mis. Recharts) berbasis data `order` & `order_item`.
- CRUD produk

### Fase 3 — Integrasi Pembayaran & Webhook
Mengacu ke FR-04.
- Endpoint webhook Midtrans untuk menerima notifikasi status transaksi.
- Simpan/update data ke tabel `payment` (`transaction_status`, `gross_amount`, `raw_response`, dll).
- Update `order_status` pada `order` berdasarkan status pembayaran.

### Fase 4 — Fitur Tambahan (Nice to Have)
Mengacu ke FR-10, FR-11, FR-12.
- Notifikasi visual status pesanan yang lebih lengkap (toast/modal sukses-gagal).
- CRUD manajemen produk oleh admin (tambah/ubah/hapus).
- Filter & pencarian transaksi berdasarkan tanggal/status di dashboard admin.

### Fase 5 — QA, Non-Functional, & Rilis
- Uji responsif di mobile & desktop.
- Uji latensi update dashboard realtime (target < 5 detik).
- Uji alur checkout end-to-end (target < 2 menit, success rate > 95%).
- Validasi input di server-side (mencegah data pesanan tidak valid tersimpan).
- Uji konkurensi (banyak order masuk bersamaan) untuk konsistensi data.
- Pastikan seluruh halaman admin ter-proteksi autentikasi (100%).
- Deploy final ke Vercel + verifikasi environment production.

## 3. Prioritas Fitur (dari PRD)

| Prioritas | Fitur |
|---|---|
| Must Have | FR-01 s/d FR-09 (katalog, guest checkout, multi-produk, submit pesanan, login admin, dashboard realtime, tabel transaksi, summary, grafik) |
| Nice to Have | FR-10, FR-11, FR-12 (notifikasi status, CRUD produk, filter & pencarian) |

## 4. Pemetaan ke Skema Database (dari `erd.md`)

| Fase | Tabel yang Digunakan |
|---|---|
| Fase 1 (Customer) | `products`, `order`, `order_item` |
| Fase 2 (Admin Dashboard) | `admin`, `order`, `order_item`, `products` |
| Fase 3 (Pembayaran) | `order`, `payment` |
| Fase 4 (CRUD Produk) | `admin`, `products` |

## 5. Target Keberhasilan (Success Metrics, dari PRD)

- Checkout guest selesai < 2 menit.
- Update dashboard realtime tampil < 5 detik setelah order masuk.
- Success rate checkout > 95%.
- 100% halaman admin terproteksi autentikasi.