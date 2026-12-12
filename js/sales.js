/* ============================================================
   sales.js — Keranjang, transaksi, riwayat penjualan
   ============================================================ */

let cart = [];

document.addEventListener('DOMContentLoaded', () => {
  if (!document.getElementById('salesForm')) return;
  populateProductSelect();
  bindEvents();
  renderCart();
  renderHistory();
});

/* -------- Populate product select -------- */
function populateProductSelect() {
  const products = Store.getProducts().filter(p => p.stock > 0);
  const sel = document.getElementById('productSelect');
  sel.innerHTML = '<option value="">-- Pilih produk --</option>';
  products.forEach(p => {
    const opt = document.createElement('option');
    opt.value = p.id;
    opt.textContent = `${p.name} — ${formatRupiah(p.price)} (stok ${p.stock})`;
    sel.appendChild(opt);
  });
}

/* -------- Events -------- */
function bindEvents() {
  document.getElementById('addToCart').addEventListener('click', addToCart);
  document.getElementById('checkoutBtn').addEventListener('click', checkout);
  document.getElementById('historySearch').addEventListener('input', renderHistory);

  // jQuery: hover delete on cart items
  $(document).on('mouseenter', '.cart-item', function () {
    $(this).find('.ci-remove').show();
  }).on('mouseleave', '.cart-item', function () {
    $(this).find('.ci-remove').hide();
  });
}

/* -------- Add to cart -------- */
function addToCart() {
  const productId = document.getElementById('productSelect').value;
  const qty = Number(document.getElementById('qtyInput').value);

  document.getElementById('err-product').textContent = '';

  if (!productId) {
    document.getElementById('err-product').textContent = 'Pilih produk terlebih dahulu';
    return;
  }
  if (!qty || qty < 1) {
    document.getElementById('err-product').textContent = 'Qty minimal 1';
    return;
  }

  const product = Store.getProducts().find(p => p.id === productId);
  if (!product) return;

  const existing = cart.find(c => c.productId === productId);
  const totalQty = (existing ? existing.qty : 0) + qty;

  if (totalQty > product.stock) {
    document.getElementById('err-product').textContent = `Stok tidak cukup (tersedia: ${product.stock})`;
    return;
  }

  if (existing) existing.qty += qty;
  else cart.push({ productId, name: product.name, price: product.price, unit: product.unit, qty });

  document.getElementById('qtyInput').value = 1;
  renderCart();
  showToast(`+${qty} ${product.name}`);
}

/* -------- Render cart -------- */
function renderCart() {
  const list = document.getElementById('cartList');
  document.getElementById('cartCount').textContent = `${cart.length} item`;

  if (!cart.length) {
    list.innerHTML = '<p class="empty">Belum ada produk di keranjang.</p>';
  } else {
    list.innerHTML = cart.map(c => `
      <div class="cart-item">
        <div>
          <div class="ci-name">${c.name}</div>
          <div class="ci-meta">${c.qty} ${c.unit} × ${formatRupiah(c.price)}</div>
        </div>
        <div class="ci-price">${formatRupiah(c.qty * c.price)}</div>
        <button class="ci-remove" data-id="${c.productId}" title="Hapus">✕</button>
      </div>
    `).join('');

    // jQuery delete handler
    $('.ci-remove').off('click').on('click', function () {
      const id = $(this).data('id');
      cart = cart.filter(c => c.productId !== id);
      renderCart();
    });
  }

  updateTotals();
}

/* -------- Totals -------- */
function updateTotals() {
  const subtotal = cart.reduce((s, c) => s + c.price * c.qty, 0);
  
  // Diskon dihapus, total = subtotal
  document.getElementById('subtotal').textContent = formatRupiah(subtotal);
  document.getElementById('total').textContent = formatRupiah(subtotal);
  document.getElementById('checkoutBtn').disabled = cart.length === 0;
}

/* -------- Checkout -------- */
function checkout() {
  const customer = document.getElementById('customer').value.trim();
  const payment = document.getElementById('payment').value;
  document.getElementById('err-customer').textContent = '';

  if (!customer || customer.length < 3) {
    document.getElementById('err-customer').textContent = 'Nama pelanggan minimal 3 karakter';
    return;
  }
  if (!cart.length) {
    showToast('Keranjang masih kosong');
    return;
  }

  const subtotal = cart.reduce((s, c) => s + c.price * c.qty, 0);
  
  // Diskon dihapus, total = subtotal
  const sale = {
    id: generateInvoiceId(),
    customer,
    date: new Date().toISOString(),
    payment,
    items: cart.map(c => ({ productId: c.productId, name: c.name, price: c.price, qty: c.qty, unit: c.unit })),
    subtotal: subtotal,
    discount: 0,
    total: subtotal
  };

  // Save sale
  const sales = Store.getSales();
  sales.push(sale);
  Store.saveSales(sales);

  // Deduct stock
  const products = Store.getProducts();
  cart.forEach(c => {
    const p = products.find(x => x.id === c.productId);
    if (p) p.stock = Math.max(0, p.stock - c.qty);
  });
  Store.saveProducts(products);

  // Reset
  cart = [];
  document.getElementById('customer').value = '';
  document.getElementById('salesForm').reset();
  renderCart();
  renderHistory();
  populateProductSelect();
  showToast(`✅ Transaksi ${sale.id} berhasil — ${formatRupiah(sale.total)}`);
}

/* -------- History -------- */
function renderHistory() {
  const search = (document.getElementById('historySearch').value || '').toLowerCase();
  let sales = Store.getSales().slice().sort((a, b) => new Date(b.date) - new Date(a.date));
  if (search) {
    sales = sales.filter(s =>
      s.id.toLowerCase().includes(search) || s.customer.toLowerCase().includes(search)
    );
  }

  const tbody = document.getElementById('historyBody');
  if (!sales.length) {
    tbody.innerHTML = '<tr><td colspan="5" class="empty">Belum ada transaksi</td></tr>';
    return;
  }

  tbody.innerHTML = sales.map(s => `
    <tr>
      <td><strong>${s.id}</strong></td>
      <td>${s.customer}</td>
      <td>${formatDate(s.date)}</td>
      <td><strong>${formatRupiah(s.total)}</strong></td>
      <td><button class="btn-danger" data-id="${s.id}">Hapus</button></td>
    </tr>
  `).join('');

  $('.data-table .btn-danger').off('click').on('click', function () {
    const id = $(this).data('id');
    if (!confirm('Hapus transaksi ini? Stok tidak akan dikembalikan otomatis.')) return;
    const sales = Store.getSales().filter(x => x.id !== id);
    Store.saveSales(sales);
    renderHistory();
    showToast('Transaksi dihapus');
  });
}