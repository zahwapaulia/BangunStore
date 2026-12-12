/* ============================================================
   dashboard.js — Stats, charts (Chart.js) — MONOCHROME
   ============================================================ */

/* Palet monochrome untuk chart */
const MONO_CHART = {
  white: '#ffffff',
  light: '#d4d4d4',
  mid: '#a3a3a3',
  gray: '#737373',
  dark: '#525252',
  dim: '#3a3a3a',
  faint: 'rgba(255,255,255,0.10)'
};

document.addEventListener('DOMContentLoaded', () => {
  // Pastikan kita berada di halaman dashboard (ada elemen statProducts)
  if (!document.getElementById('statProducts')) return;

  // Jalankan render
  renderStats();
  renderRecentSales();
  
  // Beri sedikit jeda agar layout HTML & CSS selesai dirender sebelum Chart.js menggambar
  setTimeout(() => {
    renderCharts();
  }, 100);
});

function renderStats() {
  const products = Store.getProducts();
  const sales = Store.getSales();

  const lowStock = products.filter(p => p.stock > 0 && p.stock <= 10).length;
  const revenue = sales.reduce((sum, s) => sum + s.total, 0);

  // Menggunakan anime.js untuk animasi angka
  animateValue(document.getElementById('statProducts'), 0, products.length);
  animateValue(document.getElementById('statLowStock'), 0, lowStock);
  animateValue(document.getElementById('statSales'), 0, sales.length);
  animateValue(document.getElementById('statRevenue'), 0, revenue, true);
}

function renderRecentSales() {
  const sales = Store.getSales()
    .slice()
    .sort((a, b) => new Date(b.date) - new Date(a.date))
    .slice(0, 6);
    
  const tbody = document.getElementById('recentSalesBody');
  if (!tbody) return;

  if (!sales.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="empty">Belum ada transaksi</td></tr>';
    return;
  }
  
  tbody.innerHTML = sales.map(s => `
    <tr>
      <td><strong>${s.id}</strong></td>
      <td>${s.customer}</td>
      <td>${formatDate(s.date)}</td>
      <td>${s.items.reduce((n, i) => n + i.qty, 0)} item</td>
      <td><strong>${formatRupiah(s.total)}</strong></td>
    </tr>
  `).join('');
}

function renderCharts() {
  // Cek apakah library Chart.js berhasil dimuat
  if (typeof Chart === 'undefined') {
    console.warn('Chart.js belum dimuat. Pastikan koneksi internet stabil.');
    return;
  }

  Chart.defaults.color = '#8a8a8a';
  Chart.defaults.font.family = 'Inter, sans-serif';
  Chart.defaults.borderColor = '#2a2a2a';

  buildSalesChart();
  buildCategoryChart();
  buildTopProductsChart();
  buildStockChart();
}

/* -------- Line: Sales last 7 days (white gradient) -------- */
function buildSalesChart() {
  const el = document.getElementById('salesChart');
  if (!el) return;

  const sales = Store.getSales();
  const days = [];
  const totals = [];

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    days.push(formatDateShort(d.toISOString()));
    
    const total = sales
      .filter(s => s.date && s.date.slice(0, 10) === key)
      .reduce((sum, s) => sum + s.total, 0);
    totals.push(total);
  }

  const ctx = el.getContext('2d');
  const grad = ctx.createLinearGradient(0, 0, 0, 240);
  grad.addColorStop(0, 'rgba(255,255,255,0.25)');
  grad.addColorStop(1, 'rgba(255,255,255,0.00)');

  new Chart(ctx, {
    type: 'line',
    data: {
      labels: days,
      datasets: [{
        label: 'Pendapatan',
        data: totals,
        borderColor: MONO_CHART.white,
        backgroundColor: grad,
        tension: 0.4,
        fill: true,
        pointBackgroundColor: MONO_CHART.white,
        pointBorderColor: '#0a0a0a',
        pointBorderWidth: 2,
        pointRadius: 5,
        pointHoverRadius: 7,
        borderWidth: 2.5
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          backgroundColor: '#181818', borderColor: '#2a2a2a', borderWidth: 1,
          titleColor: '#fafafa', bodyColor: '#d4d4d4',
          callbacks: { label: (c) => formatRupiah(c.parsed.y) }
        }
      },
      scales: {
        x: { grid: { color: '#1f1f1f' }, ticks: { color: '#8a8a8a' } },
        y: { grid: { color: '#1f1f1f' }, ticks: { color: '#8a8a8a', callback: (v) => 'Rp ' + (v / 1000) + 'k' } }
      }
    }
  });
}

