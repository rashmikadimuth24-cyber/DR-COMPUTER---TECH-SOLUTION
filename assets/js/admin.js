/**
 * DR COMPUTER & TECH SOLUTION - Admin CMS Logic
 * Handles PIN auth, Products CRUD (with image upload compression),
 * Site Content editing, Services CRUD, Orders/Inquiries management, and JSON Backup/Restore.
 */

(function () {
  'use strict';

  window.DRLayout.initLayout('admin');
  const esc = window.DRLayout.escapeHtml;
  const SESSION_KEY = 'dr_tech_admin_unlocked';

  const lockScreen = document.getElementById('admin-lock-screen');
  const workspace = document.getElementById('admin-workspace');

  function compressImageToDataUrl(file, maxWidth = 900, quality = 0.78) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, maxWidth / img.width);
          const canvas = document.createElement('canvas');
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve(canvas.toDataURL('image/jpeg', quality));
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  function unlockWorkspace() {
    lockScreen.classList.add('hidden');
    workspace.classList.remove('hidden');
    sessionStorage.setItem(SESSION_KEY, '1');
    refreshAll();
  }

  function lockWorkspace() {
    sessionStorage.removeItem(SESSION_KEY);
    workspace.classList.add('hidden');
    lockScreen.classList.remove('hidden');
    document.getElementById('pin-input').value = '';
  }

  // PIN Auth
  document.getElementById('pin-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const entered = document.getElementById('pin-input').value.trim();
    const cfg = window.DRStore.getConfig();
    if (entered === String(cfg.adminPin || '1234')) {
      unlockWorkspace();
      window.DRLayout.showToast('Admin CMS unlocked');
    } else {
      window.DRLayout.showToast('Incorrect PIN (Default is 1234)', 'error');
    }
  });

  document.getElementById('lock-admin-btn').addEventListener('click', lockWorkspace);

  // Tabs
  let activeTab = 'products';
  function switchTab(tabName) {
    activeTab = tabName;
    document.querySelectorAll('.admin-tab-btn').forEach((btn) => {
      const active = btn.getAttribute('data-tab') === tabName;
      btn.className = `admin-tab-btn px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition ${
        active
          ? 'bg-cyan-500 text-slate-950'
          : 'bg-slate-900/70 text-slate-300 hover:bg-slate-800'
      }`;
    });
    document.querySelectorAll('.admin-tab-panel').forEach((panel) => {
      panel.classList.toggle('hidden', panel.id !== `tab-${tabName}`);
    });
  }

  document.querySelectorAll('.admin-tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.getAttribute('data-tab')));
  });

  // KPIs
  function renderKPIs() {
    const products = window.DRStore.getProducts();
    const orders = window.DRStore.getOrders();
    const inquiries = window.DRStore.getInquiries();
    const outOfStock = products.filter((p) => Number(p.stock) <= 0).length;

    const cards = [
      { label: 'Total Products', value: products.length, accent: 'text-cyan-400' },
      { label: 'Out of Stock', value: outOfStock, accent: outOfStock > 0 ? 'text-rose-400' : 'text-emerald-400' },
      { label: 'Orders Received', value: orders.length, accent: 'text-blue-400' },
      { label: 'Service / Inquiries', value: inquiries.length, accent: 'text-indigo-400' }
    ];

    document.getElementById('admin-kpis').innerHTML = cards
      .map(
        (c) => `
        <div class="glass-panel rounded-2xl p-5">
          <div class="text-xs text-slate-400 font-medium">${esc(c.label)}</div>
          <div class="font-display font-bold text-2xl sm:text-3xl ${c.accent} mt-1">${c.value}</div>
        </div>`
      )
      .join('');
  }

  // --- PRODUCTS CRUD ---
  const prodSearch = document.getElementById('admin-prod-search');
  function renderProductsTable() {
    const q = prodSearch.value.trim().toLowerCase();
    const products = window.DRStore.getProducts().filter((p) => {
      if (!q) return true;
      return `${p.name} ${p.brand} ${p.category} ${p.sku}`.toLowerCase().includes(q);
    });

    const tbody = document.getElementById('admin-products-tbody');
    if (products.length === 0) {
      tbody.innerHTML = `<tr><td colspan="6" class="px-4 py-10 text-center text-slate-400">No products found. Click "+ Add New Product" to add one!</td></tr>`;
      return;
    }

    tbody.innerHTML = products
      .map(
        (p) => `
        <tr class="hover:bg-slate-900/50 transition">
          <td class="px-3 py-3">
            <div class="flex items-center gap-2.5">
              <img src="${esc(p.image || 'assets/images/hero-pc.jpg')}" onerror="this.src='assets/images/hero-pc.jpg'" class="w-11 h-9 rounded-lg object-cover bg-slate-900 shrink-0" />
              <div class="min-w-0">
                <div class="font-semibold text-white truncate max-w-[180px] xl:max-w-[240px]">${esc(p.name)}</div>
                <div class="text-xs text-slate-400 truncate">${esc(p.brand)} &bull; <span class="font-mono">${esc(p.sku || p.id)}</span></div>
              </div>
            </div>
          </td>
          <td class="px-3 py-3 text-xs text-slate-300">${esc(p.category)}</td>
          <td class="px-3 py-3 font-semibold text-cyan-300 whitespace-nowrap">${window.DRStore.formatPrice(p.price)}</td>
          <td class="px-3 py-3">
            <div class="inline-flex items-center gap-1.5">
              <button type="button" data-stock-dec="${esc(p.id)}" class="w-6 h-6 rounded bg-slate-800 hover:bg-slate-700 text-xs font-bold">-</button>
              <span class="min-w-[24px] text-center text-xs font-bold ${p.stock <= 0 ? 'text-rose-400' : 'text-emerald-300'}">${p.stock}</span>
              <button type="button" data-stock-inc="${esc(p.id)}" class="w-6 h-6 rounded bg-slate-800 hover:bg-slate-700 text-xs font-bold">+</button>
            </div>
          </td>
          <td class="px-3 py-3">
            <button type="button" data-toggle-feat="${esc(p.id)}" class="px-2.5 py-1 rounded-full text-[11px] font-bold ${
              p.featured
                ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                : 'bg-slate-800 text-slate-400'
            }">${p.featured ? 'Featured' : 'Standard'}</button>
          </td>
          <td class="px-3 py-3 text-right whitespace-nowrap space-x-1.5">
            <button type="button" data-edit-prod="${esc(p.id)}" class="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-semibold">Edit</button>
            <button type="button" data-del-prod="${esc(p.id)}" class="px-2.5 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 text-xs font-semibold">Delete</button>
          </td>
        </tr>`
      )
      .join('');

    tbody.querySelectorAll('[data-stock-dec]').forEach((b) =>
      b.addEventListener('click', () => {
        const p = window.DRStore.getProductById(b.getAttribute('data-stock-dec'));
        if (p) {
          p.stock = Math.max(0, Number(p.stock) - 1);
          window.DRStore.upsertProduct(p);
          refreshAll();
        }
      })
    );
    tbody.querySelectorAll('[data-stock-inc]').forEach((b) =>
      b.addEventListener('click', () => {
        const p = window.DRStore.getProductById(b.getAttribute('data-stock-inc'));
        if (p) {
          p.stock = Number(p.stock) + 1;
          window.DRStore.upsertProduct(p);
          refreshAll();
        }
      })
    );
    tbody.querySelectorAll('[data-toggle-feat]').forEach((b) =>
      b.addEventListener('click', () => {
        const p = window.DRStore.getProductById(b.getAttribute('data-toggle-feat'));
        if (p) {
          p.featured = !p.featured;
          window.DRStore.upsertProduct(p);
          refreshAll();
        }
      })
    );
    tbody.querySelectorAll('[data-edit-prod]').forEach((b) =>
      b.addEventListener('click', () => openProductModal(b.getAttribute('data-edit-prod')))
    );
    tbody.querySelectorAll('[data-del-prod]').forEach((b) =>
      b.addEventListener('click', () => {
        const id = b.getAttribute('data-del-prod');
        const p = window.DRStore.getProductById(id);
        if (confirm(`Delete "${p ? p.name : id}" from the store?`)) {
          window.DRStore.deleteProduct(id);
          window.DRLayout.showToast('Product deleted');
          refreshAll();
        }
      })
    );
  }

  prodSearch.addEventListener('input', renderProductsTable);

  // Product Modal
  const prodModal = document.getElementById('product-modal');
  const specsContainer = document.getElementById('pf-specs-container');

  function addSpecRow(label = '', value = '') {
    const row = document.createElement('div');
    row.className = 'flex items-center gap-2 spec-row';
    row.innerHTML = `
      <input type="text" placeholder="Spec Name (e.g. RAM)" value="${esc(label)}" class="spec-label flex-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white" />
      <input type="text" placeholder="Value (e.g. 16GB DDR5)" value="${esc(value)}" class="spec-value flex-1 px-3 py-2 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white" />
      <button type="button" class="remove-spec-btn px-2.5 py-2 rounded-lg bg-rose-500/15 text-rose-300 text-xs font-bold">&times;</button>
    `;
    row.querySelector('.remove-spec-btn').addEventListener('click', () => row.remove());
    specsContainer.appendChild(row);
  }

  document.getElementById('add-spec-row-btn').addEventListener('click', () => addSpecRow());

  function openProductModal(productId = null) {
    const prod = productId ? window.DRStore.getProductById(productId) : null;
    document.getElementById('product-modal-title').textContent = prod ? 'Edit Product' : 'Add New Product';
    document.getElementById('pf-id').value = prod ? prod.id : '';
    document.getElementById('pf-name').value = prod ? prod.name : '';
    document.getElementById('pf-brand').value = prod ? prod.brand : '';
    document.getElementById('pf-category').value = prod ? prod.category : '';
    document.getElementById('pf-price').value = prod ? prod.price : '';
    document.getElementById('pf-old-price').value = prod && prod.oldPrice ? prod.oldPrice : '';
    document.getElementById('pf-stock').value = prod ? prod.stock : 5;
    document.getElementById('pf-sku').value = prod ? prod.sku || '' : 'DR-' + Date.now().toString().slice(-5);
    document.getElementById('pf-badge').value = prod ? prod.badge || '' : '';
    document.getElementById('pf-warranty').value = prod ? prod.warranty || '2 Years Warranty' : '2 Years Warranty';
    document.getElementById('pf-image').value = prod ? prod.image || 'assets/images/hero-pc.jpg' : 'assets/images/hero-pc.jpg';
    document.getElementById('pf-image-preset').value = '';
    document.getElementById('pf-image-file').value = '';
    document.getElementById('pf-desc').value = prod ? prod.shortDesc || '' : '';
    document.getElementById('pf-featured').checked = prod ? Boolean(prod.featured) : true;

    specsContainer.innerHTML = '';
    if (prod && Array.isArray(prod.specs) && prod.specs.length > 0) {
      prod.specs.forEach((s) => addSpecRow(s.label, s.value));
    } else {
      addSpecRow('', '');
    }

    prodModal.classList.remove('hidden');
  }

  function closeProductModal() {
    prodModal.classList.add('hidden');
  }

  document.getElementById('open-add-product-btn').addEventListener('click', () => openProductModal(null));
  document.getElementById('close-product-modal').addEventListener('click', closeProductModal);
  document.getElementById('cancel-product-modal').addEventListener('click', closeProductModal);

  document.getElementById('pf-image-preset').addEventListener('change', (e) => {
    if (e.target.value) document.getElementById('pf-image').value = e.target.value;
  });

  document.getElementById('pf-image-file').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file);
      document.getElementById('pf-image').value = dataUrl;
      window.DRLayout.showToast('Image loaded & optimized!');
    } catch (err) {
      window.DRLayout.showToast('Could not read image file', 'error');
    }
  });

  document.getElementById('product-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const specs = [];
    specsContainer.querySelectorAll('.spec-row').forEach((row) => {
      const label = row.querySelector('.spec-label').value.trim();
      const value = row.querySelector('.spec-value').value.trim();
      if (label && value) specs.push({ label, value });
    });

    const existingId = document.getElementById('pf-id').value.trim();
    const oldPriceVal = document.getElementById('pf-old-price').value.trim();

    const product = {
      id: existingId || 'prod-' + Date.now(),
      sku: document.getElementById('pf-sku').value.trim() || 'DR-' + Date.now().toString().slice(-5),
      name: document.getElementById('pf-name').value.trim(),
      brand: document.getElementById('pf-brand').value.trim(),
      category: document.getElementById('pf-category').value.trim(),
      price: Number(document.getElementById('pf-price').value),
      oldPrice: oldPriceVal ? Number(oldPriceVal) : null,
      stock: Number(document.getElementById('pf-stock').value),
      badge: document.getElementById('pf-badge').value.trim(),
      warranty: document.getElementById('pf-warranty').value.trim(),
      image: document.getElementById('pf-image').value.trim() || 'assets/images/hero-pc.jpg',
      shortDesc: document.getElementById('pf-desc').value.trim(),
      featured: document.getElementById('pf-featured').checked,
      specs
    };

    window.DRStore.upsertProduct(product);
    closeProductModal();
    refreshAll();
    window.DRLayout.showToast(existingId ? 'Product updated!' : 'New product added to store!');
  });

  // --- SITE CONTENT EDITOR ---
  const contentForm = document.getElementById('site-content-form');
  function loadSiteContentForm() {
    const cfg = window.DRStore.getConfig();
    Array.from(contentForm.elements).forEach((el) => {
      if (!el.name) return;
      if (el.type === 'checkbox') {
        el.checked = Boolean(cfg[el.name]);
      } else if (cfg[el.name] !== undefined) {
        el.value = cfg[el.name];
      }
    });
  }

  document.getElementById('hero-image-file').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageToDataUrl(file, 1100, 0.8);
      document.getElementById('hero-image-input').value = dataUrl;
      window.DRLayout.showToast('Hero image uploaded! Click Save to apply.');
    } catch {
      window.DRLayout.showToast('Failed to process image', 'error');
    }
  });

  contentForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const updates = {};
    Array.from(contentForm.elements).forEach((el) => {
      if (!el.name) return;
      if (el.type === 'checkbox') {
        updates[el.name] = el.checked;
      } else if (el.type === 'number') {
        updates[el.name] = Number(el.value || 0);
      } else {
        updates[el.name] = el.value.trim();
      }
    });
    window.DRStore.saveConfig(updates);
    window.DRLayout.renderHeader('admin');
    window.DRLayout.renderFooter();
    window.DRLayout.showToast('Website content saved & live across all pages!');
  });

  // --- SERVICES CRUD ---
  const serviceModal = document.getElementById('service-modal');
  function renderServicesList() {
    const list = window.DRStore.getServices();
    const el = document.getElementById('admin-services-list');
    if (list.length === 0) {
      el.innerHTML = `<div class="glass-panel rounded-2xl p-8 text-center text-slate-400 md:col-span-2">No services yet. Click "+ Add Service" to create one.</div>`;
      return;
    }
    el.innerHTML = list
      .map(
        (s) => `
        <div class="glass-panel rounded-2xl p-5 flex flex-col justify-between gap-4">
          <div>
            <div class="flex items-center justify-between gap-2 mb-2">
              <span class="text-xs font-bold text-cyan-300 bg-cyan-500/15 px-2.5 py-0.5 rounded">${esc(s.turnaround)}</span>
              <span class="text-xs font-semibold text-emerald-400">${esc(s.priceLabel)}</span>
            </div>
            <h3 class="font-display font-bold text-white text-base mb-1">${esc(s.title)}</h3>
            <p class="text-xs text-slate-400 leading-relaxed">${esc(s.description)}</p>
          </div>
          <div class="flex justify-end gap-2 pt-2 border-t border-slate-800/80">
            <button type="button" data-edit-srv="${esc(s.id)}" class="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-cyan-300 text-xs font-semibold">Edit</button>
            <button type="button" data-del-srv="${esc(s.id)}" class="px-3 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/30 text-rose-300 text-xs font-semibold">Delete</button>
          </div>
        </div>`
      )
      .join('');

    el.querySelectorAll('[data-edit-srv]').forEach((b) =>
      b.addEventListener('click', () => {
        const srv = window.DRStore.getServices().find((x) => x.id === b.getAttribute('data-edit-srv'));
        if (srv) openServiceModal(srv);
      })
    );
    el.querySelectorAll('[data-del-srv]').forEach((b) =>
      b.addEventListener('click', () => {
        if (confirm('Delete this service?')) {
          window.DRStore.deleteService(b.getAttribute('data-del-srv'));
          renderServicesList();
          window.DRLayout.showToast('Service deleted');
        }
      })
    );
  }

  function openServiceModal(srv = null) {
    document.getElementById('service-modal-title').textContent = srv ? 'Edit Service' : 'Add Service';
    document.getElementById('sf-id').value = srv ? srv.id : '';
    document.getElementById('sf-title').value = srv ? srv.title : '';
    document.getElementById('sf-price').value = srv ? srv.priceLabel : '';
    document.getElementById('sf-turnaround').value = srv ? srv.turnaround : '';
    document.getElementById('sf-desc').value = srv ? srv.description : '';
    serviceModal.classList.remove('hidden');
  }

  document.getElementById('open-add-service-btn').addEventListener('click', () => openServiceModal(null));
  document.getElementById('close-service-modal').addEventListener('click', () => serviceModal.classList.add('hidden'));
  document.getElementById('cancel-service-modal').addEventListener('click', () => serviceModal.classList.add('hidden'));

  document.getElementById('service-modal-form').addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('sf-id').value.trim();
    window.DRStore.upsertService({
      id: id || 'srv-' + Date.now(),
      title: document.getElementById('sf-title').value.trim(),
      priceLabel: document.getElementById('sf-price').value.trim(),
      turnaround: document.getElementById('sf-turnaround').value.trim(),
      description: document.getElementById('sf-desc').value.trim(),
      icon: 'cpu'
    });
    serviceModal.classList.add('hidden');
    renderServicesList();
    window.DRLayout.showToast(id ? 'Service updated!' : 'Service added!');
  });

  // --- ORDERS & INQUIRIES ---
  function renderOrdersAndInquiries() {
    const orders = window.DRStore.getOrders();
    const ordersEl = document.getElementById('admin-orders-list');

    if (orders.length === 0) {
      ordersEl.innerHTML = `<div class="glass-panel rounded-2xl p-6 text-sm text-slate-400">No customer orders recorded yet. Orders submitted from Cart appear here.</div>`;
    } else {
      ordersEl.innerHTML = orders
        .map(
          (o) => `
          <div class="glass-panel rounded-2xl p-5 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-3">
              <div>
                <span class="font-mono text-xs text-cyan-400 font-bold">${esc(o.id)}</span>
                <span class="text-xs text-slate-500 ml-2">${esc(o.createdAt)}</span>
                <div class="font-display font-bold text-white mt-0.5">${esc(o.customerName)} &bull; ${esc(o.phone)}</div>
                <div class="text-xs text-slate-400">${esc(o.deliveryMode)}: ${esc(o.address)}</div>
              </div>
              <div class="flex items-center gap-2">
                <select data-order-status="${esc(o.id)}" class="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-white">
                  ${['Pending', 'Processing', 'Completed', 'Cancelled']
                    .map((st) => `<option value="${st}" ${o.status === st ? 'selected' : ''}>${st}</option>`)
                    .join('')}
                </select>
                <button type="button" data-del-order="${esc(o.id)}" class="px-3 py-1.5 rounded-lg bg-rose-500/15 text-rose-300 text-xs font-semibold">Delete</button>
              </div>
            </div>
            <div class="border-t border-slate-800 pt-2 text-xs text-slate-300 space-y-1">
              ${(o.items || []).map((it) => `<div>${esc(it.name)} x${it.qty} — ${window.DRStore.formatPrice(it.price * it.qty)}</div>`).join('')}
              <div class="font-bold text-cyan-300 pt-1">Total: ${window.DRStore.formatPrice(o.total)}</div>
            </div>
          </div>`
        )
        .join('');

      ordersEl.querySelectorAll('[data-order-status]').forEach((sel) =>
        sel.addEventListener('change', () => {
          window.DRStore.updateOrderStatus(sel.getAttribute('data-order-status'), sel.value);
          window.DRLayout.showToast('Order status updated');
        })
      );
      ordersEl.querySelectorAll('[data-del-order]').forEach((b) =>
        b.addEventListener('click', () => {
          if (confirm('Delete this order?')) {
            window.DRStore.deleteOrder(b.getAttribute('data-del-order'));
            refreshAll();
          }
        })
      );
    }

    const inquiries = window.DRStore.getInquiries();
    const inqEl = document.getElementById('admin-inquiries-list');
    if (inquiries.length === 0) {
      inqEl.innerHTML = `<div class="glass-panel rounded-2xl p-6 text-sm text-slate-400">No service requests or contact messages yet.</div>`;
    } else {
      inqEl.innerHTML = inquiries
        .map(
          (inq) => `
          <div class="glass-panel rounded-2xl p-5 flex flex-col sm:flex-row justify-between gap-4">
            <div class="space-y-1">
              <div class="flex items-center gap-2 text-xs">
                <span class="px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-300 font-semibold">${esc(inq.type)}</span>
                <span class="text-slate-500">${esc(inq.createdAt)}</span>
              </div>
              <div class="font-display font-bold text-white">${esc(inq.subject)}</div>
              <div class="text-xs text-cyan-400">${esc(inq.name)} &bull; ${esc(inq.contact)} ${inq.device && inq.device !== '-' ? `&bull; Device/Budget: ${esc(inq.device)}` : ''}</div>
              <p class="text-sm text-slate-300 pt-1">${esc(inq.message)}</p>
            </div>
            <button type="button" data-del-inq="${esc(inq.id)}" class="self-start px-3 py-1.5 rounded-lg bg-rose-500/15 text-rose-300 text-xs font-semibold shrink-0">Delete</button>
          </div>`
        )
        .join('');

      inqEl.querySelectorAll('[data-del-inq]').forEach((b) =>
        b.addEventListener('click', () => {
          window.DRStore.deleteInquiry(b.getAttribute('data-del-inq'));
          refreshAll();
        })
      );
    }
  }

  // --- BACKUP & RESET ---
  document.getElementById('export-backup-btn').addEventListener('click', () => {
    const json = window.DRStore.exportBackup();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `dr-computer-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    window.DRLayout.showToast('Backup file downloaded!');
  });

  document.getElementById('import-backup-input').addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        window.DRStore.importBackup(reader.result);
        refreshAll();
        window.DRLayout.renderHeader('admin');
        window.DRLayout.renderFooter();
        window.DRLayout.showToast('Backup restored successfully!');
      } catch (err) {
        window.DRLayout.showToast('Invalid JSON backup file', 'error');
      }
    };
    reader.readAsText(file);
  });

  document.getElementById('reset-products-btn').addEventListener('click', () => {
    if (confirm('Restore default products? Any custom added products will be replaced.')) {
      window.DRStore.resetProducts();
      refreshAll();
      window.DRLayout.showToast('Default products restored');
    }
  });

  document.getElementById('reset-all-btn').addEventListener('click', () => {
    if (confirm('Reset ALL website content, products, and services to factory defaults?')) {
      window.DRStore.resetAll();
      refreshAll();
      window.DRLayout.renderHeader('admin');
      window.DRLayout.renderFooter();
      window.DRLayout.showToast('Entire site reset to defaults');
    }
  });

  function refreshAll() {
    renderKPIs();
    renderProductsTable();
    loadSiteContentForm();
    renderServicesList();
    renderOrdersAndInquiries();
    window.DRLayout.updateCartBadges();
  }

  switchTab('products');
  if (sessionStorage.getItem(SESSION_KEY) === '1') {
    unlockWorkspace();
  }
})();
