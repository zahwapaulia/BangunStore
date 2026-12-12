/* ============================================================
   products.js — CRUD produk, filter, search, validasi
   ============================================================ */

let editingId = null;

document.addEventListener('DOMContentLoaded', () => {
  if (!document.getElementById('productGrid')) return;
  populateCategoryFilter();
  renderProducts();
  bindEvents();
});

/* -------- Category/subcategory dropdowns -------- */
function populateCategoryFilter() {
  const catSel = document.getElementById('categoryFilter');
  Object.keys(CATEGORY_TREE).forEach(cat => {
    const opt = document.createElement('option');
    opt.value = cat; opt.textContent = cat;
    catSel.appendChild(opt);
  });
}

function populateSubCategories(category, targetSelectId, selected = '') {
  const sel = document.getElementById(targetSelectId);
  sel.innerHTML = '<option value="">Pilih sub kategori</option>';
  (CATEGORY_TREE[category] || []).forEach(sub => {
    const opt = document.createElement('option');
    opt.value = sub;
    opt.textContent = sub;
    if (sub === selected) opt.selected = true;
    sel.appendChild(opt);
  });
}

/* -------- Render product grid -------- */
function renderProducts() {
  const products = Store.getProducts();
  const search = document.getElementById('searchInput').value.toLowerCase();
  const cat = document.getElementById('categoryFilter').value;
  const sub = document.getElementById('subFilter').value;
  const sort = document.getElementById('sortFilter').value;

  let filtered = products.filter(p => {
    const okSearch = !search || p.name.toLowerCase().includes(search);
    const okCat = !cat || p.category === cat;
    const okSub = !sub || p.subCategory === sub;
    return okSearch && okCat && okSub;
  });

  if (sort === 'price-asc') filtered.sort((a, b) => a.price - b.price);
  else if (sort === 'price-desc') filtered.sort((a, b) => b.price - a.price);
  else if (sort === 'stock-asc') filtered.sort((a, b) => a.stock - b.stock);
  else filtered.sort((a, b) => a.name.localeCompare(b.name));

  const grid = document.getElementById('productGrid');

  if (!filtered.length) {
    grid.innerHTML = '<p class="empty" style="grid-column:1/-1">Tidak ada produk ditemukan.</p>';
    return;
  }

  // Placeholder Base64 SVG (Aman dari karakter quote yang merusak HTML)
  const placeholder = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9IiMyNjI2MjYiPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiLz48dGV4dCB4PSI1MCUiIHk9IjUwJSIgZmlsbD0iIzVhNWE1YSIgZm9udC1mYW1pbHk9InNhbnMtc2VyaWYiIGZvbnQtc2l6ZT0iMTQiIHRleHQtYW5jaG9yPSJtaWRkbGUiIGRvbWluYW50LWJhc2VsaW5lPSJtaWRkbGUiPk5vIEltYWdlPC90ZXh0Pjwvc3ZnPg==';

  grid.innerHTML = filtered.map(p => {
    const stockClass = p.stock === 0 ? 'out' : p.stock <= 10 ? 'low' : '';
    const stockLabel = p.stock === 0 ? 'Stok habis' : `Stok: ${p.stock} ${p.unit}`;
    
    // Cek jika image kosong, undefined, atau bukan string valid
    const imgSrc = (p.image && typeof p.image === 'string' && p.image.trim() !== '') 
      ? p.image 
      : placeholder;
    
    return `
      <article class="product-card">
        <img class="product-img" src="${imgSrc}" alt="${p.name}" onerror="this.onerror=null; this.src='${placeholder}'">
        <div class="product-body">
          <span class="product-cat">${p.category}</span>
          <h3 class="product-name">${p.name}</h3>
          <span class="product-sub">${p.subCategory}</span>
          <span class="product-price">${formatRupiah(p.price)}</span>
          <span class="product-stock ${stockClass}">${stockLabel}</span>
          <div class="product-actions">
            <button class="btn btn-ghost btn-sm edit-btn" data-id="${p.id}">Edit</button>
            <button class="btn btn-danger" data-id="${p.id}">Hapus</button>
          </div>
        </div>
      </article>
    `;
  }).join('');

  anime({
    targets: '.product-card',
    opacity: [0, 1],
    translateY: [16, 0],
    duration: 500,
    delay: anime.stagger(40),
    easing: 'easeOutQuart'
  });

  $('.edit-btn').off('click').on('click', function () {
    openEditModal($(this).data('id'));
  });
  $('.product-actions .btn-danger').off('click').on('click', function () {
    deleteProduct($(this).data('id'));
  });
}