/* -------- Doughnut: Category distribution (grayscale) -------- */
function buildCategoryChart() {
  const el = document.getElementById('categoryChart');
  if (!el) return;

  const products = Store.getProducts();
  const counts = {};
  products.forEach(p => {
    counts[p.category] = (counts[p.category] || 0) + 1;
  });

  const entries = Object.entries(counts).sort((a, b) => b[1] - a[1]);
  const labels = entries.map(e => e[0]);
  const values = entries.map(e => e[1]);

  const shades = [MONO_CHART.white, MONO_CHART.light, MONO_CHART.mid, MONO_CHART.gray, MONO_CHART.dark];

  new Chart(el, {
    type: 'doughnut',
    data: {
      labels: labels.length ? labels : ['Belum ada produk'],
      datasets: [{
        data: values.length ? values : [1],
        backgroundColor: shades.slice(0, Math.max(1, labels.length)),
        borderColor: '#181818',
        borderWidth: 3
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'bottom', labels: { color: '#a3a3a3', boxWidth: 10, padding: 12 } },
        tooltip: { backgroundColor: '#181818', borderColor: '#2a2a2a', borderWidth: 1, titleColor: '#fafafa', bodyColor: '#d4d4d4' }
      },
      cutout: '65%'
    }
  });
}

/* -------- Bar: Top 5 products (white) -------- */
function buildTopProductsChart() {
  const el = document.getElementById('topProductsChart');
  if (!el) return;

  const sales = Store.getSales();
  const totals = {};

  sales.forEach(s => {
    if (!s.items) return;
    s.items.forEach(i => {
      if (!totals[i.name]) totals[i.name] = { qty: 0, revenue: 0 };
      totals[i.name].qty += i.qty;
      totals[i.name].revenue += i.price * i.qty;
    });
  });

  const sorted = Object.entries(totals)
    .sort((a, b) => b[1].qty - a[1].qty)
    .slice(0, 5);

  new Chart(el, {
    type: 'bar',
    data: {
      labels: sorted.length ? sorted.map(s => s[0].length > 18 ? s[0].slice(0, 18) + '…' : s[0]) : ['Belum ada data'],
      datasets: [{
        label: 'Qty Terjual',
        data: sorted.length ? sorted.map(s => s[1].qty) : [0],
        backgroundColor: MONO_CHART.white,
        hoverBackgroundColor: MONO_CHART.light,
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: { backgroundColor: '#181818', borderColor: '#2a2a2a', borderWidth: 1, titleColor: '#fafafa', bodyColor: '#d4d4d4' }
      },
      scales: {
        x: { grid: { display: false }, ticks: { color: '#8a8a8a' } },
        y: { grid: { color: '#1f1f1f' }, ticks: { color: '#8a8a8a' }, beginAtZero: true }
      }
    }
  });
}

/* -------- Bar horizontal: Stock status (grayscale) -------- */
function buildStockChart() {
  const el = document.getElementById('stockChart');
  if (!el) return;

  const products = Store.getProducts();
  const out = products.filter(p => p.stock === 0).length;
  const low = products.filter(p => p.stock > 0 && p.stock <= 10).length;
  const ok = products.filter(p => p.stock > 10).length;

  new Chart(el, {
    type: 'bar',
    data: {
      labels: ['Habis', 'Rendah', 'Aman'],
      datasets: [{
        data: [out, low, ok],
        backgroundColor: [MONO_CHART.dark, MONO_CHART.mid, MONO_CHART.white],
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      indexAxis: 'y',
      plugins: {
        legend: { display: false },
        tooltip: { backgroundColor: '#181818', borderColor: '#2a2a2a', borderWidth: 1, titleColor: '#fafafa', bodyColor: '#d4d4d4' }
      },
      scales: {
        x: { grid: { color: '#1f1f1f' }, ticks: { color: '#8a8a8a' }, beginAtZero: true },
        y: { grid: { display: false }, ticks: { color: '#a3a3a3' } }
      }
    }
  });
}