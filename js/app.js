/* ============================================================
   app.js — Shared utilities, storage, seed data, animations
   Tema: Monochrome
   ============================================================ */

const STORAGE_KEYS = {
  products: 'bangunstore_products',
  sales: 'bangunstore_sales',
  categories: 'bangunstore_categories'
};

/* ---------- Category structure (object) ---------- */
const CATEGORY_TREE = {
  'Material Dasar': ['Semen', 'Pasir', 'Batu Bata', 'Besi Beton', 'Pipa PVC'],
  'Besi & Logam': ['Besi Hollow', 'Besi Ulir', 'Baja Ringan', 'Paku & Sekrup'],
  'Cat & Finishing': ['Cat Tembok', 'Cat Kayu', 'Perekat & Plamir', 'Keramik'],
  'Alat & Perkakas': ['Tang', 'Palu', 'Bor', 'Gergaji', 'Meteran'],
  'Sanitasi': ['Kran Air', 'Shower', 'Wastafel', 'Toilet']
};

/* ---------- Monochrome palette (shared) ---------- */
const MONO = {
  white: '#ffffff',
  light: '#d4d4d4',
  mid: '#a3a3a3',
  gray: '#737373',
  dark: '#525252',
  dim: '#3a3a3a',
  bg: '#0a0a0a',
  card: '#181818',
  border: '#2a2a2a',
  text: '#fafafa',
  muted: '#8a8a8a'
};

/* ---------- Formatting helpers ---------- */
function formatRupiah(num) {
  return 'Rp ' + Number(num || 0).toLocaleString('id-ID');
}

function formatDate(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' });
}

function formatDateShort(iso) {
  const d = new Date(iso);
  return d.toLocaleDateString('id-ID', { day: '2-digit', month: 'short' });
}

function generateInvoiceId() {
  const now = new Date();
  const y = now.getFullYear().toString().slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(Math.random() * 9000 + 1000);
  return `INV-${y}${m}${d}-${rand}`;
}

function generateProductId() {
  return 'P' + Date.now().toString(36).toUpperCase() + Math.floor(Math.random() * 100);
}

/* ---------- Storage layer ---------- */
const Store = {
  getProducts() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.products) || '[]');
  },
  saveProducts(list) {
    localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(list));
  },
  getSales() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.sales) || '[]');
  },
  saveSales(list) {
    localStorage.setItem(STORAGE_KEYS.sales, JSON.stringify(list));
  }
};