/* -------- Events -------- */
function bindEvents() {
  document.getElementById('searchInput').addEventListener('input', renderProducts);
  document.getElementById('sortFilter').addEventListener('change', renderProducts);

  document.getElementById('categoryFilter').addEventListener('change', (e) => {
    populateSubCategories(e.target.value, 'subFilter');
    renderProducts();
  });
  document.getElementById('subFilter').addEventListener('change', renderProducts);

  document.getElementById('openAddModal').addEventListener('click', openAddModal);
  document.getElementById('closeModal').addEventListener('click', closeModal);
  document.getElementById('cancelBtn').addEventListener('click', closeModal);
  document.getElementById('productModal').addEventListener('click', (e) => {
    if (e.target.id === 'productModal') closeModal();
  });

  document.getElementById('category').addEventListener('change', (e) => {
    populateSubCategories(e.target.value, 'subCategory');
  });

  document.getElementById('productForm').addEventListener('submit', handleSubmit);
}

/* -------- Modal open/close -------- */
function openAddModal() {
  editingId = null;
  document.getElementById('modalTitle').textContent = 'Tambah Produk';
  document.getElementById('productForm').reset();
  document.getElementById('productId').value = '';
  document.getElementById('subCategory').innerHTML = '<option value="">Pilih sub kategori</option>';
  clearErrors();
  document.getElementById('productModal').classList.add('open');
}

function openEditModal(id) {
  const p = Store.getProducts().find(x => x.id === id);
  if (!p) return;
  editingId = id;
  document.getElementById('modalTitle').textContent = 'Edit Produk';
  document.getElementById('productId').value = p.id;
  document.getElementById('name').value = p.name;
  document.getElementById('category').value = p.category;
  populateSubCategories(p.category, 'subCategory', p.subCategory);
  document.getElementById('image').value = p.image || '';
  document.getElementById('price').value = p.price;
  document.getElementById('stock').value = p.stock;
  document.getElementById('unit').value = p.unit;
  clearErrors();
  document.getElementById('productModal').classList.add('open');
}

function closeModal() {
  document.getElementById('productModal').classList.remove('open');
}

/* -------- Validation & Submit -------- */
function clearErrors() {
  document.querySelectorAll('.error').forEach(el => el.textContent = '');
  document.querySelectorAll('.invalid').forEach(el => el.classList.remove('invalid'));
}

function setError(field, msg) {
  document.getElementById('err-' + field).textContent = msg;
  document.getElementById(field).classList.add('invalid');
}

function validateForm(data) {
  clearErrors();
  let ok = true;
  if (!data.name || data.name.trim().length < 3) { setError('name', 'Nama minimal 3 karakter'); ok = false; }
  if (!data.category) { setError('category', 'Pilih kategori'); ok = false; }
  if (!data.subCategory) { setError('subCategory', 'Pilih sub kategori'); ok = false; }
  if (!data.price || data.price < 1000) { setError('price', 'Harga minimal Rp 1.000'); ok = false; }
  if (data.stock === '' || data.stock < 0) { setError('stock', 'Stok tidak boleh negatif'); ok = false; }
  return ok;
}

function handleSubmit(e) {
  e.preventDefault();
  const data = {
    name: document.getElementById('name').value.trim(),
    category: document.getElementById('category').value,
    subCategory: document.getElementById('subCategory').value,
    image: document.getElementById('image').value.trim(),
    price: Number(document.getElementById('price').value),
    stock: Number(document.getElementById('stock').value),
    unit: document.getElementById('unit').value
  };

  if (!validateForm(data)) return;

  const products = Store.getProducts();

  if (editingId) {
    const idx = products.findIndex(p => p.id === editingId);
    products[idx] = { ...products[idx], ...data };
  } else {
    products.push({ id: generateProductId(), ...data });
  }

  Store.saveProducts(products);
  closeModal();
  renderProducts();
  showToast(editingId ? 'Produk berhasil diperbarui' : 'Produk berhasil ditambahkan');
}

/* -------- Delete -------- */
function deleteProduct(id) {
  if (!confirm('Hapus produk ini?')) return;
  const products = Store.getProducts().filter(p => p.id !== id);
  Store.saveProducts(products);
  renderProducts();
  showToast('Produk dihapus');
}