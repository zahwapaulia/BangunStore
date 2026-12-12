# 🏗️ BangunStore — Inventory & Sales Management

Aplikasi web untuk pengelolaan toko material bangunan: mencatat produk, mengelola stok, mencatat transaksi penjualan, dan menampilkan dashboard analytics bergaya Business Intelligence (BI) dengan tema **monochrome**.

> **Tema Project:** Inventory & Sales Management  
> **Study Case:** Toko Material Bangunan  
> **Model:** Individual Project — Business Web Application Development  
> **Tema Visual:** Monochrome (hitam–putih–abu, aksen putih murni)

---

## ✨ Fitur Utama

| # | Fitur | Halaman |
|---|-------|---------|
| 1 | **Dashboard BI** — statistik & 4 chart interaktif (line, doughnut, bar, bar horizontal) | `index.html` |
| 2 | **CRUD Produk** — tambah / edit / hapus produk dengan validasi form | `products.html` |
| 3 | **Filter & Pencarian** — berdasarkan kategori, sub kategori, harga, stok | `products.html` |
| 4 | **Transaksi Penjualan** — keranjang, diskon otomatis, kalkulasi total | `sales.html` |
| 5 | **Riwayat Penjualan** — pencarian invoice/pelanggan, hapus transaksi | `sales.html` |
| 6 | **Auto-deduct Stock** — stok berkurang otomatis saat checkout | `sales.html` |
| 7 | **LocalStorage Persistence** — data tersimpan di browser | all |

---

## 🧱 Teknologi

- **HTML5** + Semantic HTML (`<header>`, `<nav>`, `<main>`, `<section>`, `<article>`, `<footer>`)
- **CSS3** — custom properties, grid, flexbox, responsive design, grayscale filter
- **JavaScript** — function, selection, looping, object, DOM, EventListener
- **jQuery 3.7** — manipulasi DOM, event handling (`.on()`, `.appendTo()`)
- **Chart.js 4** — visualisasi data dashboard (grayscale palette)
- **Anime.js 3.2** — animasi stagger, counter, toast
- **Motion One 10** — ready for micro-interactions (via CDN)
- **LocalStorage** — database sisi klien (tanpa backend)

---

## 📂 Struktur Project
project/
├── index.html # Dashboard (stats + charts + recent sales)
├── products.html # Manajemen produk & stok
├── sales.html # Transaksi penjualan & riwayat
├── css/
│ └── style.css # Styling global (monochrome dark theme)
├── js/
│ ├── app.js # Shared utils, storage, seed data, reveal
│ ├── dashboard.js # Render stats & Chart.js (grayscale)
│ ├── products.js # CRUD produk + filter + validasi
│ └── sales.js # Cart + checkout + riwayat
└── README.md


---

## 🚀 Cara Menjalankan

1. Clone / download seluruh folder project.
2. Pastikan struktur file sesuai gambar di atas.
3. Buka `index.html` di browser modern (Chrome, Edge, Firefox).
4. Data seed (16 produk + transaksi 7 hari terakhir) otomatis dibuat saat pertama kali dibuka.

> Tidak butuh server. Cukup double-click `index.html`.

**Reset data:** buka DevTools → Application → LocalStorage → hapus key `bangunstore_*` → refresh.

---

## 🎨 Design System — Monochrome

| Token | Value |
|-------|-------|
| Background | `#0a0a0a` (near black) |
| Background soft | `#141414` |
| Card | `#181818` |
| Border | `#2a2a2a` |
| Text | `#fafafa` |
| Muted | `#8a8a8a` |
| **Accent** | **`#ffffff` (white)** |
| Accent hover | `#d4d4d4` |
| Warning (stok rendah) | `#a3a3a3` |
| Danger (tombol hapus) | outline white → fill white |
| Font | Inter (Google Fonts) |
| Radius | 16px / 10px |

**Konsep visual:** Editorial monochrome — hitam pekat sebagai kanvas, putih murni sebagai aksen dan CTA, skala abu untuk hierarki sekunder. Gambar produk di-*grayscale* otomatis, lalu berwarna saat hover — memberi fokus pada konten, bukan warna.

**Chart palette (grayscale):** `#ffffff → #d4d4d4 → #a3a3a3 → #737373 → #525252`

**Referensi UI:** [madetodisrupt.com](https://madetodisrupt.com/) — bold typography, dark canvas, high-contrast white accent, smooth motion.

---

## 🖼️ Gambar Produk

Gambar default menggunakan **Unsplash CDN** (bebas pakai) dengan fallback otomatis jika URL gagal load. User bisa memasukkan URL gambar sendiri saat tambah/edit produk. Semua gambar ditampilkan **grayscale** dan kembali berwarna saat card di-hover.

---

## 🧠 Konsep Bisnis

**Alur kerja aplikasi:**
[Master Produk] → [Stok Bertambah/Berkurang]
↓
[Transaksi Penjualan] → [Stok Otomatis Berkurang]
↓
[Dashboard Analytics] → [Insight: revenue, produk terlaris, stok rendah]


**Aturan bisnis:**
- Diskon otomatis 5% jika subtotal > Rp 500.000
- Stok tidak boleh minus (dikurangi saat checkout, di-clamp ke 0)
- Produk dengan stok ≤ 10 dianggap "stok rendah" (warning)
- Produk dengan stok 0 dianggap "stok habis" (danger)
- Qty di keranjang tidak boleh melebihi stok tersedia

---

## ✅ Checklist Ketentuan

- [x] Minimal 3 halaman HTML saling terhubung (index, products, sales)
- [x] Minimal 5 fitur utama (7 fitur diterapkan)
- [x] HTML5 + Semantic HTML
- [x] CSS responsif (breakpoint 1024 / 768 / 480 px)
- [x] Motion.dev + Anime.js terintegrasi
- [x] JavaScript function, selection, looping, object
- [x] DOM + EventListener
- [x] jQuery digunakan (event handler `.on()`, DOM creation `.appendTo()`, animasi hover)
- [x] Validasi form (nama, harga, stok, kategori, sub kategori)
- [x] LocalStorage sebagai database
- [x] Website jalan langsung di browser tanpa backend
- [x] Dashboard + diagram/chart (Chart.js, grayscale palette)
- [x] Gambar produk (Unsplash CDN + fallback + grayscale hover)
- [x] Produk per kategori & sub kategori
- [x] Tema monochrome konsisten

---

## 🐛 Troubleshooting

| Masalah | Solusi |
|---------|--------|
| Data tidak muncul | Buka DevTools → Application → LocalStorage → hapus `bangunstore_*`, refresh |
| Chart tidak tampil | Pastikan CDN Chart.js accessible (butuh internet) |
| Gambar tidak muncul | Ganti URL gambar atau biarkan fallback default |
| Layout mobile rusak | Cek viewport meta tag, gunakan Chrome DevTools mobile view |
| Data dobel saat seed | Seed hanya jalan sekali; hapus `bangunstore_products` untuk re-seed |

---

## 📝 Lisensi

Free for educational use. Unsplash images © their respective photographers. Icons & brand marks are custom.

---

**Built with ❤️ using vanilla web technologies — monochrome edition.**