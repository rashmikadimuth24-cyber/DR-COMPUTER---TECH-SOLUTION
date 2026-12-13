/**
 * DR COMPUTER & TECH SOLUTION - Shared UI Layout & Component Renderer
 * Renders dynamic navbar, announcement bar, footer, product cards, and toast notifications.
 */

(function (window) {
  'use strict';

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(message, type = 'success') {
    let container = document.getElementById('dr-toast-container');
    if (!container) {
      container = document.createElement('div');
      container.id = 'dr-toast-container';
      container.className = 'fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0';
      document.body.appendChild(container);
    }

    const palette =
      type === 'error'
        ? 'bg-rose-950/95 border-rose-500/50 text-rose-100'
        : type === 'info'
        ? 'bg-slate-900/95 border-cyan-500/50 text-cyan-100'
        : 'bg-emerald-950/95 border-emerald-500/50 text-emerald-100';

    const icon =
      type === 'error'
        ? `<svg class="w-5 h-5 text-rose-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>`
        : `<svg class="w-5 h-5 text-cyan-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>`;

    const toast = document.createElement('div');
    toast.className = `toast-enter pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl border shadow-2xl backdrop-blur-md text-sm font-medium ${palette}`;
    toast.innerHTML = `${icon}<span class="flex-1">${escapeHtml(message)}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'all 0.25s ease';
      setTimeout(() => toast.remove(), 260);
    }, 3000);
  }

  function updateCartBadges() {
    const count = window.DRStore.getCartCount();
    document.querySelectorAll('[data-cart-badge]').forEach((el) => {
      el.textContent = count;
      el.classList.toggle('hidden', count === 0);
    });
  }

  function getNavLinks(activePage) {
    const links = [
      { id: 'home', label: 'Home', href: 'index.html' },
      { id: 'shop', label: 'Shop', href: 'shop.html' },
      { id: 'services', label: 'Services', href: 'services.html' },
      { id: 'about', label: 'About & Contact', href: 'about.html' },
      { id: 'admin', label: 'Admin CMS', href: 'admin.html', isAdmin: true }
    ];
    return links.map((l) => Object.assign({}, l, { active: l.id === activePage }));
  }

  function renderHeader(activePage = 'home') {
    const cfg = window.DRStore.getConfig();
    const headerRoot = document.getElementById('site-header');
    if (!headerRoot) return;

    const links = getNavLinks(activePage);
    const announcementHtml =
      cfg.showAnnouncement && cfg.announcement
        ? `
      <div class="bg-gradient-to-r from-cyan-600/20 via-blue-600/20 to-indigo-600/20 border-b border-cyan-500/20 text-xs sm:text-sm py-2 px-4 text-center text-cyan-100">
        <div class="max-w-7xl mx-auto flex flex-wrap items-center justify-center gap-2">
          <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-cyan-500/20 text-cyan-300 border border-cyan-400/30">LIVE</span>
          <span>${escapeHtml(cfg.announcement)}</span>
        </div>
      </div>`
        : '';

    const desktopLinksHtml = links
      .map((link) => {
        if (link.isAdmin) {
          return `<a href="${link.href}" class="px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
            link.active
              ? 'bg-cyan-500 text-slate-950 border-cyan-400'
              : 'border-cyan-500/40 text-cyan-300 hover:bg-cyan-500/15'
          }">${escapeHtml(link.label)}</a>`;
        }
        return `<a href="${link.href}" class="text-sm font-medium transition ${
          link.active ? 'text-cyan-400' : 'text-slate-300 hover:text-white'
        }">${escapeHtml(link.label)}</a>`;
      })
      .join('');

    const mobileLinksHtml = links
      .map((link) => {
        return `<a href="${link.href}" class="block px-4 py-2.5 rounded-xl text-sm font-medium transition ${
          link.active
            ? 'bg-cyan-500/15 text-cyan-300 border border-cyan-500/30'
            : 'text-slate-300 hover:bg-slate-800/70 hover:text-white'
        }">${escapeHtml(link.label)}</a>`;
      })
      .join('');

    headerRoot.innerHTML = `
      ${announcementHtml}
      <header class="glass-nav sticky top-0 z-40">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex items-center justify-between h-16 sm:h-18 gap-4">
            <!-- Brand -->
            <a href="index.html" class="flex items-center gap-3 group min-w-0">
              <div class="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shadow-lg shadow-cyan-500/25 shrink-0">
                <svg class="w-6 h-6 text-slate-950" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
                </svg>
              </div>
              <div class="min-w-0">
                <div class="font-display font-bold text-sm sm:text-base tracking-wide text-white truncate group-hover:text-cyan-300 transition">
                  ${escapeHtml(cfg.shopName)}
                </div>
                <div class="text-[11px] text-slate-400 truncate hidden sm:block">${escapeHtml(cfg.tagline)}</div>
              </div>
            </a>

            <!-- Desktop Navigation -->
            <nav class="hidden md:flex items-center gap-6">
              ${desktopLinksHtml}
            </nav>

            <!-- Right Actions -->
            <div class="flex items-center gap-2 sm:gap-3">
              <a href="shop.html" title="Search Catalog" class="hidden sm:inline-flex items-center justify-center w-9 h-9 rounded-xl bg-slate-800/80 border border-slate-700/70 text-slate-300 hover:text-cyan-300 hover:border-cyan-500/40 transition">
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-4.35-4.35M10.5 18a7.5 7.5 0 100-15 7.5 7.5 0 000 15z" />
                </svg>
              </a>

              <a href="cart.html" class="relative inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-800/90 border border-slate-700/80 hover:border-cyan-400/50 text-slate-200 hover:text-white transition text-sm font-medium">
                <svg class="w-4 h-4 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                <span class="hidden sm:inline">Cart</span>
                <span data-cart-badge class="hidden inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold bg-cyan-500 text-slate-950">0</span>
              </a>

              <button id="mobile-menu-toggle" type="button" aria-label="Toggle Menu" class="md:hidden inline-flex items-center justify-center w-9 h-9 rounded-xl bg-slate-800 border border-slate-700 text-slate-200 hover:text-cyan-400">
                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <!-- Mobile Menu -->
        <div id="mobile-menu" class="hidden md:hidden border-t border-slate-800 bg-slate-950/95 px-4 py-3 space-y-1.5">
          ${mobileLinksHtml}
        </div>
      </header>
    `;

    const toggleBtn = document.getElementById('mobile-menu-toggle');
    const mobileMenu = document.getElementById('mobile-menu');
    if (toggleBtn && mobileMenu) {
      toggleBtn.addEventListener('click', () => {
        mobileMenu.classList.toggle('hidden');
      });
    }

    updateCartBadges();
  }

  function renderFooter() {
    const cfg = window.DRStore.getConfig();
    const footerRoot = document.getElementById('site-footer');
    if (!footerRoot) return;

    const categories = window.DRStore.getCategories().slice(0, 6);
    const catLinks = categories
      .map(
        (cat) =>
          `<li><a href="shop.html?category=${encodeURIComponent(cat)}" class="text-slate-400 hover:text-cyan-400 transition">${escapeHtml(cat)}</a></li>`
      )
      .join('');

    footerRoot.innerHTML = `
      <footer class="border-t border-slate-800/80 bg-slate-950/80 mt-20">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <div class="flex items-center gap-2.5 mb-4">
                <div class="w-8 h-8 rounded-lg bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center">
                  <svg class="w-5 h-5 text-slate-950" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
                    <path stroke-linecap="round" stroke-linejoin="round" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z" />
                  </svg>
                </div>
                <span class="font-display font-bold text-white text-sm tracking-wide">${escapeHtml(cfg.shopName)}</span>
              </div>
              <p class="text-sm text-slate-400 leading-relaxed mb-4">${escapeHtml(cfg.footerNote)}</p>
              <div class="inline-flex items-center gap-2 text-xs text-cyan-300 bg-cyan-500/10 border border-cyan-500/20 px-3 py-1.5 rounded-lg">
                <span>${escapeHtml(cfg.warrantyHighlight)}</span>
              </div>
            </div>

            <div>
              <h4 class="font-display font-semibold text-white mb-4 text-sm uppercase tracking-wider">Quick Links</h4>
              <ul class="space-y-2.5 text-sm">
                <li><a href="index.html" class="text-slate-400 hover:text-cyan-400 transition">Home</a></li>
                <li><a href="shop.html" class="text-slate-400 hover:text-cyan-400 transition">Browse Hardware</a></li>
                <li><a href="services.html" class="text-slate-400 hover:text-cyan-400 transition">Tech & Repair Services</a></li>
                <li><a href="cart.html" class="text-slate-400 hover:text-cyan-400 transition">Shopping Cart</a></li>
                <li><a href="about.html" class="text-slate-400 hover:text-cyan-400 transition">About & Contact</a></li>
                <li><a href="admin.html" class="text-cyan-400 hover:text-cyan-300 transition font-medium">Owner Admin CMS</a></li>
              </ul>
            </div>

            <div>
              <h4 class="font-display font-semibold text-white mb-4 text-sm uppercase tracking-wider">Categories</h4>
              <ul class="space-y-2.5 text-sm">
                ${catLinks || '<li class="text-slate-500">All Hardware</li>'}
              </ul>
            </div>

            <div>
              <h4 class="font-display font-semibold text-white mb-4 text-sm uppercase tracking-wider">Visit & Contact</h4>
              <ul class="space-y-3 text-sm text-slate-400">
                <li class="flex items-start gap-2.5">
                  <span class="text-cyan-400 mt-0.5">&#9679;</span>
                  <span>${escapeHtml(cfg.address)}</span>
                </li>
                <li class="flex items-center gap-2.5">
                  <span class="text-cyan-400">&#9742;</span>
                  <a href="tel:${escapeHtml(cfg.phone)}" class="hover:text-white transition">${escapeHtml(cfg.phone)}</a>
                </li>
                <li class="flex items-center gap-2.5">
                  <span class="text-cyan-400">&#9993;</span>
                  <a href="mailto:${escapeHtml(cfg.email)}" class="hover:text-white transition">${escapeHtml(cfg.email)}</a>
                </li>
                <li class="text-xs text-slate-500 pt-1">${escapeHtml(cfg.hours)}</li>
              </ul>
            </div>
          </div>

          <div class="border-t border-slate-800/80 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>&copy; ${new Date().getFullYear()} ${escapeHtml(cfg.shopName)}. All rights reserved.</p>
            <p>${escapeHtml(cfg.deliveryHighlight)}</p>
          </div>
        </div>
      </footer>
    `;
  }

  function renderProductCard(product) {
    const outOfStock = Number(product.stock) <= 0;
    const hasDiscount = product.oldPrice && Number(product.oldPrice) > Number(product.price);
    const discountPct = hasDiscount
      ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
      : 0;

    return `
      <article class="glass-panel rounded-2xl overflow-hidden card-hover flex flex-col h-full group">
        <a href="product.html?id=${encodeURIComponent(product.id)}" class="relative block aspect-[4/3] bg-slate-900/90 overflow-hidden">
          <img
            src="${escapeHtml(product.image || 'assets/images/hero-pc.jpg')}"
            alt="${escapeHtml(product.name)}"
            onerror="this.src='assets/images/hero-pc.jpg'"
            class="w-full h-full object-cover group-hover:scale-105 transition duration-500"
          />
          <div class="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent"></div>

          <div class="absolute top-3 left-3 flex flex-wrap gap-1.5">
            ${
              product.badge
                ? `<span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-cyan-500 text-slate-950 shadow">${escapeHtml(product.badge)}</span>`
                : ''
            }
            ${
              hasDiscount
                ? `<span class="px-2.5 py-1 rounded-full text-[11px] font-bold bg-rose-500 text-white shadow">-${discountPct}%</span>`
                : ''
            }
          </div>

          <div class="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[11px]">
            <span class="px-2 py-0.5 rounded-md bg-slate-900/85 border border-slate-700/70 text-slate-300 font-medium">
              ${escapeHtml(product.category)}
            </span>
            <span class="px-2 py-0.5 rounded-md font-semibold ${
              outOfStock
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
            }">
              ${outOfStock ? 'Out of Stock' : `In Stock (${product.stock})`}
            </span>
          </div>
        </a>

        <div class="p-4 sm:p-5 flex-1 flex flex-col">
          <div class="flex items-center justify-between text-xs text-slate-400 mb-1.5">
            <span class="font-semibold text-cyan-400">${escapeHtml(product.brand || 'Genuine')}</span>
            <span class="font-mono text-[11px] text-slate-500">${escapeHtml(product.sku || '')}</span>
          </div>

          <a href="product.html?id=${encodeURIComponent(product.id)}" class="font-display font-bold text-base text-white hover:text-cyan-300 transition line-clamp-2 mb-2">
            ${escapeHtml(product.name)}
          </a>

          <p class="text-xs text-slate-400 line-clamp-2 mb-4 flex-1">
            ${escapeHtml(product.shortDesc)}
          </p>

          <div class="pt-3 border-t border-slate-800/80 flex items-end justify-between gap-3">
            <div>
              ${
                hasDiscount
                  ? `<div class="text-xs text-slate-500 line-through">${window.DRStore.formatPrice(product.oldPrice)}</div>`
                  : ''
              }
              <div class="font-display font-bold text-lg text-white">
                ${window.DRStore.formatPrice(product.price)}
              </div>
            </div>

            <div class="flex items-center gap-2">
              <a href="product.html?id=${encodeURIComponent(product.id)}" class="px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold transition">
                Details
              </a>
              <button
                type="button"
                data-add-cart="${escapeHtml(product.id)}"
                ${outOfStock ? 'disabled' : ''}
                class="px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                  outOfStock
                    ? 'bg-slate-800 text-slate-500 cursor-not-allowed'
                    : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-500/20'
                }"
              >
                ${outOfStock ? 'Sold Out' : '+ Add'}
              </button>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  function bindAddToCartButtons(root = document) {
    root.querySelectorAll('[data-add-cart]').forEach((btn) => {
      if (btn.dataset.bound) return;
      btn.dataset.bound = '1';
      btn.addEventListener('click', () => {
        const id = btn.getAttribute('data-add-cart');
        const result = window.DRStore.addToCart(id, 1);
        if (result.ok) {
          updateCartBadges();
          const prod = window.DRStore.getProductById(id);
          showToast(`Added "${prod ? prod.name : 'Item'}" to cart!`);
        } else {
          showToast(result.reason || 'Unable to add item', 'error');
        }
      });
    });
  }

  function initLayout(activePage) {
    const cfg = window.DRStore.getConfig();
    if (!document.title.includes(cfg.shopName)) {
      document.title = `${document.title} | ${cfg.shopName}`;
    }
    renderHeader(activePage);
    renderFooter();
  }

  window.DRLayout = {
    escapeHtml,
    showToast,
    updateCartBadges,
    renderHeader,
    renderFooter,
    renderProductCard,
    bindAddToCartButtons,
    initLayout
  };
})(window);