/* ---------- Seed data (first run) ---------- */
function seedData() {
  if (localStorage.getItem(STORAGE_KEYS.products)) return;

  // MENGGUNAKAN GAMBAR LOKAL DARI FOLDER 'assets'
  const products = [
    { id: 'P001', name: 'Semen Gresik 50kg', category: 'Material Dasar', subCategory: 'Semen', price: 65000, stock: 120, unit: 'sak', image: 'assets/semen.jpg' },
    { id: 'P002', name: 'Pasir Bangunan (per m³)', category: 'Material Dasar', subCategory: 'Pasir', price: 250000, stock: 40, unit: 'meter', image: 'assets/pasir.jpg' },
    { id: 'P003', name: 'Batu Bata Merah', category: 'Material Dasar', subCategory: 'Batu Bata', price: 1200, stock: 2000, unit: 'pcs', image: 'assets/batubata.jpg' },
    { id: 'P004', name: 'Besi Beton 10mm', category: 'Material Dasar', subCategory: 'Besi Beton', price: 85000, stock: 60, unit: 'batang', image: 'assets/besibeton.jpg' },
    { id: 'P005', name: 'Pipa PVC 3 inch', category: 'Material Dasar', subCategory: 'Pipa PVC', price: 45000, stock: 8, unit: 'batang', image: 'assets/pipa.jpg' },
    { id: 'P006', name: 'Besi Hollow 2x4', category: 'Besi & Logam', subCategory: 'Besi Hollow', price: 95000, stock: 35, unit: 'batang', image: 'assets/hollow.jpg' },
    { id: 'P007', name: 'Baja Ringan C75', category: 'Besi & Logam', subCategory: 'Baja Ringan', price: 78000, stock: 50, unit: 'batang', image: 'assets/bajaringan.jpg' },
    { id: 'P008', name: 'Paku Beton 5cm', category: 'Besi & Logam', subCategory: 'Paku & Sekrup', price: 12000, stock: 200, unit: 'pcs', image: 'assets/paku.jpg' },
    { id: 'P009', name: 'Cat Tembok Avitex 5kg', category: 'Cat & Finishing', subCategory: 'Cat Tembok', price: 135000, stock: 25, unit: 'kaleng', image: 'assets/cattembok.jpg' },
    { id: 'P010', name: 'Cat Kayu Propan 1kg', category: 'Cat & Finishing', subCategory: 'Cat Kayu', price: 55000, stock: 18, unit: 'kaleng', image: 'assets/catkayu.jpg' },
    { id: 'P011', name: 'Keramik 60x60 Putih', category: 'Cat & Finishing', subCategory: 'Keramik', price: 85000, stock: 90, unit: 'pcs', image: 'assets/keramik.jpg' },
    { id: 'P012', name: 'Tang Kombinasi 8"', category: 'Alat & Perkakas', subCategory: 'Tang', price: 65000, stock: 22, unit: 'pcs', image: 'assets/tang.jpg' },
    { id: 'P013', name: 'Bor Listrik Bosch', category: 'Alat & Perkakas', subCategory: 'Bor', price: 650000, stock: 6, unit: 'pcs', image: 'assets/bor.jpg' },
    { id: 'P014', name: 'Meteran 5m', category: 'Alat & Perkakas', subCategory: 'Meteran', price: 25000, stock: 45, unit: 'pcs', image: 'assets/meteran.jpg' },
    { id: 'P015', name: 'Kran Air Stainless', category: 'Sanitasi', subCategory: 'Kran Air', price: 85000, stock: 30, unit: 'pcs', image: 'assets/kran.jpg' },
    { id: 'P016', name: 'Shower Set Kamar Mandi', category: 'Sanitasi', subCategory: 'Shower', price: 320000, stock: 12, unit: 'set', image: 'assets/shower.jpg' }
  ];

  /* Seed sample sales (last 7 days) - Diskon Dihapus */
  const sales = [];
  const names = ['Pak Budi', 'Bu Siti', 'Pak Andi', 'Bu Rina', 'Pak Joko', 'Bu Dewi', 'Pak Agus'];
  for (let i = 6; i >= 0; i--) {
    const date = new Date();
    date.setDate(date.getDate() - i);
    const txCount = Math.floor(Math.random() * 3) + 1;
    for (let t = 0; t < txCount; t++) {
      const p = products[Math.floor(Math.random() * products.length)];
      const qty = Math.floor(Math.random() * 5) + 1;
      const subtotal = p.price * qty;
      
      sales.push({
        id: generateInvoiceId() + t,
        customer: names[Math.floor(Math.random() * names.length)],
        date: date.toISOString(),
        payment: ['Cash', 'Transfer', 'QRIS'][Math.floor(Math.random() * 3)],
        items: [{ productId: p.id, name: p.name, price: p.price, qty, unit: p.unit }],
        subtotal: subtotal,
        discount: 0,
        total: subtotal
      });
    }
  }

  Store.saveProducts(products);
  Store.saveSales(sales);
}

/* ---------- Reveal animations (IntersectionObserver) ---------- */
function initReveal() {
  const els = document.querySelectorAll('.reveal');
  if (!els.length) return;
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        io.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  els.forEach((el) => io.observe(el));
}

/* ---------- Count-up with anime.js ---------- */
function animateValue(el, from, to, isCurrency = false) {
  if (!el) return;
  const obj = { val: from };
  anime({
    targets: obj,
    val: to,
    duration: 1200,
    easing: 'easeOutQuart',
    update: () => {
      el.textContent = isCurrency
        ? formatRupiah(Math.floor(obj.val))
        : Math.floor(obj.val).toLocaleString('id-ID');
    }
  });
}

/* ---------- Mobile nav ---------- */
function initMobileNav() {
  const toggle = document.getElementById('menuToggle');
  const links = document.querySelector('.nav-links');
  if (!toggle || !links) return;
  toggle.addEventListener('click', () => links.classList.toggle('open'));
}

/* ---------- Toast (monochrome: white bg, black text) ---------- */
function showToast(msg) {
  const $toast = $('<div></div>')
    .text(msg)
    .css({
      position: 'fixed', bottom: '24px', right: '24px',
      background: MONO.text,          
      color: MONO.bg,                 
      padding: '14px 22px',
      borderRadius: '12px',
      fontWeight: 700,
      zIndex: 9999,
      boxShadow: '0 10px 30px rgba(0,0,0,0.6)',
      border: '1px solid #ffffff',
      pointerEvents: 'none'
    })
    .appendTo('body');

  anime({
    targets: $toast[0],
    translateY: [20, 0],
    opacity: [0, 1],
    duration: 400,
    easing: 'easeOutQuart'
  });

  setTimeout(() => {
    anime({
      targets: $toast[0],
      translateY: [0, 20],
      opacity: [1, 0],
      duration: 300,
      easing: 'easeInQuart',
      complete: () => $toast.remove()
    });
  }, 2300);
}

/* ---------- Bootstrap ---------- */
document.addEventListener('DOMContentLoaded', () => {
  seedData();
  initReveal();
  initMobileNav();

  $(document)
    .on('mouseenter', '.stat-card, .product-card', function () {
      $(this).stop().animate({ opacity: 0.96 }, 150);
    })
    .on('mouseleave', '.stat-card, .product-card', function () {
      $(this).stop().animate({ opacity: 1 }, 150);
    });
});