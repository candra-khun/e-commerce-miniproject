# ERD — Mini E-Commerce & Realtime Dashboard

Entity Relationship Diagram untuk proyek Mini E-Commerce and Realtime Dashboard, hasil digitalisasi dari diagram ERD pada dokumen sumber.

## Diagram (Mermaid)

```mermaid
erDiagram
    ADMIN ||--o{ PRODUCTS : mengelola
    PRODUCTS ||--o{ ORDER_ITEM : tercatat
    ORDER ||--o{ ORDER_ITEM : memiliki
    ORDER ||--o{ PAYMENT : "dibayar melalui"

    ADMIN {
        id id PK
        string email
        string password
        timestamp created_at
    }

    PRODUCTS {
        id id PK
        id admin_id FK
        string name
        int stok
        string deskription
        decimal price
        string img
        timestamp created_at
    }

    ORDER {
        id id PK
        string customer_name
        string customer_email
        string customer_address
        decimal total_amount
        string midtrans_order_id
        string snap_token
        string order_status
        timestamp update_at
    }

    ORDER_ITEM {
        id id PK
        id order_id FK
        id product_id FK
        int quantity
        decimal price_at_purches
        decimal subtotal
    }

    PAYMENT {
        id id PK
        id order_id FK
        string midtrans_transaction_id
        string transaction_status
        string pyment_type
        decimal gross_amount
        timestamp transation_time
        string raw_response
        timestamp created_at
    }
```

## Entitas & Atribut

### 1. `admin`
Menyimpan data pengelola toko (admin).

| Atribut | Tipe | Keterangan |
|---|---|---|
| `id` | PK | Identifier unik admin |
| `email` | string | Email login admin |
| `password` | string | Password (harus di-hash) |
| `created_at` | timestamp | Waktu akun dibuat |

### 2. `products`
Menyimpan data produk yang dijual.

| Atribut | Tipe | Keterangan |
|---|---|---|
| `id` | PK | Identifier unik produk |
| `admin_id` | FK → admin.id | Admin yang mengelola produk |
| `name` | string | Nama produk |
| `stok` | int | Jumlah stok tersedia |
| `deskription` | string | Deskripsi produk |
| `price` | decimal | Harga produk |
| `img` | string | URL/path gambar produk |
| `created_at` | timestamp | Waktu produk dibuat |

### 3. `order`
Menyimpan data pesanan dari customer (guest).

| Atribut | Tipe | Keterangan |
|---|---|---|
| `id` | PK | Identifier unik order |
| `customer_name` | string | Nama pemesan |
| `customer_email` | string | Email pemesan |
| `customer_address` | string | Alamat pemesan |
| `total_amount` | decimal | Total nilai pesanan |
| `midtrans_order_id` | string | ID order pada Midtrans |
| `snap_token` | string | Token Snap Midtrans |
| `order_status` | string | Status pesanan |
| `update_at` | timestamp | Waktu terakhir diperbarui |

### 4. `order_item`
Rincian produk dalam setiap order (mendukung multi-produk).

| Atribut | Tipe | Keterangan |
|---|---|---|
| `id` | PK | Identifier unik item |
| `order_id` | FK → order.id | Order terkait |
| `product_id` | FK → products.id | Produk terkait |
| `quantity` | int | Jumlah produk dipesan |
| `price_at_purches` | decimal | Harga produk saat dibeli |
| `subtotal` | decimal | Subtotal (quantity × harga) |

### 5. `payment`
Menyimpan data transaksi pembayaran dari Midtrans.

| Atribut | Tipe | Keterangan |
|---|---|---|
| `id` | PK | Identifier unik pembayaran |
| `order_id` | FK → order.id | Order yang dibayar |
| `midtrans_transaction_id` | string | ID transaksi Midtrans |
| `transaction_status` | string | Status transaksi |
| `pyment_type` | string | Metode pembayaran |
| `gross_amount` | decimal | Total nominal dibayar |
| `transation_time` | timestamp | Waktu transaksi |
| `raw_response` | string | Respons mentah dari Midtrans (JSON) |
| `created_at` | timestamp | Waktu record dibuat |

## Relasi

| Relasi | Kardinalitas | Deskripsi |
|---|---|---|
| `admin` — `products` (mengelola) | 1 : N | Satu admin dapat mengelola banyak produk |
| `products` — `order_item` (tercatat) | 1 : N | Satu produk dapat tercatat pada banyak item order |
| `order` — `order_item` (memiliki) | 1 : N | Satu order dapat memiliki banyak item produk |
| `order` — `payment` (dibayar melalui) | 1 : N | Satu order dapat memiliki satu/lebih record pembayaran |

> **Catatan**: nama atribut `deskription`, `price_at_purches`, dan `pyment_type` disalin apa adanya dari diagram sumber (kemungkinan typo dari "description", "price_at_purchase", "payment_type") — sesuaikan penulisan saat implementasi skema database jika diperlukan.