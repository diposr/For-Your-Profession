# Data Simulasi #1: Rumah Rapi (fiktif), Januari–Desember 2026

Semua data di folder ini **sintetis** (dibuat program). Tidak ada data pribadi orang sungguhan. Format: CSV, pemisah koma, encoding UTF-8, tanggal `YYYY-MM-DD`, uang dalam Rupiah tanpa desimal.

| File | Isi | Kunci |
|---|---|---|
| `orders.csv` | Satu baris per order | `order_id` |
| `order_items.csv` | Produk di dalam setiap order | `order_id` + `product_id` |
| `products.csv` | Katalog produk | `product_id` |
| `customers.csv` | Pelanggan, termasuk yang mendaftar sebelum 2026 | `customer_id` |
| `marketing_spend.csv` | Belanja iklan per channel berbayar per bulan | `month` + `channel` |

## `orders.csv`

| Kolom | Arti |
|---|---|
| `order_id` | ID order |
| `order_date` | Tanggal order dibuat |
| `customer_id` | ID pelanggan (relasi ke `customers.csv`) |
| `city` | Kota tujuan pengiriman |
| `payment_method` | `e_wallet`, `virtual_account`, `cod`, `credit_card`, `paylater` |
| `status` | `completed`, `cancelled`, `refunded` |
| `items_subtotal` | Total harga barang sebelum diskon. Sama dengan jumlah `quantity × unit_price` di `order_items.csv` |
| `discount_amount` | Potongan voucher |
| `shipping_fee` | Ongkir yang dibayar pelanggan (0 = gratis ongkir) |

## `order_items.csv`

| Kolom | Arti |
|---|---|
| `order_id` | Relasi ke `orders.csv` |
| `product_id` | Relasi ke `products.csv` |
| `quantity` | Jumlah unit |
| `unit_price` | Harga per unit saat order |

## `products.csv`

| Kolom | Arti |
|---|---|
| `product_id` | ID produk (prefiks = kategori) |
| `product_name` | Nama produk |
| `category` | Dapur, Penyimpanan, Kamar Tidur, Kamar Mandi, Dekorasi, Kebersihan |
| `list_price` | Harga katalog |

## `customers.csv`

| Kolom | Arti |
|---|---|
| `customer_id` | ID pelanggan |
| `signup_date` | Tanggal pelanggan mendaftar, **sama dengan tanggal order pertamanya** |
| `acquisition_channel` | Dari mana pelanggan pertama kali datang: `organic`, `paid_social`, `paid_search`, `affiliate`, `referral` |
| `city` | Kota utama pelanggan |

## `marketing_spend.csv`

| Kolom | Arti |
|---|---|
| `month` | `YYYY-MM` |
| `channel` | `paid_social`, `paid_search`, `affiliate` (channel `organic` dan `referral` tidak berbayar) |
| `spend_idr` | Belanja iklan bulan itu (Rupiah) |

Data diekspor langsung dari sistem dan **belum dibersihkan**. Definisi revenue dan periode pembanding ada di brief.
