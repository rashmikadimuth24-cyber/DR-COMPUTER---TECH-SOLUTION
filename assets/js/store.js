/**
 * DR COMPUTER & TECH SOLUTION - Central Data & State Store
 * Persists site settings, inventory products, services, shopping cart, and orders in localStorage.
 * Every page reads from this store so changes made in Admin reflect immediately across the entire website.
 */

(function (window) {
  'use strict';

  const KEYS = {
    CONFIG: 'dr_tech_site_config_v1',
    PRODUCTS: 'dr_tech_products_v1',
    SERVICES: 'dr_tech_services_v1',
    CART: 'dr_tech_cart_v1',
    ORDERS: 'dr_tech_orders_v1',
    INQUIRIES: 'dr_tech_inquiries_v1'
  };

  const DEFAULT_CONFIG = {
    shopName: 'DR COMPUTER & TECH SOLUTION',
    shortName: 'DR TECH',
    tagline: 'Precision Hardware. Reliable Tech Solutions.',
    announcement: 'Grand Tech Deals: Free Custom PC Assembly & Express Island-Wide Delivery Available!',
    showAnnouncement: true,
    currencySymbol: 'Rs.',
    currencyCode: 'LKR',
    heroBadge: 'NEXT-GEN HARDWARE & CUSTOM RIGS',
    heroTitle: 'Build Your Ultimate Computing Powerhouse',
    heroSubtitle:
      'Discover genuine gaming laptops, flagship graphics cards, custom-built PCs, and certified chip-level repair solutions for gamers, creators, and businesses.',
    heroPrimaryBtn: 'Shop Hardware',
    heroSecondaryBtn: 'Tech Services',
    heroImage: 'assets/images/hero-pc.jpg',
    aboutTitle: 'Your Trusted Partner in Computing & Technology',
    aboutDescription:
      'DR COMPUTER & TECH SOLUTION delivers 100% genuine computer hardware, transparent pricing, and dependable after-sales engineering. Whether you need a custom liquid-cooled workstation, an ultrabook for work, or rapid hardware diagnostics, our technicians have you covered.',
    phone: '+94 77 123 4567',
    whatsapp: '94771234567',
    email: 'sales@drcomputertech.lk',
    address: 'No. 142, Tech Plaza, High Level Road, Colombo',
    hours: 'Mon - Sat: 9:00 AM - 7:30 PM | Sun: 10:00 AM - 4:00 PM',
    warrantyHighlight: 'Up to 3 Years Official Warranty',
    deliveryHighlight: 'Same-Day Colombo & Island-Wide Courier',
    footerNote:
      'Genuine computer components, custom gaming builds, and professional IT solutions under one roof.',
    deliveryFee: 850,
    freeDeliveryThreshold: 50000,
    adminPin: '1234',
    promoCodes: [
      { code: 'DRTECH10', discountPercent: 10 },
      { code: 'GAMER5', discountPercent: 5 }
    ],
    stats: [
      { label: 'Custom Rigs Built', value: '1,250+' },
      { label: 'Genuine Products', value: '100%' },
      { label: 'Warranty Support', value: 'Up to 3 Yrs' },
      { label: 'Customer Rating', value: '4.9 / 5.0' }
    ]
  };

  const DEFAULT_PRODUCTS = [
    {
      id: 'prod-rtx4070s',
      sku: 'DR-GPU-4070S',
      name: 'NVIDIA GeForce RTX 4070 SUPER 12GB OC Edition',
      brand: 'ASUS',
      category: 'Graphics Cards',
      price: 228500,
      oldPrice: 245000,
      stock: 6,
      badge: 'Hot Deal',
      featured: true,
      warranty: '3 Years Agent Warranty',
      image: 'assets/images/gpu-rtx.jpg',
      shortDesc: 'Triple-fan axial-tech cooling with DLSS 3.5 and ray tracing for ultra 1440p & 4K gaming.',
      specs: [
        { label: 'VRAM', value: '12GB GDDR6X' },
        { label: 'Boost Clock', value: '2550 MHz' },
        { label: 'Interface', value: 'PCIe 4.0 x16' },
        { label: 'Recommended PSU', value: '700W Gold' }
      ]
    },
    {
      id: 'prod-rog-strix',
      sku: 'DR-LPT-G16',
      name: 'ROG Strix G16 Gaming Laptop (i7-13650HX / RTX 4060)',
      brand: 'ASUS',
      category: 'Laptops',
      price: 435000,
      oldPrice: 465000,
      stock: 4,
      badge: 'Best Seller',
      featured: true,
      warranty: '2 Years Official Warranty',
      image: 'assets/images/laptop-pro.jpg',
      shortDesc: '16-inch FHD+ 165Hz ROG Nebula display, 16GB DDR5 RAM, 1TB NVMe SSD, and Tri-Fan cooling.',
      specs: [
        { label: 'Processor', value: 'Intel Core i7-13650HX (14 Cores)' },
        { label: 'Graphics', value: 'NVIDIA RTX 4060 8GB (140W)' },
        { label: 'Memory & Storage', value: '16GB DDR5 / 1TB PCIe 4.0 SSD' },
        { label: 'Display', value: '16" 165Hz 100% sRGB' }
      ]
    },
    {
      id: 'prod-dr-titan-pc',
      sku: 'DR-PC-TITAN',
      name: 'DR Titan Apex Custom Gaming PC (Ryzen 7 7800X3D)',
      brand: 'DR Custom',
      category: 'Desktops & Custom PCs',
      price: 545000,
      oldPrice: 579000,
      stock: 3,
      badge: 'Custom Build',
      featured: true,
      warranty: '3 Years Component Warranty',
      image: 'assets/images/hero-pc.jpg',
      shortDesc: 'Flagship gaming & streaming powerhouse with 360mm AIO liquid cooler and tempered glass airflow chassis.',
      specs: [
        { label: 'CPU', value: 'AMD Ryzen 7 7800X3D' },
        { label: 'GPU', value: 'RTX 4070 Ti SUPER 16GB' },
        { label: 'RAM & SSD', value: '32GB DDR5 6000MHz / 1TB Gen4 NVMe' },
        { label: 'Cooling & PSU', value: '360mm ARGB AIO / 850W 80+ Gold' }
      ]
    },
    {
      id: 'prod-monitor-34',
      sku: 'DR-MON-34UW',
      name: 'UltraGear 34" Curved WQHD 165Hz Gaming Monitor',
      brand: 'LG',
      category: 'Monitors',
      price: 158000,
      oldPrice: 172000,
      stock: 5,
      badge: 'New Arrival',
      featured: true,
      warranty: '3 Years Warranty',
      image: 'assets/images/monitor-ultra.jpg',
      shortDesc: 'Immersive 1500R curved 3440x1440 panel with 1ms MBR, HDR10, and FreeSync Premium.',
      specs: [
        { label: 'Resolution', value: '3440 x 1440 (UWQHD)' },
        { label: 'Refresh Rate', value: '165Hz / 1ms' },
        { label: 'Color Gamut', value: '99% sRGB / HDR10' },
        { label: 'Ports', value: '2x HDMI 2.0, 1x DisplayPort 1.4' }
      ]
    },
    {
      id: 'prod-combo-75',
      sku: 'DR-PER-K75',
      name: 'Keychron & Viper Wireless Mechanical Keyboard + Mouse Kit',
      brand: 'Keychron',
      category: 'Peripherals',
      price: 34500,
      oldPrice: 39000,
      stock: 14,
      badge: 'Bundle Save',
      featured: true,
      warranty: '1 Year Replacement Warranty',
      image: 'assets/images/peripherals-combo.jpg',
      shortDesc: 'Hot-swappable gasket-mount 75% RGB keyboard paired with an ultra-light 58g wireless optical mouse.',
      specs: [
        { label: 'Connectivity', value: '2.4GHz Wireless / Bluetooth / USB-C' },
        { label: 'Switches', value: 'Gateron Pro Red Linear' },
        { label: 'Mouse Sensor', value: '26,000 DPI Optical' },
        { label: 'Battery Life', value: 'Up to 80 Hours' }
      ]
    },
    {
      id: 'prod-nvme-ddr5',
      sku: 'DR-MEM-2TB32',
      name: 'Samsung 990 PRO 1TB NVMe + Vengeance 32GB DDR5 Kit',
      brand: 'Samsung / Corsair',
      category: 'Storage & RAM',
      price: 78900,
      oldPrice: 86000,
      stock: 11,
      badge: 'Upgrade Kit',
      featured: true,
      warranty: '5 Years Limited Warranty',
      image: 'assets/images/storage-ram.jpg',
      shortDesc: 'Ultimate speed upgrade bundle delivering 7,450 MB/s read speeds and 6000MHz CL30 DDR5 memory.',
      specs: [
        { label: 'SSD Speed', value: '7,450 MB/s Read / 6,900 MB/s Write' },
        { label: 'Memory Capacity', value: '32GB (2x16GB) DDR5' },
        { label: 'Memory Speed', value: '6000MHz CL30 XMP 3.0 / EXPO' },
        { label: 'Form Factor', value: 'M.2 2280 + UDIMM' }
      ]
    },
    {
      id: 'prod-workstation-lpt',
      sku: 'DR-LPT-PRO14',
      name: 'Lenovo ThinkBook 14 Gen 6 Business Ultrabook',
      brand: 'Lenovo',
      category: 'Laptops',
      price: 265000,
      oldPrice: null,
      stock: 8,
      badge: 'Business',
      featured: false,
      warranty: '2 Years Official Warranty',
      image: 'assets/images/laptop-pro.jpg',
      shortDesc: 'Sleek aluminum chassis built for developers, executives, and students with all-day battery life.',
      specs: [
        { label: 'Processor', value: 'Intel Core i5-1335U' },
        { label: 'RAM & Storage', value: '16GB DDR5 / 512GB NVMe SSD' },
        { label: 'Weight', value: '1.38 kg' },
        { label: 'Ports', value: 'Thunderbolt 4, HDMI 2.1, RJ-45' }
      ]
    },
    {
      id: 'prod-creator-pc',
      sku: 'DR-PC-STUDIO',
      name: 'DR Studio Creator Workstation (i7-14700K / 64GB RAM)',
      brand: 'DR Custom',
      category: 'Desktops & Custom PCs',
      price: 498000,
      oldPrice: 525000,
      stock: 2,
      badge: 'Creator Pick',
      featured: false,
      warranty: '3 Years Warranty',
      image: 'assets/images/hero-pc.jpg',
      shortDesc: 'Engineered for 4K Premiere Pro, Blender 3D rendering, and software compilation under sustained loads.',
      specs: [
        { label: 'CPU', value: 'Intel Core i7-14700K (20 Cores)' },
        { label: 'GPU', value: 'RTX 4070 12GB' },
        { label: 'Memory', value: '64GB DDR5 5600MHz' },
        { label: 'Storage', value: '2TB NVMe Gen4 SSD' }
      ]
    }
  ];

  const DEFAULT_SERVICES = [
    {
      id: 'srv-custom-pc',
      title: 'Custom Gaming & Workstation PC Builds',
      priceLabel: 'Free with Full Parts Purchase',
      turnaround: '24 Hours',
      icon: 'cpu',
      description:
        'Precision cable management, BIOS tuning, XMP/EXPO setup, thermal optimization, and 12-hour stress testing before handover.'
    },
    {
      id: 'srv-laptop-repair',
      title: 'Laptop Chip-Level & Screen Repair',
      priceLabel: 'From Rs. 3,500',
      turnaround: '1 - 3 Days',
      icon: 'wrench',
      description:
        'Motherboard micro-soldering, hinge restoration, keyboard replacement, display upgrades, and genuine battery swaps.'
    },
    {
      id: 'srv-thermal',
      title: 'Deep Thermal Cleaning & Repasting',
      priceLabel: 'Rs. 4,500',
      turnaround: 'Same Day',
      icon: 'wind',
      description:
        'Ultrasonic dust removal and premium Thermal Grizzly Kryonaut / PTM7950 application to drop CPU/GPU temperatures.'
    },
    {
      id: 'srv-networking',
      title: 'Office Networking, Server & CCTV Solutions',
      priceLabel: 'Custom Quote',
      turnaround: 'Site Survey Within 24h',
      icon: 'wifi',
      description:
        'Structured Cat6 cabling, MikroTik/Ubiquiti Wi-Fi mesh setups, NAS storage servers, and HD IP camera installations.'
    },
    {
      id: 'srv-upgrade',
      title: 'SSD, RAM & OS Optimization Upgrades',
      priceLabel: 'Rs. 2,500 + Parts',
      turnaround: '2 Hours',
      icon: 'zap',
      description:
        'Clone your existing drive without data loss, upgrade to NVMe & DDR5, and install licensed Windows & drivers.'
    },
    {
      id: 'srv-recovery',
      title: 'Data Recovery & Diagnostics',
      priceLabel: 'Inspection Rs. 1,500',
      turnaround: '1 - 4 Days',
      icon: 'shield',
      description:
        'Safe recovery for accidentally formatted drives, failing HDDs/SSDs, and complete hardware fault diagnostics.'
    }
  ];

  function safeParse(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return structuredClone(fallback);
      return JSON.parse(raw);
    } catch (err) {
      console.warn('Store read fallback for', key, err);
      return structuredClone(fallback);
    }
  }

  function safeSave(key, data) {
    try {
      localStorage.setItem(key, JSON.stringify(data));
      return true;
    } catch (err) {
      console.error('Failed to save to localStorage:', err);
      return false;
    }
  }

  function ensureInitialized() {
    if (!localStorage.getItem(KEYS.CONFIG)) {
      safeSave(KEYS.CONFIG, DEFAULT_CONFIG);
    }
    if (!localStorage.getItem(KEYS.PRODUCTS)) {
      safeSave(KEYS.PRODUCTS, DEFAULT_PRODUCTS);
    }
    if (!localStorage.getItem(KEYS.SERVICES)) {
      safeSave(KEYS.SERVICES, DEFAULT_SERVICES);
    }
    if (!localStorage.getItem(KEYS.CART)) {
      safeSave(KEYS.CART, []);
    }
    if (!localStorage.getItem(KEYS.ORDERS)) {
      safeSave(KEYS.ORDERS, []);
    }
    if (!localStorage.getItem(KEYS.INQUIRIES)) {
      safeSave(KEYS.INQUIRIES, []);
    }
  }

  ensureInitialized();

  const DRStore = {
    KEYS,
    DEFAULT_CONFIG,
    DEFAULT_PRODUCTS,
    DEFAULT_SERVICES,

    // --- Config ---
    getConfig() {
      const saved = safeParse(KEYS.CONFIG, DEFAULT_CONFIG);
      return Object.assign({}, DEFAULT_CONFIG, saved);
    },
    saveConfig(newConfig) {
      const merged = Object.assign({}, this.getConfig(), newConfig);
      safeSave(KEYS.CONFIG, merged);
      return merged;
    },
    resetConfig() {
      safeSave(KEYS.CONFIG, DEFAULT_CONFIG);
      return structuredClone(DEFAULT_CONFIG);
    },

    // --- Products ---
    getProducts() {
      return safeParse(KEYS.PRODUCTS, DEFAULT_PRODUCTS);
    },
    getProductById(id) {
      return this.getProducts().find((p) => p.id === id) || null;
    },
    saveProducts(products) {
      safeSave(KEYS.PRODUCTS, products);
      return products;
    },
    upsertProduct(product) {
      const list = this.getProducts();
      const idx = list.findIndex((p) => p.id === product.id);
      if (idx >= 0) {
        list[idx] = product;
      } else {
        list.unshift(product);
      }
      this.saveProducts(list);
      return product;
    },
    deleteProduct(id) {
      const list = this.getProducts().filter((p) => p.id !== id);
      this.saveProducts(list);
      // Clean deleted item from cart
      const cart = this.getCart().filter((c) => c.productId !== id);
      safeSave(KEYS.CART, cart);
      return list;
    },
    getCategories() {
      const prods = this.getProducts();
      const cats = new Set(prods.map((p) => p.category).filter(Boolean));
      return Array.from(cats);
    },
    resetProducts() {
      safeSave(KEYS.PRODUCTS, DEFAULT_PRODUCTS);
      return structuredClone(DEFAULT_PRODUCTS);
    },

    // --- Services ---
    getServices() {
      return safeParse(KEYS.SERVICES, DEFAULT_SERVICES);
    },
    saveServices(services) {
      safeSave(KEYS.SERVICES, services);
      return services;
    },
    upsertService(service) {
      const list = this.getServices();
      const idx = list.findIndex((s) => s.id === service.id);
      if (idx >= 0) list[idx] = service;
      else list.unshift(service);
      this.saveServices(list);
      return service;
    },
    deleteService(id) {
      const list = this.getServices().filter((s) => s.id !== id);
      this.saveServices(list);
      return list;
    },

    // --- Cart ---
    getCart() {
      return safeParse(KEYS.CART, []);
    },
    getCartCount() {
      return this.getCart().reduce((sum, item) => sum + Number(item.qty || 0), 0);
    },
    addToCart(productId, qty = 1) {
      const product = this.getProductById(productId);
      if (!product || product.stock <= 0) return { ok: false, reason: 'Out of stock' };
      const cart = this.getCart();
      const existing = cart.find((c) => c.productId === productId);
      const nextQty = (existing ? existing.qty : 0) + qty;
      if (nextQty > product.stock) {
        return { ok: false, reason: `Only ${product.stock} unit(s) available in stock.` };
      }
      if (existing) {
        existing.qty = nextQty;
      } else {
        cart.push({ productId, qty });
      }
      safeSave(KEYS.CART, cart);
      return { ok: true, cart };
    },
    updateCartQty(productId, qty) {
      const product = this.getProductById(productId);
      let cart = this.getCart();
      if (qty <= 0) {
        cart = cart.filter((c) => c.productId !== productId);
      } else {
        const maxStock = product ? product.stock : qty;
        const clamped = Math.min(qty, maxStock);
        const item = cart.find((c) => c.productId === productId);
        if (item) item.qty = clamped;
      }
      safeSave(KEYS.CART, cart);
      return cart;
    },
    removeFromCart(productId) {
      const cart = this.getCart().filter((c) => c.productId !== productId);
      safeSave(KEYS.CART, cart);
      return cart;
    },
    clearCart() {
      safeSave(KEYS.CART, []);
    },

    // --- Orders & Inquiries ---
    getOrders() {
      return safeParse(KEYS.ORDERS, []);
    },
    addOrder(order) {
      const list = this.getOrders();
      list.unshift(order);
      safeSave(KEYS.ORDERS, list);
      return order;
    },
    updateOrderStatus(orderId, status) {
      const list = this.getOrders();
      const target = list.find((o) => o.id === orderId);
      if (target) target.status = status;
      safeSave(KEYS.ORDERS, list);
      return list;
    },
    deleteOrder(orderId) {
      const list = this.getOrders().filter((o) => o.id !== orderId);
      safeSave(KEYS.ORDERS, list);
      return list;
    },

    getInquiries() {
      return safeParse(KEYS.INQUIRIES, []);
    },
    addInquiry(inquiry) {
      const list = this.getInquiries();
      list.unshift(inquiry);
      safeSave(KEYS.INQUIRIES, list);
      return inquiry;
    },
    deleteInquiry(id) {
      const list = this.getInquiries().filter((i) => i.id !== id);
      safeSave(KEYS.INQUIRIES, list);
      return list;
    },

    // --- Formatting & Helpers ---
    formatPrice(amount) {
      const cfg = this.getConfig();
      const num = Number(amount || 0);
      return `${cfg.currencySymbol} ${num.toLocaleString('en-US')}`;
    },

    exportBackup() {
      return JSON.stringify(
        {
          exportedAt: new Date().toISOString(),
          version: 1,
          config: this.getConfig(),
          products: this.getProducts(),
          services: this.getServices(),
          orders: this.getOrders(),
          inquiries: this.getInquiries()
        },
        null,
        2
      );
    },

    importBackup(jsonString) {
      const parsed = JSON.parse(jsonString);
      if (!parsed || typeof parsed !== 'object') throw new Error('Invalid backup file');
      if (parsed.config) this.saveConfig(parsed.config);
      if (Array.isArray(parsed.products)) this.saveProducts(parsed.products);
      if (Array.isArray(parsed.services)) this.saveServices(parsed.services);
      if (Array.isArray(parsed.orders)) safeSave(KEYS.ORDERS, parsed.orders);
      if (Array.isArray(parsed.inquiries)) safeSave(KEYS.INQUIRIES, parsed.inquiries);
      return true;
    },

    resetAll() {
      safeSave(KEYS.CONFIG, DEFAULT_CONFIG);
      safeSave(KEYS.PRODUCTS, DEFAULT_PRODUCTS);
      safeSave(KEYS.SERVICES, DEFAULT_SERVICES);
      safeSave(KEYS.CART, []);
    }
  };

  window.DRStore = DRStore;
})(window);
