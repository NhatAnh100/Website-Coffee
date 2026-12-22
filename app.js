(() => {
  'use strict';

  const STORAGE_KEY = 'moc_tra_menu_v1';
  const AUTH_USERS_KEY = 'moc_tra_users_v1';
  const AUTH_SESSION_KEY = 'moc_tra_session_v1';
  const PROMO_INTERVAL_MS = 3000;

  const PRESET_IMAGES = [
    { label: 'Trà Sữa Đường Đen', src: 'assets/brown-sugar-boba.jpg' },
    { label: 'Trà Sữa Ô Long', src: 'assets/oolong-milk-tea.jpg' },
    { label: 'Trà Đào Cam Sả', src: 'assets/peach-orange-tea.jpg' },
    { label: 'Trà Dâu Tằm', src: 'assets/mulberry-crystal-tea.jpg' },
    { label: 'Matcha Kem Muối', src: 'assets/matcha-cheese-foam.jpg' },
    { label: 'Cà Phê Muối', src: 'assets/salted-cream-coffee.jpg' },
    { label: 'Khoai Môn Sữa Tươi', src: 'assets/taro-fresh-milk.jpg' },
    { label: 'Trà Vải Hoa Hồng', src: 'assets/rose-lychee-tea.jpg' }
  ];

  const CATEGORY_ICONS = ['🧋', '🍑', '🍵', '☕', '🥛', '🍓', '🍋', '🥭', '🧊', '🍯', '🌸', '✨'];

  const DEFAULT_CATEGORIES = [
    { id: 'tra-sua', name: 'Trà Sữa', icon: '🧋', desc: 'Đậm vị trà rang, béo mịn tự nhiên cùng trân châu thủ công' },
    { id: 'tra-trai-cay', name: 'Trà Trái Cây', icon: '🍑', desc: 'Thanh mát từ trái cây tươi cắt lát và nền trà ủ lạnh' },
    { id: 'matcha-kem-muoi', name: 'Matcha & Kem Muối', icon: '🍵', desc: 'Bột Uji Matcha Nhật Bản kết hợp lớp kem phô mai mặn béo' },
    { id: 'ca-phe', name: 'Cà Phê Đặc Sản', icon: '☕', desc: 'Hạt Robusta & Arabica rang mộc, hậu vị sâu và thơm nồng' },
    { id: 'sua-tuoi', name: 'Sữa Tươi & Đá Xay', icon: '🥛', desc: 'Sữa tươi thanh trùng kết hợp khoai môn nghiền & topping mềm' }
  ];

  const DEFAULT_DRINKS = [
    {
      id: 'drink-1',
      name: 'Trà Sữa Trân Châu Đường Đen',
      categoryId: 'tra-sua',
      price: 49000,
      oldPrice: 55000,
      badge: 'Best Seller',
      desc: 'Sữa tươi thanh béo hòa quyện đường đen nấu chậm thơm mùi caramel và trân châu dẻo mềm.',
      image: 'assets/brown-sugar-boba.jpg'
    },
    {
      id: 'drink-2',
      name: 'Trà Sữa Ô Long Nướng Hoàng Kim',
      categoryId: 'tra-sua',
      price: 52000,
      oldPrice: null,
      badge: 'Signature',
      desc: 'Trà Ô Long rang khói nhẹ thơm sâu, phủ kem sữa mịn màng cùng trân châu hoàng kim giòn dai.',
      image: 'assets/oolong-milk-tea.jpg'
    },
    {
      id: 'drink-3',
      name: 'Trà Đào Cam Sả Tươi',
      categoryId: 'tra-trai-cay',
      price: 45000,
      oldPrice: null,
      badge: 'Best Seller',
      desc: 'Hồng trà ủ lạnh thanh dịu, đào miếng giòn ngọt tự nhiên, lát cam vàng và hương sả tươi thư giãn.',
      image: 'assets/peach-orange-tea.jpg'
    },
    {
      id: 'drink-4',
      name: 'Trà Dâu Tằm Pha Lê',
      categoryId: 'tra-trai-cay',
      price: 48000,
      oldPrice: 54000,
      badge: 'Mới',
      desc: 'Mứt dâu tằm Đà Lạt chua ngọt hài hòa trên nền trà nhài mát lạnh kèm thạch pha lê giòn rụm.',
      image: 'assets/mulberry-crystal-tea.jpg'
    },
    {
      id: 'drink-5',
      name: 'Trà Vải Hoa Hồng',
      categoryId: 'tra-trai-cay',
      price: 46000,
      oldPrice: null,
      badge: 'Yêu thích',
      desc: 'Hương hoa hồng dịu nhẹ hòa quyện cùng vải thiều mọng nước và trà trắng thanh tao.',
      image: 'assets/rose-lychee-tea.jpg'
    },
    {
      id: 'drink-6',
      name: 'Uji Matcha Kem Phô Mai Muối',
      categoryId: 'matcha-kem-muoi',
      price: 58000,
      oldPrice: 64000,
      badge: 'Signature',
      desc: 'Matcha Uji Nhật Bản đậm vị umami, sữa tươi lạnh và lớp kem phô mai muối đánh bông sánh mịn.',
      image: 'assets/matcha-cheese-foam.jpg'
    },
    {
      id: 'drink-7',
      name: 'Cà Phê Muối Kem Béo',
      categoryId: 'ca-phe',
      price: 39000,
      oldPrice: null,
      badge: 'Best Seller',
      desc: 'Cà phê phin đậm đà kết hợp lớp kem muối biển béo mặn nhẹ và bột cacao thơm nức.',
      image: 'assets/salted-cream-coffee.jpg'
    },
    {
      id: 'drink-8',
      name: 'Sữa Tươi Khoai Môn Nghiền',
      categoryId: 'sua-tuoi',
      price: 52000,
      oldPrice: null,
      badge: 'Mới',
      desc: 'Khoai môn tươi nghiền mịn bùi béo quyện cùng sữa tươi lạnh và viên mochi khoai môn dẻo thơm.',
      image: 'assets/taro-fresh-milk.jpg'
    }
  ];

  // Application State
  const state = {
    categories: [],
    drinks: [],
    cart: [],
    currentView: 'home',
    activeCategoryId: 'all',
    searchQuery: '',
    sortBy: 'default',
    quickPriceMode: false,
    editingPriceDrinkId: null,
    selectedFormImage: PRESET_IMAGES[0].src,
    selectedCategoryIcon: CATEGORY_ICONS[0],
    currentOrderDrinkId: null,
    orderQty: 1,
    orderSugar: '70% đường',
    orderIce: 'Đá vừa',
    promoSlides: [],
    promoIndex: 0,
    promoTrackPos: 0,
    promoTimerId: null,
    promoSnapTimerId: null,
    currentUser: null,
    authMode: 'login'
  };

  // DOM References
  const el = {
    homeView: document.getElementById('homeView'),
    menuView: document.getElementById('menuView'),
    siteHeaderOrderBtn: document.getElementById('siteHeaderOrderBtn'),
    heroGoMenuBtn: document.getElementById('heroGoMenuBtn'),
    heroScrollFeaturedBtn: document.getElementById('heroScrollFeaturedBtn'),
    homeFeaturedSection: document.getElementById('homeFeaturedSection'),
    homeFeaturedGrid: document.getElementById('homeFeaturedGrid'),
    homeViewAllMenuBtn: document.getElementById('homeViewAllMenuBtn'),
    homeCategoryGrid: document.getElementById('homeCategoryGrid'),
    heroBobaStage: document.getElementById('heroBobaStage'),
    bobaCupInteractive: document.getElementById('bobaCupInteractive'),
    bobaPhysicsCanvas: document.getElementById('bobaPhysicsCanvas'),
    bobaShakeHint: document.getElementById('bobaShakeHint'),
    sidebar: document.getElementById('sidebar'),
    sidebarBackdrop: document.getElementById('sidebarBackdrop'),
    openSidebarBtn: document.getElementById('openSidebarBtn'),
    closeSidebarBtn: document.getElementById('closeSidebarBtn'),
    categoryList: document.getElementById('categoryList'),
    openAddCategoryBtn: document.getElementById('openAddCategoryBtn'),
    headerQuickPriceBtn: document.getElementById('headerQuickPriceBtn'),
    exitQuickPriceBtn: document.getElementById('exitQuickPriceBtn'),
    bulkPriceBar: document.getElementById('bulkPriceBar'),
    promoCarousel: document.getElementById('promoCarousel'),
    promoTrack: document.getElementById('promoTrack'),
    promoDots: document.getElementById('promoDots'),
    promoPrevBtn: document.getElementById('promoPrevBtn'),
    promoNextBtn: document.getElementById('promoNextBtn'),
    searchInput: document.getElementById('searchInput'),
    clearSearchBtn: document.getElementById('clearSearchBtn'),
    sortSelect: document.getElementById('sortSelect'),
    activeCategoryTitle: document.getElementById('activeCategoryTitle'),
    activeCategorySubtitle: document.getElementById('activeCategorySubtitle'),
    resultCountPill: document.getElementById('resultCountPill'),
    drinkGrid: document.getElementById('drinkGrid'),
    emptyState: document.getElementById('emptyState'),
    emptyClearBtn: document.getElementById('emptyClearBtn'),
    emptyAddBtn: document.getElementById('emptyAddBtn'),

    // Add / Edit Drink Modal
    drinkModal: document.getElementById('drinkModal'),
    drinkModalTitle: document.getElementById('drinkModalTitle'),
    drinkForm: document.getElementById('drinkForm'),
    drinkIdInput: document.getElementById('drinkIdInput'),
    drinkNameInput: document.getElementById('drinkNameInput'),
    drinkCategoryInput: document.getElementById('drinkCategoryInput'),
    drinkBadgeInput: document.getElementById('drinkBadgeInput'),
    drinkPriceLabel: document.getElementById('drinkPriceLabel'),
    drinkPriceInput: document.getElementById('drinkPriceInput'),
    drinkDiscountToggle: document.getElementById('drinkDiscountToggle'),
    discountDetailsBox: document.getElementById('discountDetailsBox'),
    drinkSalePriceInput: document.getElementById('drinkSalePriceInput'),
    drinkDiscountPercentInput: document.getElementById('drinkDiscountPercentInput'),
    discountSummaryText: document.getElementById('discountSummaryText'),
    drinkDescInput: document.getElementById('drinkDescInput'),
    drinkImagePreview: document.getElementById('drinkImagePreview'),
    previewPricePill: document.getElementById('previewPricePill'),
    presetGallery: document.getElementById('presetGallery'),
    drinkImageFileInput: document.getElementById('drinkImageFileInput'),
    drinkImageUrlInput: document.getElementById('drinkImageUrlInput'),
    deleteDrinkModalBtn: document.getElementById('deleteDrinkModalBtn'),
    saveDrinkSubmitBtn: document.getElementById('saveDrinkSubmitBtn'),

    // Category Modal
    categoryModal: document.getElementById('categoryModal'),
    categoryForm: document.getElementById('categoryForm'),
    newCategoryNameInput: document.getElementById('newCategoryNameInput'),
    categoryIconPicker: document.getElementById('categoryIconPicker'),

    // Order Modal
    orderModal: document.getElementById('orderModal'),
    orderModalCategory: document.getElementById('orderModalCategory'),
    orderDrinkImg: document.getElementById('orderDrinkImg'),
    orderDrinkName: document.getElementById('orderDrinkName'),
    orderDrinkDesc: document.getElementById('orderDrinkDesc'),
    orderDrinkBasePrice: document.getElementById('orderDrinkBasePrice'),
    orderDrinkOldPrice: document.getElementById('orderDrinkOldPrice'),
    orderDrinkDiscountBadge: document.getElementById('orderDrinkDiscountBadge'),
    sizeOptions: document.getElementById('sizeOptions'),
    sugarOptions: document.getElementById('sugarOptions'),
    iceOptions: document.getElementById('iceOptions'),
    toppingOptions: document.getElementById('toppingOptions'),
    orderQtyMinus: document.getElementById('orderQtyMinus'),
    orderQtyPlus: document.getElementById('orderQtyPlus'),
    orderQtyValue: document.getElementById('orderQtyValue'),
    orderTotalPrice: document.getElementById('orderTotalPrice'),
    confirmAddToCartBtn: document.getElementById('confirmAddToCartBtn'),

    // Cart Drawer
    openCartBtn: document.getElementById('openCartBtn'),
    closeCartBtn: document.getElementById('closeCartBtn'),
    cartBackdrop: document.getElementById('cartBackdrop'),
    cartDrawer: document.getElementById('cartDrawer'),
    cartCountBadge: document.getElementById('cartCountBadge'),
    cartItemCountLabel: document.getElementById('cartItemCountLabel'),
    cartItemsContainer: document.getElementById('cartItemsContainer'),
    cartSubtotal: document.getElementById('cartSubtotal'),
    cartTotal: document.getElementById('cartTotal'),
    checkoutBtn: document.getElementById('checkoutBtn'),

    // Triggers
    headerAddDrinkBtn: document.getElementById('headerAddDrinkBtn'),
    sidebarAddDrinkBtn: document.getElementById('sidebarAddDrinkBtn'),
    brandLogo: document.getElementById('brandLogo'),
    toastContainer: document.getElementById('toastContainer'),

    // Auth & Account
    headerAuthGuest: document.getElementById('headerAuthGuest'),
    headerAuthUser: document.getElementById('headerAuthUser'),
    openLoginBtn: document.getElementById('openLoginBtn'),
    openRegisterBtn: document.getElementById('openRegisterBtn'),
    userMenuBtn: document.getElementById('userMenuBtn'),
    userAvatarInitial: document.getElementById('userAvatarInitial'),
    userHeaderName: document.getElementById('userHeaderName'),
    userDropdown: document.getElementById('userDropdown'),
    userDropdownName: document.getElementById('userDropdownName'),
    userDropdownContact: document.getElementById('userDropdownContact'),
    openAccountModalBtn: document.getElementById('openAccountModalBtn'),
    logoutBtn: document.getElementById('logoutBtn'),
    authModalTitle: document.getElementById('authModalTitle'),
    authModalSubtitle: document.getElementById('authModalSubtitle'),
    authFormError: document.getElementById('authFormError'),
    loginForm: document.getElementById('loginForm'),
    loginIdentifier: document.getElementById('loginIdentifier'),
    loginPassword: document.getElementById('loginPassword'),
    loginRemember: document.getElementById('loginRemember'),
    registerForm: document.getElementById('registerForm'),
    registerName: document.getElementById('registerName'),
    registerIdentifier: document.getElementById('registerIdentifier'),
    registerPassword: document.getElementById('registerPassword'),
    registerConfirmPassword: document.getElementById('registerConfirmPassword'),
    accountAvatar: document.getElementById('accountAvatar'),
    accountName: document.getElementById('accountName'),
    accountContact: document.getElementById('accountContact'),
    accountJoined: document.getElementById('accountJoined'),
    accountOrderCount: document.getElementById('accountOrderCount'),
    accountOrdersList: document.getElementById('accountOrdersList'),
    accountLogoutBtn: document.getElementById('accountLogoutBtn')
  };

  // ============================================================
  // HELPERS
  // ============================================================

  function formatVND(amount) {
    const num = Math.max(0, Math.round(Number(amount) || 0));
    return num.toLocaleString('vi-VN') + '₫';
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function slugify(str) {
    return str
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'loai-' + Date.now();
  }

  function showToast(message, variant = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast ${variant === 'accent' ? 'toast-accent' : ''}`;
    toast.innerHTML = `<span class="toast-dot"></span><span>${escapeHtml(message)}</span>`;
    el.toastContainer.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'opacity 0.2s ease, transform 0.2s ease';
      setTimeout(() => toast.remove(), 220);
    }, 3000);
  }

  function saveState() {
    try {
      const payload = {
        categories: state.categories,
        drinks: state.drinks,
        cart: state.cart
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch (err) {
      console.warn('Không thể lưu vào localStorage:', err);
    }
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed.categories) && parsed.categories.length > 0 && Array.isArray(parsed.drinks)) {
          state.categories = parsed.categories;
          state.drinks = parsed.drinks;
          state.cart = Array.isArray(parsed.cart) ? parsed.cart : [];
          return;
        }
      }
    } catch (err) {
      console.warn('Lỗi đọc dữ liệu đã lưu:', err);
    }
    state.categories = structuredClone(DEFAULT_CATEGORIES);
    state.drinks = structuredClone(DEFAULT_DRINKS);
    state.cart = [];
  }

  function getCategoryById(id) {
    return state.categories.find((c) => c.id === id);
  }

  function getFilteredDrinks() {
    const q = state.searchQuery.trim().toLowerCase();
    let list = state.drinks.filter((drink) => {
      const matchCat = state.activeCategoryId === 'all' || drink.categoryId === state.activeCategoryId;
      if (!matchCat) return false;
      if (!q) return true;
      const catName = getCategoryById(drink.categoryId)?.name?.toLowerCase() || '';
      return (
        drink.name.toLowerCase().includes(q) ||
        (drink.desc || '').toLowerCase().includes(q) ||
        catName.includes(q)
      );
    });

    if (state.sortBy === 'price-asc') {
      list = [...list].sort((a, b) => a.price - b.price);
    } else if (state.sortBy === 'price-desc') {
      list = [...list].sort((a, b) => b.price - a.price);
    } else if (state.sortBy === 'name-asc') {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name, 'vi'));
    }

    return list;
  }

  // ============================================================
  // RENDERING
  // ============================================================

  function renderSidebarCategories() {
    const counts = {};
    state.drinks.forEach((d) => {
      counts[d.categoryId] = (counts[d.categoryId] || 0) + 1;
    });

    const allBtn = `
      <button type="button" class="category-item ${state.activeCategoryId === 'all' ? 'active' : ''}" data-category-id="all">
        <span class="category-item-left">
          <span class="category-icon" aria-hidden="true">🍹</span>
          <span class="category-name">Tất cả đồ uống</span>
        </span>
        <span class="category-count">${state.drinks.length}</span>
      </button>
    `;

    const catButtons = state.categories
      .map((cat) => {
        const count = counts[cat.id] || 0;
        const isActive = state.activeCategoryId === cat.id;
        return `
          <button type="button" class="category-item ${isActive ? 'active' : ''}" data-category-id="${escapeHtml(cat.id)}">
            <span class="category-item-left">
              <span class="category-icon" aria-hidden="true">${escapeHtml(cat.icon || '🧋')}</span>
              <span class="category-name">${escapeHtml(cat.name)}</span>
            </span>
            <span class="category-count">${count}</span>
          </button>
        `;
      })
      .join('');

    el.categoryList.innerHTML = allBtn + catButtons;
  }

  function renderCatalogHeader(filteredCount) {
    if (state.activeCategoryId === 'all') {
      el.activeCategoryTitle.textContent = 'Tất cả đồ uống';
      el.activeCategorySubtitle.textContent = state.searchQuery
        ? `Kết quả tìm kiếm cho "${state.searchQuery}"`
        : 'Hiển thị toàn bộ thực đơn hiện có tại Hà Phương Tea';
    } else {
      const cat = getCategoryById(state.activeCategoryId);
      el.activeCategoryTitle.textContent = cat ? `${cat.icon || ''} ${cat.name}` : 'Thực đơn';
      el.activeCategorySubtitle.textContent = cat?.desc || 'Danh mục nước uống chọn lọc';
    }
    el.resultCountPill.textContent = `${filteredCount} món`;
  }

  function getBadgeClass(badge) {
    if (badge === 'Best Seller') return 'badge-best';
    if (badge === 'Mới') return 'badge-new';
    return '';
  }

  function renderDrinks(flashedDrinkId = null) {
    const drinks = getFilteredDrinks();
    renderCatalogHeader(drinks.length);

    document.body.classList.toggle('quick-price-active', state.quickPriceMode);
    el.bulkPriceBar.classList.toggle('hidden', !state.quickPriceMode);
    el.headerQuickPriceBtn.classList.toggle('active', state.quickPriceMode);

    if (drinks.length === 0) {
      el.drinkGrid.innerHTML = '';
      el.emptyState.classList.remove('hidden');
      return;
    }

    el.emptyState.classList.add('hidden');

    el.drinkGrid.innerHTML = drinks
      .map((drink) => {
        const cat = getCategoryById(drink.categoryId);
        const catName = cat ? cat.name : 'Đồ uống';
        const isEditingPrice = state.editingPriceDrinkId === drink.id;
        const hasOldPrice = drink.oldPrice && drink.oldPrice > drink.price;
        const discountPct = hasOldPrice ? Math.round(((drink.oldPrice - drink.price) / drink.oldPrice) * 100) : 0;
        const badgeHtml = drink.badge
          ? `<span class="drink-badge ${getBadgeClass(drink.badge)}">${escapeHtml(drink.badge)}</span>`
          : '';

        const footerHtml = isEditingPrice
          ? `
            <div class="drink-footer is-editing">
              <div class="inline-price-editor" data-price-editor="${escapeHtml(drink.id)}">
                <div class="inline-price-input-row">
                  <button type="button" class="inline-step-btn" data-step-price="-1000" data-drink-id="${escapeHtml(drink.id)}" title="Giảm 1.000₫">−</button>
                  <input
                    type="number"
                    class="inline-price-input"
                    id="inlinePriceInput-${escapeHtml(drink.id)}"
                    value="${drink.price}"
                    min="1000"
                    step="1000"
                    aria-label="Nhập giá mới cho ${escapeHtml(drink.name)}"
                  />
                  <button type="button" class="inline-step-btn" data-step-price="1000" data-drink-id="${escapeHtml(drink.id)}" title="Tăng 1.000₫">+</button>
                </div>
                <div class="inline-price-actions">
                  <button type="button" class="inline-save-btn" data-save-price="${escapeHtml(drink.id)}">Lưu giá</button>
                  <button type="button" class="inline-cancel-btn" data-cancel-price="${escapeHtml(drink.id)}">Hủy</button>
                </div>
              </div>
            </div>
          `
          : `
            <div class="drink-footer">
              <div class="drink-price-col" ${state.quickPriceMode ? `data-start-price-edit="${escapeHtml(drink.id)}" title="Bấm để chỉnh sửa giá nhanh"` : ''}>
                <span class="price-current ${hasOldPrice ? 'is-sale' : ''}">${formatVND(drink.price)}</span>
                ${hasOldPrice
            ? `<div class="price-old-row"><span class="price-old">${formatVND(drink.oldPrice)}</span><span class="price-discount-tag">-${discountPct}%</span></div>`
            : ''
          }
              </div>
              <button type="button" class="order-cta-btn" data-order-drink="${escapeHtml(drink.id)}">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
                <span>Chọn mua</span>
              </button>
            </div>
          `;

        return `
          <article class="drink-card ${flashedDrinkId === drink.id ? 'price-flash' : ''}" data-drink-card="${escapeHtml(drink.id)}">
            <div class="drink-media">
              <img src="${escapeHtml(drink.image)}" alt="${escapeHtml(drink.name)}" loading="lazy" onerror="this.src='assets/brown-sugar-boba.jpg'" />
              ${badgeHtml}
              <div class="drink-card-actions">
                <button type="button" class="card-icon-btn" data-edit-drink="${escapeHtml(drink.id)}" title="Chỉnh sửa thông tin & giảm giá">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>
                </button>
                <button type="button" class="card-icon-btn danger" data-delete-drink="${escapeHtml(drink.id)}" title="Xóa món">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>
                </button>
              </div>
            </div>
            <div class="drink-body">
              <span class="drink-category-tag">${escapeHtml(catName)}</span>
              <h3 class="drink-name">${escapeHtml(drink.name)}</h3>
              <p class="drink-desc">${escapeHtml(drink.desc || 'Hương vị thơm ngon, pha chế tươi mới theo yêu cầu.')}</p>
              ${footerHtml}
            </div>
          </article>
        `;
      })
      .join('');

    if (state.editingPriceDrinkId) {
      const input = document.getElementById(`inlinePriceInput-${state.editingPriceDrinkId}`);
      if (input) {
        input.focus();
        input.select();
      }
    }
  }

  function renderCart() {
    const totalCount = state.cart.reduce((sum, item) => sum + item.qty, 0);
    const subtotal = state.cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);

    el.cartCountBadge.textContent = String(totalCount);
    el.cartItemCountLabel.textContent = `${totalCount} sản phẩm`;
    el.cartSubtotal.textContent = formatVND(subtotal);
    el.cartTotal.textContent = formatVND(subtotal);
    el.checkoutBtn.disabled = state.cart.length === 0;

    if (state.cart.length === 0) {
      el.cartItemsContainer.innerHTML = `
        <div class="cart-empty">
          <p>Giỏ hàng đang trống.<br />Hãy chọn món nước yêu thích để thưởng thức nhé!</p>
        </div>
      `;
      return;
    }

    el.cartItemsContainer.innerHTML = state.cart
      .map((item, idx) => {
        const extras = [
          `Size ${item.size}`,
          item.sugar,
          item.ice,
          ...(item.toppings || [])
        ].join(' • ');
        return `
          <div class="cart-item">
            <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.name)}" onerror="this.src='assets/brown-sugar-boba.jpg'" />
            <div class="cart-item-info">
              <div class="cart-item-top">
                <h4 class="cart-item-name">${escapeHtml(item.name)}</h4>
                <button type="button" class="cart-item-remove" data-cart-remove="${idx}" aria-label="Xóa khỏi giỏ">&times;</button>
              </div>
              <div class="cart-item-meta">${escapeHtml(extras)}</div>
              <div class="cart-item-bottom">
                <span class="cart-item-price">${formatVND(item.unitPrice * item.qty)}</span>
                <div class="cart-mini-qty">
                  <button type="button" data-cart-qty="${idx}" data-delta="-1" aria-label="Giảm">−</button>
                  <span>${item.qty}</span>
                  <button type="button" data-cart-qty="${idx}" data-delta="1" aria-label="Tăng">+</button>
                </div>
              </div>
            </div>
          </div>
        `;
      })
      .join('');
  }

  // ============================================================
  // PROMO BANNER CAROUSEL (MÓN MỚI & MÓN HOT)
  // ============================================================

  function getPromoDrinks() {
    const priority = { 'Mới': 1, 'Best Seller': 2, 'Signature': 3, 'Yêu thích': 4 };
    const featured = state.drinks.filter((d) => Boolean(d.badge));
    const list = featured.length > 0 ? featured : state.drinks.slice(0, 5);
    return [...list]
      .sort((a, b) => (priority[a.badge] || 9) - (priority[b.badge] || 9))
      .slice(0, 6);
  }

  function getPromoBadgeMeta(badge) {
    if (badge === 'Mới') {
      return { text: '✨ Món Mới Ra Mắt', cls: 'is-new', chip: '✨ Mới ra mắt' };
    }
    if (badge === 'Best Seller') {
      return { text: '🔥 Món Hot • Best Seller', cls: '', chip: '🔥 Bán chạy nhất' };
    }
    if (badge === 'Signature') {
      return { text: '⭐ Signature Đặc Biệt', cls: 'is-signature', chip: '⭐ Độc quyền tại Hà Phương Tea' };
    }
    if (badge === 'Yêu thích') {
      return { text: '💛 Khách Hàng Yêu Thích', cls: '', chip: '💛 Đánh giá 4.9★' };
    }
    return { text: '🍹 Đề Xuất Hôm Nay', cls: '', chip: '🍹 Pha chế tươi mới' };
  }

  function buildPromoSlideHtml(drink, isClone = false) {
    const cat = getCategoryById(drink.categoryId);
    const meta = getPromoBadgeMeta(drink.badge);
    const hasOld = drink.oldPrice && drink.oldPrice > drink.price;
    const discountPct = hasOld ? Math.round(((drink.oldPrice - drink.price) / drink.oldPrice) * 100) : 0;
    const themeClass = `theme-${drink.categoryId || 'default'}`;

    return `
      <div class="promo-slide ${escapeHtml(themeClass)}" ${isClone ? 'aria-hidden="true"' : ''}>
        <div class="promo-slide-bg" aria-hidden="true">
          <img src="${escapeHtml(drink.image)}" alt="" onerror="this.src='assets/hero-milk-tea-bg.jpg'" />
        </div>
        <div class="promo-slide-scrim" aria-hidden="true"></div>
        <div class="promo-slide-copy">
          <div class="promo-tag-row">
            <span class="promo-badge ${meta.cls}">${meta.text}</span>
            ${cat ? `<span class="promo-cat-pill">${escapeHtml(cat.icon || '')} ${escapeHtml(cat.name)}</span>` : ''}
          </div>
          <h2 class="promo-title">${escapeHtml(drink.name)}</h2>
          <p class="promo-desc">${escapeHtml(drink.desc || 'Hương vị thơm ngon, pha chế tươi mới theo yêu cầu.')}</p>
          <div class="promo-price-row">
            <span class="promo-price-now">${formatVND(drink.price)}</span>
            ${hasOld ? `<span class="promo-price-old">${formatVND(drink.oldPrice)}</span>` : ''}
            ${discountPct > 0 ? `<span class="promo-discount-pill">Giảm ${discountPct}%</span>` : ''}
          </div>
          <div class="promo-cta-row">
            <button type="button" class="btn btn-primary btn-lg" data-promo-order="${escapeHtml(drink.id)}">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
              <span>Đặt ngay</span>
            </button>
          </div>
        </div>
        <div class="promo-slide-visual">
          <div class="promo-image-frame">
            <img src="${escapeHtml(drink.image)}" alt="${escapeHtml(drink.name)}" onerror="this.src='assets/brown-sugar-boba.jpg'" />
            <span class="promo-floating-chip">${meta.chip}</span>
          </div>
        </div>
      </div>
    `;
  }

  function clearPromoSnapTimer() {
    if (state.promoSnapTimerId) {
      clearTimeout(state.promoSnapTimerId);
      state.promoSnapTimerId = null;
    }
  }

  function setPromoTrackTransform(pos, animate = true) {
    if (!animate) {
      el.promoTrack.style.transition = 'none';
      el.promoTrack.style.transform = `translateX(-${pos * 100}%)`;
      void el.promoTrack.offsetWidth;
      el.promoTrack.style.transition = '';
    } else {
      el.promoTrack.style.transition = '';
      el.promoTrack.style.transform = `translateX(-${pos * 100}%)`;
    }
  }

  function updatePromoDotsUI() {
    const dots = el.promoDots.querySelectorAll('.promo-dot');
    dots.forEach((dot, idx) => {
      dot.classList.toggle('active', idx === state.promoIndex);
    });
  }

  function finalizePromoEdgeSnap() {
    clearPromoSnapTimer();
    const total = state.promoSlides.length;
    if (total <= 1) return;
    if (state.promoTrackPos === total + 1) {
      state.promoTrackPos = 1;
      setPromoTrackTransform(1, false);
    } else if (state.promoTrackPos === 0) {
      state.promoTrackPos = total;
      setPromoTrackTransform(total, false);
    }
  }

  function renderPromoCarousel(resetIndex = false) {
    const slides = getPromoDrinks();
    state.promoSlides = slides;
    clearPromoSnapTimer();

    if (slides.length === 0) {
      el.promoCarousel.classList.add('hidden');
      stopPromoTimer();
      return;
    }

    el.promoCarousel.classList.remove('hidden');
    if (resetIndex || state.promoIndex >= slides.length) {
      state.promoIndex = 0;
    }

    if (slides.length > 1) {
      const firstClone = buildPromoSlideHtml(slides[0], true);
      const lastClone = buildPromoSlideHtml(slides[slides.length - 1], true);
      const realSlides = slides.map((d) => buildPromoSlideHtml(d, false)).join('');
      el.promoTrack.innerHTML = lastClone + realSlides + firstClone;
      state.promoTrackPos = state.promoIndex + 1;
    } else {
      el.promoTrack.innerHTML = buildPromoSlideHtml(slides[0], false);
      state.promoTrackPos = 0;
    }

    el.promoDots.innerHTML = slides
      .map(
        (drink, idx) =>
          `<button type="button" class="promo-dot ${idx === state.promoIndex ? 'active' : ''}" data-promo-dot="${idx}" aria-label="Xem ${escapeHtml(drink.name)}"></button>`
      )
      .join('');

    const showNav = slides.length > 1;
    el.promoPrevBtn.classList.toggle('hidden', !showNav);
    el.promoNextBtn.classList.toggle('hidden', !showNav);

    setPromoTrackTransform(state.promoTrackPos, false);
    updatePromoDotsUI();
    if (state.currentView === 'menu') {
      resetAndStartPromoTimer();
    } else {
      stopPromoTimer();
    }
  }

  function stepPromoSlide(delta, resetTimer = true) {
    const total = state.promoSlides.length;
    if (total <= 1) return;
    finalizePromoEdgeSnap();

    state.promoTrackPos += delta;
    state.promoIndex = (((state.promoIndex + delta) % total) + total) % total;
    setPromoTrackTransform(state.promoTrackPos, true);
    updatePromoDotsUI();

    if (state.promoTrackPos === 0 || state.promoTrackPos === total + 1) {
      state.promoSnapTimerId = setTimeout(finalizePromoEdgeSnap, 720);
    }
    if (resetTimer) {
      resetAndStartPromoTimer();
    }
  }

  function goToPromoSlide(index) {
    const total = state.promoSlides.length;
    if (total <= 1) return;
    finalizePromoEdgeSnap();

    state.promoIndex = ((index % total) + total) % total;
    state.promoTrackPos = state.promoIndex + 1;
    setPromoTrackTransform(state.promoTrackPos, true);
    updatePromoDotsUI();
    resetAndStartPromoTimer();
  }

  function stopPromoTimer() {
    if (state.promoTimerId) {
      clearTimeout(state.promoTimerId);
      state.promoTimerId = null;
    }
  }

  function schedulePromoNext(delayMs) {
    stopPromoTimer();
    if (state.promoSlides.length <= 1) return;
    state.promoTimerId = setTimeout(() => {
      if (state.promoSlides.length <= 1) return;
      stepPromoSlide(1, false);
      schedulePromoNext(PROMO_INTERVAL_MS);
    }, delayMs);
  }

  function resetAndStartPromoTimer() {
    schedulePromoNext(PROMO_INTERVAL_MS);
  }

  function renderHomeShowcase() {
    const featured = getPromoDrinks().slice(0, 4);
    el.homeFeaturedGrid.innerHTML = featured
      .map((drink) => {
        const cat = getCategoryById(drink.categoryId);
        const catName = cat ? cat.name : 'Đồ uống';
        const hasOldPrice = drink.oldPrice && drink.oldPrice > drink.price;
        const discountPct = hasOldPrice ? Math.round(((drink.oldPrice - drink.price) / drink.oldPrice) * 100) : 0;
        const badgeHtml = drink.badge
          ? `<span class="drink-badge ${getBadgeClass(drink.badge)}">${escapeHtml(drink.badge)}</span>`
          : '';
        return `
          <article class="drink-card">
            <div class="drink-media">
              <img src="${escapeHtml(drink.image)}" alt="${escapeHtml(drink.name)}" loading="lazy" onerror="this.src='assets/brown-sugar-boba.jpg'" />
              ${badgeHtml}
            </div>
            <div class="drink-body">
              <span class="drink-category-tag">${escapeHtml(catName)}</span>
              <h3 class="drink-name">${escapeHtml(drink.name)}</h3>
              <p class="drink-desc">${escapeHtml(drink.desc || 'Hương vị thơm ngon, pha chế tươi mới theo yêu cầu.')}</p>
              <div class="drink-footer">
                <div class="drink-price-col">
                  <span class="price-current ${hasOldPrice ? 'is-sale' : ''}">${formatVND(drink.price)}</span>
                  ${
                    hasOldPrice
                      ? `<div class="price-old-row"><span class="price-old">${formatVND(drink.oldPrice)}</span><span class="price-discount-tag">-${discountPct}%</span></div>`
                      : ''
                  }
                </div>
                <button type="button" class="order-cta-btn" data-order-drink="${escapeHtml(drink.id)}">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round"><path d="M12 5v14M5 12h14"/></svg>
                  <span>Chọn mua</span>
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join('');

    const counts = {};
    state.drinks.forEach((d) => {
      counts[d.categoryId] = (counts[d.categoryId] || 0) + 1;
    });

    el.homeCategoryGrid.innerHTML = state.categories
      .map(
        (cat) => `
          <button type="button" class="home-cat-card" data-home-cat="${escapeHtml(cat.id)}">
            <div class="home-cat-top">
              <span class="home-cat-icon" aria-hidden="true">${escapeHtml(cat.icon || '🧋')}</span>
              <span class="home-cat-count">${counts[cat.id] || 0} món</span>
            </div>
            <h3>${escapeHtml(cat.name)}</h3>
            <p>${escapeHtml(cat.desc || 'Các món đồ uống chọn lọc thơm ngon.')}</p>
          </button>
        `
      )
      .join('');
  }

  function switchView(viewName, { categoryId = null, updateHash = true } = {}) {
    const target = viewName === 'menu' ? 'menu' : 'home';
    state.currentView = target;

    if (categoryId) {
      state.activeCategoryId = categoryId;
      state.editingPriceDrinkId = null;
      renderSidebarCategories();
      renderDrinks();
    }

    el.homeView.classList.toggle('hidden', target !== 'home');
    el.menuView.classList.toggle('hidden', target !== 'menu');
    el.siteHeaderOrderBtn.classList.toggle('hidden', target === 'menu');

    document.querySelectorAll('[data-nav-view]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.navView === target);
    });

    if (target === 'menu') {
      finalizePromoEdgeSnap();
      resetAndStartPromoTimer();
    } else {
      stopPromoTimer();
      closeMobileSidebar();
    }

    if (updateHash) {
      const nextHash = target === 'menu' ? '#thuc-don' : '#trang-chu';
      if (window.location.hash !== nextHash) {
        history.replaceState(null, '', nextHash);
      }
    }

    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function renderAll(flashedDrinkId = null, resetPromo = false) {
    renderHomeShowcase();
    renderPromoCarousel(resetPromo);
    renderSidebarCategories();
    renderDrinks(flashedDrinkId);
    renderCart();
  }

  // ============================================================
  // INLINE & BULK PRICE EDITING
  // ============================================================

  function startInlinePriceEdit(drinkId) {
    state.editingPriceDrinkId = drinkId;
    renderDrinks();
  }

  function cancelInlinePriceEdit() {
    state.editingPriceDrinkId = null;
    renderDrinks();
  }

  function saveInlinePrice(drinkId) {
    const input = document.getElementById(`inlinePriceInput-${drinkId}`);
    if (!input) return;
    const rawVal = Number(input.value);
    if (!Number.isFinite(rawVal) || rawVal < 1000) {
      showToast('Vui lòng nhập giá hợp lệ (tối thiểu 1.000₫).', 'accent');
      input.focus();
      return;
    }

    const drink = state.drinks.find((d) => d.id === drinkId);
    if (!drink) return;

    const newPrice = Math.round(rawVal);
    drink.price = newPrice;
    if (drink.oldPrice && drink.oldPrice <= newPrice) {
      drink.oldPrice = null;
    }

    state.editingPriceDrinkId = null;
    saveState();
    renderAll(drinkId);
    showToast(`Đã cập nhật giá "${drink.name}" thành ${formatVND(newPrice)}`);
  }

  function applyBulkPriceDelta(delta) {
    const targets = getFilteredDrinks();
    if (targets.length === 0) return;

    targets.forEach((drink) => {
      const updated = Math.max(5000, drink.price + delta);
      drink.price = updated;
      if (drink.oldPrice && drink.oldPrice <= updated) {
        drink.oldPrice = null;
      }
    });

    saveState();
    renderAll();
    const label = delta > 0 ? `+${formatVND(delta)}` : `-${formatVND(Math.abs(delta))}`;
    showToast(`Đã điều chỉnh ${label} cho ${targets.length} đồ uống`);
  }

  function setQuickPriceMode(enabled) {
    state.quickPriceMode = Boolean(enabled);
    if (!state.quickPriceMode) {
      state.editingPriceDrinkId = null;
    }
    renderDrinks();
  }

  // ============================================================
  // ADD / EDIT / DELETE DRINK MODAL
  // ============================================================

  function populateCategorySelect(selectedId) {
    el.drinkCategoryInput.innerHTML = state.categories
      .map(
        (cat) =>
          `<option value="${escapeHtml(cat.id)}" ${cat.id === selectedId ? 'selected' : ''}>${escapeHtml(cat.icon || '')} ${escapeHtml(cat.name)}</option>`
      )
      .join('');
  }

  function renderPresetGallery() {
    el.presetGallery.innerHTML = PRESET_IMAGES.map(
      (img) => `
        <button type="button" class="preset-thumb ${state.selectedFormImage === img.src ? 'selected' : ''}" data-preset-src="${escapeHtml(img.src)}" title="${escapeHtml(img.label)}">
          <img src="${escapeHtml(img.src)}" alt="${escapeHtml(img.label)}" />
        </button>
      `
    ).join('');
  }

  function updateDiscountUI() {
    const isDiscountOn = el.drinkDiscountToggle.checked;
    el.discountDetailsBox.classList.toggle('hidden', !isDiscountOn);
    el.drinkPriceLabel.innerHTML = isDiscountOn
      ? 'Giá gốc (VNĐ) <span class="req">*</span>'
      : 'Giá bán (VNĐ) <span class="req">*</span>';

    if (!isDiscountOn) {
      el.discountSummaryText.textContent = '';
      el.discountSummaryText.classList.remove('is-invalid');
      updateFormPreview();
      return;
    }

    const originalPrice = Math.round(Number(el.drinkPriceInput.value) || 0);
    const salePrice = Math.round(Number(el.drinkSalePriceInput.value) || 0);

    if (originalPrice < 1000 || salePrice < 1000) {
      el.discountSummaryText.textContent = 'Nhập đầy đủ giá gốc và giá sau giảm để xem mức giảm.';
      el.discountSummaryText.classList.add('is-invalid');
    } else if (salePrice >= originalPrice) {
      el.discountSummaryText.textContent = 'Giá sau giảm phải thấp hơn giá gốc.';
      el.discountSummaryText.classList.add('is-invalid');
    } else {
      const saved = originalPrice - salePrice;
      const pct = Math.round((saved / originalPrice) * 100);
      el.discountSummaryText.textContent = `Giá gốc ${formatVND(originalPrice)} → Giảm ${formatVND(saved)} (-${pct}%) • Còn ${formatVND(salePrice)}`;
      el.discountSummaryText.classList.remove('is-invalid');
    }

    updateFormPreview();
  }

  function syncDiscountFromSalePrice() {
    const originalPrice = Math.round(Number(el.drinkPriceInput.value) || 0);
    const salePrice = Math.round(Number(el.drinkSalePriceInput.value) || 0);
    if (originalPrice > 0 && salePrice > 0 && salePrice < originalPrice) {
      el.drinkDiscountPercentInput.value = Math.max(1, Math.round(((originalPrice - salePrice) / originalPrice) * 100));
    } else {
      el.drinkDiscountPercentInput.value = '';
    }
    updateDiscountUI();
  }

  function syncDiscountFromPercent(percentVal) {
    const originalPrice = Math.round(Number(el.drinkPriceInput.value) || 0);
    const pct = Math.min(90, Math.max(1, Math.round(Number(percentVal) || 0)));
    if (originalPrice >= 1000 && pct > 0) {
      const computed = Math.max(1000, Math.round((originalPrice * (100 - pct)) / 100));
      el.drinkSalePriceInput.value = computed < originalPrice ? computed : Math.max(1000, originalPrice - 1000);
      el.drinkDiscountPercentInput.value = pct;
    }
    updateDiscountUI();
  }

  function updateFormPreview() {
    el.drinkImagePreview.src = state.selectedFormImage || PRESET_IMAGES[0].src;
    const baseVal = Math.round(Number(el.drinkPriceInput.value) || 0);
    const isDiscountOn = el.drinkDiscountToggle.checked;
    const saleVal = Math.round(Number(el.drinkSalePriceInput.value) || 0);

    if (isDiscountOn && baseVal > 0 && saleVal > 0 && saleVal < baseVal) {
      const pct = Math.round(((baseVal - saleVal) / baseVal) * 100);
      el.previewPricePill.innerHTML = `
        <span class="preview-old-price">${formatVND(baseVal)}</span>
        <span>${formatVND(saleVal)}</span>
        <span class="preview-discount-chip">-${pct}%</span>
      `;
    } else {
      el.previewPricePill.textContent = baseVal > 0 ? formatVND(baseVal) : '0₫';
    }
  }

  function setMediaTab(tabName) {
    document.querySelectorAll('.media-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.mediaTab === tabName);
    });
    document.getElementById('mediaPresetPane').classList.toggle('hidden', tabName !== 'preset');
    document.getElementById('mediaUploadPane').classList.toggle('hidden', tabName !== 'upload');
    document.getElementById('mediaUrlPane').classList.toggle('hidden', tabName !== 'url');
  }

  function openDrinkModal(drinkId = null) {
    const editingDrink = drinkId ? state.drinks.find((d) => d.id === drinkId) : null;
    el.drinkForm.reset();
    el.drinkImageUrlInput.value = '';
    setMediaTab('preset');

    if (editingDrink) {
      el.drinkModalTitle.textContent = 'Chỉnh sửa nước uống';
      el.saveDrinkSubmitBtn.textContent = 'Cập nhật món';
      el.deleteDrinkModalBtn.classList.remove('hidden');

      el.drinkIdInput.value = editingDrink.id;
      el.drinkNameInput.value = editingDrink.name;
      populateCategorySelect(editingDrink.categoryId);
      el.drinkBadgeInput.value = editingDrink.badge || '';
      const hasDiscount = Boolean(editingDrink.oldPrice && editingDrink.oldPrice > editingDrink.price);
      el.drinkDiscountToggle.checked = hasDiscount;
      if (hasDiscount) {
        el.drinkPriceInput.value = editingDrink.oldPrice;
        el.drinkSalePriceInput.value = editingDrink.price;
        el.drinkDiscountPercentInput.value = Math.round(((editingDrink.oldPrice - editingDrink.price) / editingDrink.oldPrice) * 100);
      } else {
        el.drinkPriceInput.value = editingDrink.price;
        el.drinkSalePriceInput.value = '';
        el.drinkDiscountPercentInput.value = '';
      }
      el.drinkDescInput.value = editingDrink.desc || '';
      state.selectedFormImage = editingDrink.image || PRESET_IMAGES[0].src;
    } else {
      el.drinkModalTitle.textContent = 'Thêm nước uống mới';
      el.saveDrinkSubmitBtn.textContent = 'Thêm vào thực đơn';
      el.deleteDrinkModalBtn.classList.add('hidden');

      el.drinkIdInput.value = '';
      const defaultCat =
        state.activeCategoryId !== 'all' ? state.activeCategoryId : state.categories[0]?.id || '';
      populateCategorySelect(defaultCat);
      el.drinkBadgeInput.value = 'Mới';
      el.drinkDiscountToggle.checked = false;
      el.drinkPriceInput.value = 45000;
      el.drinkSalePriceInput.value = '';
      el.drinkDiscountPercentInput.value = '';
      el.drinkDescInput.value = '';
      state.selectedFormImage = PRESET_IMAGES[0].src;
    }

    renderPresetGallery();
    updateDiscountUI();
    openModal('drinkModal');
    setTimeout(() => el.drinkNameInput.focus(), 60);
  }

  function handleDrinkFormSubmit(e) {
    e.preventDefault();

    const id = el.drinkIdInput.value.trim();
    const name = el.drinkNameInput.value.trim();
    const categoryId = el.drinkCategoryInput.value;
    const basePrice = Math.round(Number(el.drinkPriceInput.value));
    const isDiscountOn = el.drinkDiscountToggle.checked;
    const salePriceRaw = Math.round(Number(el.drinkSalePriceInput.value));
    const badge = el.drinkBadgeInput.value;
    const desc = el.drinkDescInput.value.trim();
    const image = state.selectedFormImage || PRESET_IMAGES[0].src;

    if (!name) {
      showToast('Vui lòng nhập tên nước uống.', 'accent');
      el.drinkNameInput.focus();
      return;
    }
    if (!Number.isFinite(basePrice) || basePrice < 1000) {
      showToast('Vui lòng nhập giá hợp lệ (tối thiểu 1.000₫).', 'accent');
      el.drinkPriceInput.focus();
      return;
    }

    let price = basePrice;
    let oldPrice = null;

    if (isDiscountOn) {
      if (!Number.isFinite(salePriceRaw) || salePriceRaw < 1000) {
        showToast('Vui lòng nhập giá sau giảm hợp lệ (tối thiểu 1.000₫).', 'accent');
        el.drinkSalePriceInput.focus();
        return;
      }
      if (salePriceRaw >= basePrice) {
        showToast('Giá sau giảm phải thấp hơn giá gốc.', 'accent');
        el.drinkSalePriceInput.focus();
        return;
      }
      oldPrice = basePrice;
      price = salePriceRaw;
    }

    if (id) {
      const existing = state.drinks.find((d) => d.id === id);
      if (existing) {
        Object.assign(existing, { name, categoryId, price, oldPrice, badge, desc, image });
        saveState();
        closeModal('drinkModal');
        renderAll(existing.id);
        showToast(`Đã cập nhật "${name}" (${formatVND(price)})`);
      }
    } else {
      const newDrink = {
        id: 'drink-' + Date.now(),
        name,
        categoryId,
        price,
        oldPrice,
        badge,
        desc: desc || 'Hương vị thơm ngon, pha chế tươi mới theo yêu cầu.',
        image
      };
      state.drinks.unshift(newDrink);
      if (state.activeCategoryId !== 'all' && state.activeCategoryId !== categoryId) {
        state.activeCategoryId = categoryId;
      }
      saveState();
      closeModal('drinkModal');
      renderAll(newDrink.id, true);
      showToast(`Đã thêm "${name}" vào thực đơn!`);
    }
  }

  function deleteDrink(drinkId) {
    const drink = state.drinks.find((d) => d.id === drinkId);
    if (!drink) return;
    if (!window.confirm(`Bạn có chắc muốn xóa "${drink.name}" khỏi thực đơn?`)) return;

    state.drinks = state.drinks.filter((d) => d.id !== drinkId);
    if (state.editingPriceDrinkId === drinkId) {
      state.editingPriceDrinkId = null;
    }
    saveState();
    closeModal('drinkModal');
    renderAll();
    showToast(`Đã xóa "${drink.name}" khỏi thực đơn.`, 'accent');
  }

  function compressImageFile(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const maxDim = 640;
          let { width, height } = img;
          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.84));
        };
        img.onerror = reject;
        img.src = reader.result;
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  }

  // ============================================================
  // ADD CATEGORY MODAL
  // ============================================================

  function openCategoryModal() {
    el.categoryForm.reset();
    state.selectedCategoryIcon = CATEGORY_ICONS[0];
    el.categoryIconPicker.innerHTML = CATEGORY_ICONS.map(
      (ic) =>
        `<button type="button" class="icon-choice ${ic === state.selectedCategoryIcon ? 'selected' : ''}" data-cat-icon="${ic}">${ic}</button>`
    ).join('');
    openModal('categoryModal');
    setTimeout(() => el.newCategoryNameInput.focus(), 60);
  }

  function handleCategoryFormSubmit(e) {
    e.preventDefault();
    const name = el.newCategoryNameInput.value.trim();
    if (!name) {
      showToast('Vui lòng nhập tên loại nước.', 'accent');
      return;
    }
    const baseId = slugify(name);
    const id = state.categories.some((c) => c.id === baseId) ? `${baseId}-${Date.now().toString().slice(-3)}` : baseId;
    state.categories.push({
      id,
      name,
      icon: state.selectedCategoryIcon,
      desc: `Các món ${name.toLowerCase()} thơm ngon đặc biệt`
    });
    state.activeCategoryId = id;
    saveState();
    closeModal('categoryModal');
    renderAll();
    showToast(`Đã thêm loại nước "${name}"`);
  }

  // ============================================================
  // ORDER CUSTOMIZATION & CART
  // ============================================================

  function computeOrderUnitPrice() {
    const drink = state.drinks.find((d) => d.id === state.currentOrderDrinkId);
    if (!drink) return 0;
    const sizeRadio = el.sizeOptions.querySelector('input[name="drinkSize"]:checked');
    const sizeExtra = Number(sizeRadio?.dataset.extra || 0);
    let toppingExtra = 0;
    el.toppingOptions.querySelectorAll('input[type="checkbox"]:checked').forEach((cb) => {
      toppingExtra += Number(cb.dataset.extra || 0);
    });
    return drink.price + sizeExtra + toppingExtra;
  }

  function updateOrderTotalUI() {
    const total = computeOrderUnitPrice() * state.orderQty;
    el.orderQtyValue.textContent = String(state.orderQty);
    el.orderTotalPrice.textContent = formatVND(total);
  }

  function openOrderModal(drinkId) {
    const drink = state.drinks.find((d) => d.id === drinkId);
    if (!drink) return;
    const cat = getCategoryById(drink.categoryId);

    state.currentOrderDrinkId = drinkId;
    state.orderQty = 1;
    state.orderSugar = '70% đường';
    state.orderIce = 'Đá vừa';

    el.orderModalCategory.textContent = cat ? `${cat.icon || ''} ${cat.name}` : 'Đồ uống';
    el.orderDrinkImg.src = drink.image;
    el.orderDrinkImg.alt = drink.name;
    el.orderDrinkName.textContent = drink.name;
    el.orderDrinkDesc.textContent = drink.desc || '';
    el.orderDrinkBasePrice.textContent = formatVND(drink.price);

    const hasDiscount = Boolean(drink.oldPrice && drink.oldPrice > drink.price);
    if (hasDiscount) {
      const saved = drink.oldPrice - drink.price;
      const pct = Math.round((saved / drink.oldPrice) * 100);
      el.orderDrinkOldPrice.textContent = formatVND(drink.oldPrice);
      el.orderDrinkOldPrice.classList.remove('hidden');
      el.orderDrinkDiscountBadge.textContent = `Giảm ${formatVND(saved)} (-${pct}%)`;
      el.orderDrinkDiscountBadge.classList.remove('hidden');
    } else {
      el.orderDrinkOldPrice.classList.add('hidden');
      el.orderDrinkDiscountBadge.classList.add('hidden');
    }

    // Reset size
    el.sizeOptions.querySelectorAll('.option-pill').forEach((pill, i) => {
      const radio = pill.querySelector('input');
      radio.checked = i === 0;
      pill.classList.toggle('active', i === 0);
    });

    // Reset sugar & ice
    el.sugarOptions.querySelectorAll('.choice-chip').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.value === state.orderSugar);
    });
    el.iceOptions.querySelectorAll('.choice-chip').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.value === state.orderIce);
    });

    // Reset toppings
    el.toppingOptions.querySelectorAll('input[type="checkbox"]').forEach((cb) => {
      cb.checked = false;
    });

    updateOrderTotalUI();
    openModal('orderModal');
  }

  function confirmAddToCart() {
    const drink = state.drinks.find((d) => d.id === state.currentOrderDrinkId);
    if (!drink) return;

    const sizeRadio = el.sizeOptions.querySelector('input[name="drinkSize"]:checked');
    const size = sizeRadio ? sizeRadio.value : 'M';
    const toppings = [];
    el.toppingOptions.querySelectorAll('input[type="checkbox"]:checked').forEach((cb) => {
      toppings.push(cb.value);
    });

    const unitPrice = computeOrderUnitPrice();
    const key = JSON.stringify({ id: drink.id, size, sugar: state.orderSugar, ice: state.orderIce, toppings });
    const existing = state.cart.find((item) => item.key === key);

    if (existing) {
      existing.qty += state.orderQty;
      existing.unitPrice = unitPrice;
    } else {
      state.cart.push({
        key,
        drinkId: drink.id,
        name: drink.name,
        image: drink.image,
        size,
        sugar: state.orderSugar,
        ice: state.orderIce,
        toppings,
        unitPrice,
        qty: state.orderQty
      });
    }

    saveState();
    renderCart();
    closeModal('orderModal');
    showToast(`Đã thêm ${state.orderQty} ly "${drink.name}" vào giỏ hàng`);
  }

  // ============================================================
  // MODALS, DRAWERS & MOBILE SIDEBAR
  // ============================================================

  function openModal(id) {
    document.getElementById(id)?.classList.remove('hidden');
  }

  function closeModal(id) {
    document.getElementById(id)?.classList.add('hidden');
  }

  function openCartDrawer() {
    el.cartDrawer.classList.add('open');
    el.cartBackdrop.classList.add('show');
  }

  function closeCartDrawer() {
    el.cartDrawer.classList.remove('open');
    el.cartBackdrop.classList.remove('show');
  }

  function openMobileSidebar() {
    el.sidebar.classList.add('open');
    el.sidebarBackdrop.classList.add('show');
  }

  function closeMobileSidebar() {
    el.sidebar.classList.remove('open');
    el.sidebarBackdrop.classList.remove('show');
  }

  // ============================================================
  // EVENT LISTENERS
  // ============================================================

  function bindEvents() {
    // Sidebar Category Click
    el.categoryList.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-category-id]');
      if (!btn) return;
      state.activeCategoryId = btn.dataset.categoryId;
      state.editingPriceDrinkId = null;
      renderSidebarCategories();
      renderDrinks();
      closeMobileSidebar();
    });

    el.brandLogo.addEventListener('click', (e) => {
      e.preventDefault();
      switchView('home');
    });

    // Global Header Navigation & Landing Page Triggers
    document.querySelectorAll('[data-nav-view]').forEach((btn) => {
      btn.addEventListener('click', () => {
        switchView(btn.dataset.navView);
      });
    });

    [el.siteHeaderOrderBtn, el.heroGoMenuBtn, el.homeViewAllMenuBtn].forEach((btn) => {
      btn.addEventListener('click', () => {
        switchView('menu');
      });
    });

    el.heroScrollFeaturedBtn.addEventListener('click', () => {
      el.homeFeaturedSection.scrollIntoView({ behavior: 'smooth' });
    });

    // Interactive Blender 3D Cup & Rigid-Body Interior Boba Physics (Strictly Inside Cup)
    if (el.heroBobaStage && el.bobaCupInteractive) {
      let shakeResetTimer = null;
      let bobaEngine = null;

      if (el.bobaPhysicsCanvas) {
        const canvas = el.bobaPhysicsCanvas;
        const ctx = canvas.getContext('2d');
        const pearls = [];
        const bubbles = [];
        let size = 470;
        let rafId = null;
        let tiltAccelX = 0;

        // Fluid slosh oscillator state (pendulum-style wave inside cup)
        const fluid = {
          tilt: 0,       // current liquid surface slope (-0.45 .. +0.45)
          vel: 0,        // angular slosh velocity
          energy: 0.14,  // wave ripple amplitude (spikes during shake, decays smoothly)
          phase: 0,
          swirl: 0
        };

        // Exact inner glass trapezoid walls measured from assets/hero-boba-cup-clean.png (normalized 0..1)
        const TOP_Y = 0.492;
        const SURFACE_Y = 0.548;
        const BOT_Y = 0.882;
        const TOP_LEFT = 0.314;
        const TOP_RIGHT = 0.686;
        const BOT_LEFT = 0.365;
        const BOT_RIGHT = 0.635;

        const getWallBoundsAtY = (ny) => {
          const t = Math.max(0, Math.min(1, (ny - TOP_Y) / (BOT_Y - TOP_Y)));
          return {
            left: (TOP_LEFT + (BOT_LEFT - TOP_LEFT) * t) * size,
            right: (TOP_RIGHT + (BOT_RIGHT - TOP_RIGHT) * t) * size
          };
        };

        const getFloorYAtX = (x) => {
          const halfSpan = ((BOT_RIGHT - BOT_LEFT) * size) * 0.5;
          const norm = Math.max(-1, Math.min(1, (x - size * 0.5) / halfSpan));
          return (BOT_Y + (1 - norm * norm) * 0.014) * size;
        };

        const getWaveSurfaceY = (x, phaseOffset = 0, ampScale = 1) => {
          const halfW = ((TOP_RIGHT - TOP_LEFT) * size) * 0.5;
          const relX = (x - size * 0.5) / halfW; // -1 .. +1 across cup width
          const slopeOffset = fluid.tilt * relX * (size * 0.072);
          const ripple =
            Math.sin(relX * Math.PI * 1.45 + fluid.phase + phaseOffset) *
            (size * 0.022 * fluid.energy * ampScale) +
            Math.cos(relX * Math.PI * 2.5 - fluid.phase * 1.35 + phaseOffset) *
            (size * 0.01 * fluid.energy * ampScale);
          return SURFACE_Y * size + slopeOffset + ripple;
        };

        const resizeCanvas = () => {
          const rect = el.bobaCupInteractive.getBoundingClientRect();
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          const nextSize = Math.max(240, rect.width || 470);
          const scale = size > 0 ? nextSize / size : 1;
          size = nextSize;
          canvas.width = Math.round(size * dpr);
          canvas.height = Math.round(size * dpr);
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
          if (pearls.length > 0 && Math.abs(scale - 1) > 0.01) {
            pearls.forEach((p) => {
              p.x *= scale;
              p.y *= scale;
              p.r = p.rRatio * size;
            });
            bubbles.forEach((b) => {
              b.x *= scale;
              b.y *= scale;
            });
          }
        };

        const initPearls = () => {
          pearls.length = 0;
          bubbles.length = 0;
          const total = 28;
          for (let i = 0; i < total; i++) {
            const layer = i < 12 ? 0 : 1;
            const rRatio = 0.025 + Math.random() * 0.0055;
            const r = rRatio * size;
            const ny = 0.72 + Math.random() * 0.15;
            const bounds = getWallBoundsAtY(ny);
            const x = bounds.left + r + Math.random() * Math.max(10, bounds.right - bounds.left - r * 2);
            pearls.push({
              x,
              y: ny * size,
              vx: (Math.random() - 0.5) * 0.8,
              vy: (Math.random() - 0.5) * 0.8,
              rRatio,
              r,
              layer,
              shineAngle: -0.65 + (Math.random() - 0.5) * 0.4
            });
          }

          for (let i = 0; i < 14; i++) {
            const ny = 0.58 + Math.random() * 0.28;
            const bounds = getWallBoundsAtY(ny);
            bubbles.push({
              x: bounds.left + 8 + Math.random() * Math.max(10, bounds.right - bounds.left - 16),
              y: ny * size,
              r: 1.5 + Math.random() * 2.5,
              speed: 0.25 + Math.random() * 0.45,
              alpha: 0.22 + Math.random() * 0.35
            });
          }
        };

        const shakeInteriorPearls = () => {
          // Multi-beat bartender slosh impulse driving BOTH the milk tea waves AND boba pearls together
          const applyBeat = (dirX, lift, waveKick) => {
            fluid.vel += dirX * waveKick;
            fluid.energy = Math.min(1.65, fluid.energy + 0.55);
            pearls.forEach((p) => {
              const rand = 0.65 + Math.random() * 0.75;
              p.vx += (dirX * 5.0 + (Math.random() - 0.5) * 4.5) * rand;
              p.vy -= (lift + Math.random() * 6.0) * rand;
            });
          };
          applyBeat(-1, 6.2, 0.22);
          setTimeout(() => applyBeat(1, 7.0, 0.26), 140);
          setTimeout(() => applyBeat(-1, 5.2, 0.2), 290);
          setTimeout(() => applyBeat(1, 3.8, 0.16), 440);
        };

        const traceCupClipPath = () => {
          const tlX = TOP_LEFT * size;
          const trX = TOP_RIGHT * size;
          const blX = BOT_LEFT * size;
          const brX = BOT_RIGHT * size;
          const topY = TOP_Y * size;
          const botY = BOT_Y * size;
          const dipY = (BOT_Y + 0.02) * size;

          ctx.beginPath();
          ctx.moveTo(tlX, topY);
          ctx.lineTo(trX, topY);
          ctx.lineTo(brX, botY);
          ctx.quadraticCurveTo(size * 0.5, dipY, blX, botY);
          ctx.closePath();
        };

        const drawSloshingLiquid = () => {
          const xStart = (TOP_LEFT - 0.02) * size;
          const xEnd = (TOP_RIGHT + 0.02) * size;
          const steps = 28;
          const dx = (xEnd - xStart) / steps;
          const bottomLimit = (BOT_Y + 0.03) * size;

          // 1) Back-layer caramel wave (slightly out of phase for 3D slosh depth)
          ctx.beginPath();
          for (let i = 0; i <= steps; i++) {
            const x = xStart + i * dx;
            const y = getWaveSurfaceY(x, 1.9, 0.9) - size * 0.008;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.lineTo(xEnd, bottomLimit);
          ctx.lineTo(xStart, bottomLimit);
          ctx.closePath();
          const backGrad = ctx.createLinearGradient(0, SURFACE_Y * size, 0, bottomLimit);
          backGrad.addColorStop(0, 'rgba(184, 114, 58, 0.42)');
          backGrad.addColorStop(0.55, 'rgba(156, 90, 40, 0.22)');
          backGrad.addColorStop(1, 'rgba(92, 40, 14, 0.28)');
          ctx.fillStyle = backGrad;
          ctx.fill();

          // 2) Front main sloshing milk tea wave body
          ctx.beginPath();
          const crestPoints = [];
          for (let i = 0; i <= steps; i++) {
            const x = xStart + i * dx;
            const y = getWaveSurfaceY(x, 0, 1);
            crestPoints.push({ x, y });
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.lineTo(xEnd, bottomLimit);
          ctx.lineTo(xStart, bottomLimit);
          ctx.closePath();

          const frontGrad = ctx.createLinearGradient(0, (SURFACE_Y - 0.04) * size, 0, bottomLimit);
          frontGrad.addColorStop(0, 'rgba(235, 186, 134, 0.56)');
          frontGrad.addColorStop(0.32, 'rgba(208, 142, 82, 0.36)');
          frontGrad.addColorStop(0.72, 'rgba(148, 76, 30, 0.24)');
          frontGrad.addColorStop(1, 'rgba(82, 32, 10, 0.44)');
          ctx.fillStyle = frontGrad;
          ctx.fill();

          // 3) Swirling caramel ribbon flowing side-to-side inside the tea
          const swirlShift = fluid.tilt * size * 0.14 + Math.sin(fluid.swirl) * size * 0.028;
          ctx.save();
          ctx.beginPath();
          const ry = size * 0.68;
          ctx.moveTo(xStart, ry + fluid.tilt * size * 0.05);
          ctx.bezierCurveTo(
            size * 0.42 + swirlShift,
            ry - size * (0.04 + 0.025 * fluid.energy),
            size * 0.58 + swirlShift,
            ry + size * (0.05 + 0.025 * fluid.energy),
            xEnd,
            ry - fluid.tilt * size * 0.05
          );
          ctx.lineWidth = size * 0.036;
          ctx.lineCap = 'round';
          ctx.strokeStyle = 'rgba(168, 92, 36, 0.22)';
          ctx.stroke();

          ctx.beginPath();
          const ry2 = size * 0.74;
          ctx.moveTo(xStart, ry2 - fluid.tilt * size * 0.04);
          ctx.bezierCurveTo(
            size * 0.45 - swirlShift * 0.8,
            ry2 + size * (0.04 + 0.02 * fluid.energy),
            size * 0.56 - swirlShift * 0.8,
            ry2 - size * (0.04 + 0.02 * fluid.energy),
            xEnd,
            ry2 + fluid.tilt * size * 0.04
          );
          ctx.lineWidth = size * 0.026;
          ctx.strokeStyle = 'rgba(255, 244, 226, 0.28)';
          ctx.stroke();
          ctx.restore();

          // 4) Frothy creamy highlight foam line riding on top of the sloshing wave crest
          ctx.save();
          ctx.beginPath();
          crestPoints.forEach((pt, idx) => {
            if (idx === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          });
          ctx.strokeStyle = 'rgba(255, 250, 240, 0.82)';
          ctx.lineWidth = Math.max(2.5, size * 0.0085);
          ctx.lineCap = 'round';
          ctx.stroke();
          ctx.restore();

          // 5) Micro-bubbles rising & drifting with the slosh current
          bubbles.forEach((b) => {
            const surfY = getWaveSurfaceY(b.x, 0, 1);
            if (b.y > surfY + 4) {
              ctx.beginPath();
              ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
              ctx.fillStyle = `rgba(255, 249, 238, ${b.alpha})`;
              ctx.fill();
            }
          });
        };

        const drawSubmergedPearl = (p) => {
          const isBack = p.layer === 0;

          // Subtle soft brown-sugar halo under each pearl
          ctx.beginPath();
          ctx.arc(p.x, p.y + 1.5, p.r * 1.06, 0, Math.PI * 2);
          ctx.fillStyle = isBack ? 'rgba(92, 46, 20, 0.14)' : 'rgba(65, 28, 10, 0.24)';
          ctx.fill();

          // Glossy dark brown-sugar tapioca gradient
          const grad = ctx.createRadialGradient(
            p.x - p.r * 0.34,
            p.y - p.r * 0.34,
            p.r * 0.08,
            p.x,
            p.y,
            p.r
          );
          if (isBack) {
            grad.addColorStop(0, '#9B6E52');
            grad.addColorStop(0.45, '#593320');
            grad.addColorStop(1, '#3A1D10');
          } else {
            grad.addColorStop(0, '#8A583C');
            grad.addColorStop(0.4, '#3B1C0E');
            grad.addColorStop(0.85, '#1F0C05');
            grad.addColorStop(1, '#140703');
          }

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
          ctx.globalAlpha = isBack ? 0.66 : 0.92;
          ctx.fillStyle = grad;
          ctx.fill();

          // Soft specular shine on pearl
          ctx.beginPath();
          ctx.ellipse(
            p.x - p.r * 0.3,
            p.y - p.r * 0.32,
            p.r * 0.28,
            p.r * 0.17,
            p.shineAngle,
            0,
            Math.PI * 2
          );
          ctx.fillStyle = isBack ? 'rgba(255, 242, 226, 0.35)' : 'rgba(255, 242, 228, 0.62)';
          ctx.fill();
          ctx.globalAlpha = 1;
        };

        const stepPhysics = (now) => {
          // Step fluid slosh spring oscillator
          const targetTilt = tiltAccelX * 1.1 + Math.sin(now * 0.0014) * 0.055;
          fluid.vel += (targetTilt - fluid.tilt) * 0.048;
          fluid.vel *= 0.92;
          fluid.tilt = Math.max(-0.68, Math.min(0.68, fluid.tilt + fluid.vel));
          fluid.energy = Math.max(0.14, fluid.energy * 0.985 + Math.abs(fluid.vel) * 0.32);
          fluid.phase += 0.055 + fluid.energy * 0.065;
          fluid.swirl += 0.025 + Math.abs(fluid.vel) * 0.25;

          // Step micro-bubbles
          bubbles.forEach((b) => {
            b.y -= b.speed + fluid.energy * 0.35;
            b.x += fluid.vel * 16 + Math.sin(now * 0.004 + b.r) * 0.25;
            const bounds = getWallBoundsAtY(b.y / size);
            if (b.x < bounds.left + 4) b.x = bounds.left + 4;
            if (b.x > bounds.right - 4) b.x = bounds.right - 4;
            const surfY = getWaveSurfaceY(b.x, 0, 1);
            if (b.y < surfY + 4) {
              b.y = (BOT_Y - 0.02 - Math.random() * 0.06) * size;
              const botB = getWallBoundsAtY(b.y / size);
              b.x = botB.left + 8 + Math.random() * Math.max(10, botB.right - botB.left - 16);
            }
          });

          const gravity = 0.26 * (size / 470);
          const liquidDrag = 0.962;
          const sloshCurrent = fluid.vel * 4.8;

          // Integrate pearl forces coupled to the sloshing milk tea current
          for (let i = 0; i < pearls.length; i++) {
            const p = pearls[i];
            p.vx += tiltAccelX + sloshCurrent * (p.layer === 1 ? 1 : 0.72);
            p.vy += gravity;
            p.vx *= liquidDrag;
            p.vy *= liquidDrag;
            p.x += p.vx;
            p.y += p.vy;
          }

          // Multiple iterations for natural chewy pearl piling & strict cup wall containment
          for (let iter = 0; iter < 4; iter++) {
            for (let i = 0; i < pearls.length; i++) {
              const a = pearls[i];
              for (let j = i + 1; j < pearls.length; j++) {
                const b = pearls[j];
                const minDist = (a.r + b.r) * (a.layer === b.layer ? 0.96 : 0.72);
                const dx = b.x - a.x;
                const dy = b.y - a.y;
                const distSq = dx * dx + dy * dy;
                if (distSq > 0.001 && distSq < minDist * minDist) {
                  const dist = Math.sqrt(distSq);
                  const overlap = (minDist - dist) * 0.5;
                  const nx = dx / dist;
                  const ny = dy / dist;
                  a.x -= nx * overlap;
                  a.y -= ny * overlap;
                  b.x += nx * overlap;
                  b.y += ny * overlap;

                  const relVx = b.vx - a.vx;
                  const relVy = b.vy - a.vy;
                  const sepVel = relVx * nx + relVy * ny;
                  if (sepVel < 0) {
                    const impulse = sepVel * 0.52;
                    a.vx += nx * impulse;
                    a.vy += ny * impulse;
                    b.vx -= nx * impulse;
                    b.vy -= ny * impulse;
                  }
                }
              }
            }

            // Cup walls, dynamic sloshing wave surface & curved bottom floor containment
            for (let i = 0; i < pearls.length; i++) {
              const p = pearls[i];
              const waveCeiling = getWaveSurfaceY(p.x, 0, 1) + p.r * 0.5;
              if (p.y < waveCeiling) {
                p.y = waveCeiling;
                if (p.vy < 0) p.vy *= -0.3;
              }
              const floorY = getFloorYAtX(p.x);
              if (p.y + p.r > floorY) {
                p.y = floorY - p.r;
                if (p.vy > 0) p.vy *= -0.25;
                p.vx *= 0.92;
              }
              const bounds = getWallBoundsAtY(p.y / size);
              if (p.x - p.r < bounds.left) {
                p.x = bounds.left + p.r;
                if (p.vx < 0) p.vx *= -0.4;
              } else if (p.x + p.r > bounds.right) {
                p.x = bounds.right - p.r;
                if (p.vx > 0) p.vx *= -0.4;
              }
            }
          }
        };

        const tick = (now) => {
          if (state.currentView !== 'home') {
            rafId = null;
            return;
          }

          stepPhysics(now);
          ctx.clearRect(0, 0, size, size);

          ctx.save();
          traceCupClipPath();
          ctx.clip();

          // 1) Dynamic sloshing milk tea & caramel swirl liquid inside the cup
          drawSloshingLiquid();

          // 2) Draw back layer pearls first, then front layer pearls
          for (let i = 0; i < pearls.length; i++) {
            if (pearls[i].layer === 0) drawSubmergedPearl(pearls[i]);
          }
          for (let i = 0; i < pearls.length; i++) {
            if (pearls[i].layer === 1) drawSubmergedPearl(pearls[i]);
          }

          // 3) Frosted-glass milk tea veil & glossy vertical cup sheen OVER everything
          const glassVeil = ctx.createLinearGradient(size * 0.31, 0, size * 0.69, 0);
          glassVeil.addColorStop(0, 'rgba(255, 248, 236, 0.3)');
          glassVeil.addColorStop(0.15, 'rgba(255, 252, 245, 0.16)');
          glassVeil.addColorStop(0.5, 'rgba(246, 222, 192, 0.06)');
          glassVeil.addColorStop(0.86, 'rgba(255, 244, 228, 0.12)');
          glassVeil.addColorStop(1, 'rgba(190, 148, 108, 0.22)');
          ctx.fillStyle = glassVeil;
          ctx.fillRect(size * 0.3, size * 0.48, size * 0.42, size * 0.44);

          ctx.restore();

          rafId = requestAnimationFrame(tick);
        };

        const startLoop = () => {
          if (!rafId && state.currentView === 'home') {
            resizeCanvas();
            if (pearls.length === 0) initPearls();
            rafId = requestAnimationFrame(tick);
          }
        };

        resizeCanvas();
        initPearls();
        window.addEventListener('resize', resizeCanvas);

        bobaEngine = {
          shakeInteriorPearls,
          startLoop,
          setTilt: (val) => { tiltAccelX = val; }
        };
        startLoop();
      }

      el.heroBobaStage.addEventListener('mousemove', (e) => {
        const rect = el.heroBobaStage.getBoundingClientRect();
        const relX = (e.clientX - rect.left) / rect.width - 0.5;
        bobaEngine?.setTilt(relX * 0.35);
      });

      el.heroBobaStage.addEventListener('mouseleave', () => {
        bobaEngine?.setTilt(0);
      });

      const triggerCupShake = (isAuto = false) => {
        el.bobaCupInteractive.classList.remove('is-shaking');
        void el.bobaCupInteractive.offsetWidth;
        el.bobaCupInteractive.classList.add('is-shaking');
        bobaEngine?.shakeInteriorPearls();
        if (el.bobaShakeHint && !isAuto) {
          el.bobaShakeHint.textContent = 'Đang lắc trân châu trong ly... 🧋';
        }
        clearTimeout(shakeResetTimer);
        shakeResetTimer = setTimeout(() => {
          el.bobaCupInteractive.classList.remove('is-shaking');
          if (el.bobaShakeHint) {
            el.bobaShakeHint.textContent = 'Bấm vào ly để lắc trân châu';
          }
        }, 950);
      };

      // Automatically shake the cup & tumble boba inside every 5 seconds
      setInterval(() => {
        if (state.currentView === 'home' && !document.hidden) {
          triggerCupShake(true);
        }
      }, 5000);

      document.querySelectorAll('[data-nav-view="home"]').forEach((btn) => {
        btn.addEventListener('click', () => setTimeout(() => bobaEngine?.startLoop(), 60));
      });
      el.brandLogo.addEventListener('click', () => setTimeout(() => bobaEngine?.startLoop(), 60));

      el.bobaCupInteractive.addEventListener('click', () => triggerCupShake(false));
      el.bobaCupInteractive.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          triggerCupShake(false);
        }
      });
    }

    el.homeFeaturedGrid.addEventListener('click', (e) => {
      const orderBtn = e.target.closest('[data-order-drink]');
      if (orderBtn) {
        openOrderModal(orderBtn.dataset.orderDrink);
      }
    });

    el.homeCategoryGrid.addEventListener('click', (e) => {
      const catCard = e.target.closest('[data-home-cat]');
      if (catCard) {
        switchView('menu', { categoryId: catCard.dataset.homeCat });
      }
    });

    window.addEventListener('hashchange', () => {
      const view = window.location.hash === '#thuc-don' ? 'menu' : 'home';
      switchView(view, { updateHash: false });
    });

    // Mobile Sidebar
    el.openSidebarBtn.addEventListener('click', openMobileSidebar);
    el.closeSidebarBtn.addEventListener('click', closeMobileSidebar);
    el.sidebarBackdrop.addEventListener('click', closeMobileSidebar);

    // Search & Sort
    el.searchInput.addEventListener('input', () => {
      state.searchQuery = el.searchInput.value;
      el.clearSearchBtn.classList.toggle('hidden', !state.searchQuery);
      renderDrinks();
    });

    el.clearSearchBtn.addEventListener('click', () => {
      state.searchQuery = '';
      el.searchInput.value = '';
      el.clearSearchBtn.classList.add('hidden');
      renderDrinks();
      el.searchInput.focus();
    });

    el.sortSelect.addEventListener('change', () => {
      state.sortBy = el.sortSelect.value;
      renderDrinks();
    });

    // Quick Price Mode Trigger
    el.headerQuickPriceBtn.addEventListener('click', () => {
      setQuickPriceMode(!state.quickPriceMode);
    });

    // Promo Carousel Controls
    el.promoPrevBtn.addEventListener('click', () => stepPromoSlide(-1));
    el.promoNextBtn.addEventListener('click', () => stepPromoSlide(1));

    el.promoTrack.addEventListener('transitionend', (e) => {
      if (e.target === el.promoTrack && e.propertyName === 'transform') {
        finalizePromoEdgeSnap();
      }
    });

    el.promoDots.addEventListener('click', (e) => {
      const dot = e.target.closest('[data-promo-dot]');
      if (!dot) return;
      goToPromoSlide(Number(dot.dataset.promoDot));
    });

    el.promoTrack.addEventListener('click', (e) => {
      const orderBtn = e.target.closest('[data-promo-order]');
      if (orderBtn) {
        openOrderModal(orderBtn.dataset.promoOrder);
      }
    });

    // Touch swipe for Promo Carousel
    let touchStartX = 0;
    el.promoCarousel.addEventListener('touchstart', (e) => {
      touchStartX = e.changedTouches[0].clientX;
    }, { passive: true });

    el.promoCarousel.addEventListener('touchend', (e) => {
      const dx = e.changedTouches[0].clientX - touchStartX;
      if (Math.abs(dx) > 45) {
        stepPromoSlide(dx < 0 ? 1 : -1);
      }
    }, { passive: true });

    el.exitQuickPriceBtn.addEventListener('click', () => {
      setQuickPriceMode(false);
    });

    el.bulkPriceBar.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-bulk-delta]');
      if (!btn) return;
      applyBulkPriceDelta(Number(btn.dataset.bulkDelta));
    });

    // Drink Grid Delegated Interactions
    el.drinkGrid.addEventListener('click', (e) => {
      const startEditEl = e.target.closest('[data-start-price-edit]');
      if (startEditEl) {
        startInlinePriceEdit(startEditEl.dataset.startPriceEdit);
        return;
      }

      const stepBtn = e.target.closest('[data-step-price]');
      if (stepBtn) {
        const drinkId = stepBtn.dataset.drinkId;
        const delta = Number(stepBtn.dataset.stepPrice);
        const input = document.getElementById(`inlinePriceInput-${drinkId}`);
        if (input) {
          const current = Number(input.value) || 0;
          input.value = Math.max(1000, current + delta);
          input.focus();
        }
        return;
      }

      const savePriceBtn = e.target.closest('[data-save-price]');
      if (savePriceBtn) {
        saveInlinePrice(savePriceBtn.dataset.savePrice);
        return;
      }

      const cancelPriceBtn = e.target.closest('[data-cancel-price]');
      if (cancelPriceBtn) {
        cancelInlinePriceEdit();
        return;
      }

      const editDrinkBtn = e.target.closest('[data-edit-drink]');
      if (editDrinkBtn) {
        openDrinkModal(editDrinkBtn.dataset.editDrink);
        return;
      }

      const deleteDrinkBtn = e.target.closest('[data-delete-drink]');
      if (deleteDrinkBtn) {
        deleteDrink(deleteDrinkBtn.dataset.deleteDrink);
        return;
      }

      const orderBtn = e.target.closest('[data-order-drink]');
      if (orderBtn) {
        openOrderModal(orderBtn.dataset.orderDrink);
      }
    });

    // Keyboard shortcuts in inline price input (Enter to save, Esc to cancel)
    el.drinkGrid.addEventListener('keydown', (e) => {
      if (!e.target.classList.contains('inline-price-input')) return;
      const drinkId = e.target.id.replace('inlinePriceInput-', '');
      if (e.key === 'Enter') {
        e.preventDefault();
        saveInlinePrice(drinkId);
      } else if (e.key === 'Escape') {
        e.preventDefault();
        cancelInlinePriceEdit();
      }
    });

    // Add Drink Triggers
    [el.headerAddDrinkBtn, el.sidebarAddDrinkBtn, el.emptyAddBtn].forEach((btn) => {
      btn.addEventListener('click', () => {
        closeMobileSidebar();
        openDrinkModal(null);
      });
    });

    // Empty state reset filter
    el.emptyClearBtn.addEventListener('click', () => {
      state.activeCategoryId = 'all';
      state.searchQuery = '';
      el.searchInput.value = '';
      el.clearSearchBtn.classList.add('hidden');
      renderSidebarCategories();
      renderDrinks();
    });

    // Drink Form Events
    el.drinkForm.addEventListener('submit', handleDrinkFormSubmit);
    el.drinkPriceInput.addEventListener('input', () => {
      if (el.drinkDiscountToggle.checked && Number(el.drinkDiscountPercentInput.value) > 0) {
        syncDiscountFromPercent(el.drinkDiscountPercentInput.value);
      } else {
        updateDiscountUI();
      }
    });

    el.drinkDiscountToggle.addEventListener('change', () => {
      if (el.drinkDiscountToggle.checked) {
        const base = Math.round(Number(el.drinkPriceInput.value) || 0);
        const currentSale = Math.round(Number(el.drinkSalePriceInput.value) || 0);
        if (base >= 2000 && (!currentSale || currentSale >= base)) {
          syncDiscountFromPercent(10);
          return;
        }
      }
      updateDiscountUI();
    });

    el.drinkSalePriceInput.addEventListener('input', syncDiscountFromSalePrice);
    el.drinkDiscountPercentInput.addEventListener('input', () => {
      syncDiscountFromPercent(el.drinkDiscountPercentInput.value);
    });

    document.querySelectorAll('[data-preset-discount]').forEach((chip) => {
      chip.addEventListener('click', () => {
        el.drinkDiscountToggle.checked = true;
        syncDiscountFromPercent(chip.dataset.presetDiscount);
      });
    });

    document.querySelectorAll('[data-preset-price]').forEach((chip) => {
      chip.addEventListener('click', () => {
        el.drinkPriceInput.value = chip.dataset.presetPrice;
        if (el.drinkDiscountToggle.checked && Number(el.drinkDiscountPercentInput.value) > 0) {
          syncDiscountFromPercent(el.drinkDiscountPercentInput.value);
        } else {
          updateDiscountUI();
        }
      });
    });

    document.querySelectorAll('.media-tab').forEach((tab) => {
      tab.addEventListener('click', () => setMediaTab(tab.dataset.mediaTab));
    });

    el.presetGallery.addEventListener('click', (e) => {
      const thumb = e.target.closest('[data-preset-src]');
      if (!thumb) return;
      state.selectedFormImage = thumb.dataset.presetSrc;
      renderPresetGallery();
      updateFormPreview();
    });

    el.drinkImageFileInput.addEventListener('change', async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const dataUrl = await compressImageFile(file);
        state.selectedFormImage = dataUrl;
        updateFormPreview();
        showToast('Đã tải ảnh nước uống lên thành công');
      } catch {
        showToast('Không thể đọc tệp ảnh này.', 'accent');
      }
    });

    el.drinkImageUrlInput.addEventListener('input', () => {
      const url = el.drinkImageUrlInput.value.trim();
      if (url) {
        state.selectedFormImage = url;
        updateFormPreview();
      }
    });

    el.deleteDrinkModalBtn.addEventListener('click', () => {
      const id = el.drinkIdInput.value;
      if (id) deleteDrink(id);
    });

    // Add Category Modal
    el.openAddCategoryBtn.addEventListener('click', openCategoryModal);
    el.categoryForm.addEventListener('submit', handleCategoryFormSubmit);
    el.categoryIconPicker.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cat-icon]');
      if (!btn) return;
      state.selectedCategoryIcon = btn.dataset.catIcon;
      el.categoryIconPicker.querySelectorAll('.icon-choice').forEach((item) => {
        item.classList.toggle('selected', item === btn);
      });
    });

    // Order Modal Interactions
    el.sizeOptions.addEventListener('change', () => {
      el.sizeOptions.querySelectorAll('.option-pill').forEach((pill) => {
        pill.classList.toggle('active', pill.querySelector('input').checked);
      });
      updateOrderTotalUI();
    });

    el.sugarOptions.addEventListener('click', (e) => {
      const chip = e.target.closest('.choice-chip');
      if (!chip) return;
      state.orderSugar = chip.dataset.value;
      el.sugarOptions.querySelectorAll('.choice-chip').forEach((c) => c.classList.toggle('active', c === chip));
    });

    el.iceOptions.addEventListener('click', (e) => {
      const chip = e.target.closest('.choice-chip');
      if (!chip) return;
      state.orderIce = chip.dataset.value;
      el.iceOptions.querySelectorAll('.choice-chip').forEach((c) => c.classList.toggle('active', c === chip));
    });

    el.toppingOptions.addEventListener('change', updateOrderTotalUI);

    el.orderQtyMinus.addEventListener('click', () => {
      state.orderQty = Math.max(1, state.orderQty - 1);
      updateOrderTotalUI();
    });

    el.orderQtyPlus.addEventListener('click', () => {
      state.orderQty = Math.min(20, state.orderQty + 1);
      updateOrderTotalUI();
    });

    el.confirmAddToCartBtn.addEventListener('click', confirmAddToCart);

    // Cart Drawer
    el.openCartBtn.addEventListener('click', openCartDrawer);
    el.closeCartBtn.addEventListener('click', closeCartDrawer);
    el.cartBackdrop.addEventListener('click', closeCartDrawer);

    el.cartItemsContainer.addEventListener('click', (e) => {
      const removeBtn = e.target.closest('[data-cart-remove]');
      if (removeBtn) {
        const idx = Number(removeBtn.dataset.cartRemove);
        state.cart.splice(idx, 1);
        saveState();
        renderCart();
        return;
      }

      const qtyBtn = e.target.closest('[data-cart-qty]');
      if (qtyBtn) {
        const idx = Number(qtyBtn.dataset.cartQty);
        const delta = Number(qtyBtn.dataset.delta);
        const item = state.cart[idx];
        if (!item) return;
        item.qty += delta;
        if (item.qty <= 0) {
          state.cart.splice(idx, 1);
        }
        saveState();
        renderCart();
      }
    });

    el.checkoutBtn.addEventListener('click', () => {
      if (state.cart.length === 0) return;
      const total = state.cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
      const count = state.cart.reduce((sum, item) => sum + item.qty, 0);
      const itemsSummary = state.cart.map((item) => `${item.qty}x ${item.name} (${item.size})`).join(', ');
      if (state.currentUser) {
        recordUserOrder({ count, total, itemsSummary });
      }
      state.cart = [];
      saveState();
      renderCart();
      closeCartDrawer();
      const customerNote = state.currentUser ? ` cho ${state.currentUser.name}` : '';
      showToast(`Đặt hàng thành công ${count} ly (${formatVND(total)})${customerNote}! Quán đang chuẩn bị nước cho bạn.`);
    });

    // Auth & Account Events
    el.openLoginBtn.addEventListener('click', () => openAuthModal('login'));
    el.openRegisterBtn.addEventListener('click', () => openAuthModal('register'));

    document.querySelectorAll('[data-auth-tab]').forEach((tab) => {
      tab.addEventListener('click', () => setAuthTab(tab.dataset.authTab));
    });

    document.querySelectorAll('[data-auth-switch]').forEach((btn) => {
      btn.addEventListener('click', () => setAuthTab(btn.dataset.authSwitch));
    });

    document.querySelectorAll('[data-toggle-password]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const input = document.getElementById(btn.dataset.togglePassword);
        if (!input) return;
        const showing = input.type === 'text';
        input.type = showing ? 'password' : 'text';
        btn.textContent = showing ? 'Hiện' : 'Ẩn';
      });
    });

    el.loginForm.addEventListener('submit', handleLoginSubmit);
    el.registerForm.addEventListener('submit', handleRegisterSubmit);

    el.userMenuBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const willOpen = el.userDropdown.classList.contains('hidden');
      toggleUserDropdown(willOpen);
    });

    el.openAccountModalBtn.addEventListener('click', () => {
      toggleUserDropdown(false);
      renderAccountModal();
      openModal('accountModal');
    });

    el.logoutBtn.addEventListener('click', handleLogout);
    el.accountLogoutBtn.addEventListener('click', handleLogout);

    document.addEventListener('click', (e) => {
      if (!el.headerAuthUser.contains(e.target)) {
        toggleUserDropdown(false);
      }
    });

    // Close modals via close buttons or clicking backdrop
    document.querySelectorAll('[data-close-modal]').forEach((btn) => {
      btn.addEventListener('click', () => closeModal(btn.dataset.closeModal));
    });

    document.querySelectorAll('.modal-overlay').forEach((overlay) => {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeModal(overlay.id);
      });
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        ['drinkModal', 'categoryModal', 'orderModal', 'authModal', 'accountModal'].forEach(closeModal);
        toggleUserDropdown(false);
        closeCartDrawer();
        closeMobileSidebar();
      }
    });
  }

  // ============================================================
  // AUTHENTICATION (LOCAL STORAGE)
  // ============================================================

  function normalizeIdentifier(raw) {
    const trimmed = String(raw || '').trim();
    if (trimmed.includes('@')) {
      return trimmed.toLowerCase();
    }
    return trimmed.replace(/[\s.-]+/g, '');
  }

  function isValidIdentifier(normalized) {
    const emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    const phoneRe = /^\+?\d{9,12}$/;
    return emailRe.test(normalized) || phoneRe.test(normalized);
  }

  async function hashPassword(password) {
    const text = `haphuongtea::${password}`;
    if (window.crypto && window.crypto.subtle) {
      const data = new TextEncoder().encode(text);
      const digest = await window.crypto.subtle.digest('SHA-256', data);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, '0'))
        .join('');
    }
    let hash = 2166136261;
    for (let i = 0; i < text.length; i += 1) {
      hash ^= text.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return `fnv_${(hash >>> 0).toString(16)}`;
  }

  function loadAuthUsers() {
    try {
      const raw = localStorage.getItem(AUTH_USERS_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }

  function saveAuthUsers(users) {
    try {
      localStorage.setItem(AUTH_USERS_KEY, JSON.stringify(users));
    } catch (err) {
      console.warn('Không thể lưu danh sách tài khoản:', err);
    }
  }

  function saveAuthSession(userId, remember) {
    try {
      if (remember) {
        localStorage.setItem(AUTH_SESSION_KEY, userId);
        sessionStorage.removeItem(AUTH_SESSION_KEY);
      } else {
        sessionStorage.setItem(AUTH_SESSION_KEY, userId);
        localStorage.removeItem(AUTH_SESSION_KEY);
      }
    } catch (err) {
      console.warn('Không thể lưu phiên đăng nhập:', err);
    }
  }

  function clearAuthSession() {
    try {
      localStorage.removeItem(AUTH_SESSION_KEY);
      sessionStorage.removeItem(AUTH_SESSION_KEY);
    } catch {
      // ignore
    }
  }

  function loadAuthSession() {
    try {
      const userId = localStorage.getItem(AUTH_SESSION_KEY) || sessionStorage.getItem(AUTH_SESSION_KEY);
      if (!userId) {
        state.currentUser = null;
        return;
      }
      const users = loadAuthUsers();
      state.currentUser = users.find((u) => u.id === userId) || null;
      if (!state.currentUser) clearAuthSession();
    } catch {
      state.currentUser = null;
    }
  }

  function getUserInitial(name) {
    const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'U';
    return parts[parts.length - 1].charAt(0).toUpperCase();
  }

  function formatDateVi(isoString) {
    try {
      return new Date(isoString).toLocaleString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return '';
    }
  }

  function toggleUserDropdown(open) {
    el.userDropdown.classList.toggle('hidden', !open);
    el.userMenuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }

  function renderAuthHeader() {
    const user = state.currentUser;
    if (!user) {
      el.headerAuthGuest.classList.remove('hidden');
      el.headerAuthUser.classList.add('hidden');
      toggleUserDropdown(false);
      return;
    }

    el.headerAuthGuest.classList.add('hidden');
    el.headerAuthUser.classList.remove('hidden');
    el.userAvatarInitial.textContent = getUserInitial(user.name);
    el.userHeaderName.textContent = user.name;
    el.userDropdownName.textContent = user.name;
    el.userDropdownContact.textContent = user.contactDisplay || user.identifier;
  }

  function renderAccountModal() {
    const user = state.currentUser;
    if (!user) return;
    el.accountAvatar.textContent = getUserInitial(user.name);
    el.accountName.textContent = user.name;
    el.accountContact.textContent = user.contactDisplay || user.identifier;
    el.accountJoined.textContent = user.createdAt ? `Tham gia: ${formatDateVi(user.createdAt)}` : 'Thành viên Hà Phương Tea';

    const orders = Array.isArray(user.orders) ? user.orders : [];
    el.accountOrderCount.textContent = `${orders.length} đơn`;

    if (orders.length === 0) {
      el.accountOrdersList.innerHTML = `<div class="account-orders-empty">Bạn chưa có đơn hàng nào. Hãy chọn món nước yêu thích ngay nhé!</div>`;
      return;
    }

    el.accountOrdersList.innerHTML = orders
      .map(
        (order) => `
          <div class="account-order-item">
            <div class="account-order-top">
              <strong>Đơn #${escapeHtml(order.id)} • ${order.count} ly</strong>
              <span class="account-order-price">${formatVND(order.total)}</span>
            </div>
            <div class="account-order-meta">${escapeHtml(order.itemsSummary)}</div>
            <div class="account-order-meta">${escapeHtml(formatDateVi(order.createdAt))}</div>
          </div>
        `
      )
      .join('');
  }

  function recordUserOrder({ count, total, itemsSummary }) {
    if (!state.currentUser) return;
    const users = loadAuthUsers();
    const idx = users.findIndex((u) => u.id === state.currentUser.id);
    if (idx === -1) return;
    const order = {
      id: String(Date.now()).slice(-6),
      count,
      total,
      itemsSummary,
      createdAt: new Date().toISOString()
    };
    const nextOrders = [order, ...(Array.isArray(users[idx].orders) ? users[idx].orders : [])].slice(0, 20);
    users[idx] = { ...users[idx], orders: nextOrders };
    saveAuthUsers(users);
    state.currentUser = users[idx];
  }

  function showAuthError(message) {
    if (!message) {
      el.authFormError.textContent = '';
      el.authFormError.classList.add('hidden');
      return;
    }
    el.authFormError.textContent = message;
    el.authFormError.classList.remove('hidden');
  }

  function setAuthTab(mode) {
    const isRegister = mode === 'register';
    state.authMode = isRegister ? 'register' : 'login';
    showAuthError('');

    el.authModalTitle.textContent = isRegister ? 'Đăng ký tài khoản' : 'Đăng nhập';
    el.authModalSubtitle.textContent = isRegister
      ? 'Tạo tài khoản miễn phí để đặt nước nhanh hơn'
      : 'Đăng nhập để xem thông tin và đơn hàng của bạn';

    el.loginForm.classList.toggle('hidden', isRegister);
    el.registerForm.classList.toggle('hidden', !isRegister);

    document.querySelectorAll('[data-auth-tab]').forEach((tab) => {
      const active = tab.dataset.authTab === state.authMode;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    setTimeout(() => {
      (isRegister ? el.registerName : el.loginIdentifier).focus();
    }, 30);
  }

  function openAuthModal(mode = 'login') {
    el.loginForm.reset();
    el.registerForm.reset();
    el.loginRemember.checked = true;
    document.querySelectorAll('[data-toggle-password]').forEach((btn) => {
      const input = document.getElementById(btn.dataset.togglePassword);
      if (input) input.type = 'password';
      btn.textContent = 'Hiện';
    });
    setAuthTab(mode);
    openModal('authModal');
  }

  async function handleLoginSubmit(e) {
    e.preventDefault();
    showAuthError('');

    const rawIdentifier = el.loginIdentifier.value.trim();
    const identifier = normalizeIdentifier(rawIdentifier);
    const password = el.loginPassword.value;

    if (!identifier) {
      showAuthError('Vui lòng nhập email hoặc số điện thoại.');
      el.loginIdentifier.focus();
      return;
    }
    if (!password) {
      showAuthError('Vui lòng nhập mật khẩu.');
      el.loginPassword.focus();
      return;
    }

    const users = loadAuthUsers();
    const user = users.find((u) => u.identifier === identifier);
    if (!user) {
      showAuthError('Tài khoản chưa tồn tại. Bạn có thể chuyển sang tab Đăng ký để tạo mới.');
      return;
    }

    const hashed = await hashPassword(password);
    if (user.passwordHash !== hashed) {
      showAuthError('Mật khẩu chưa chính xác. Vui lòng thử lại.');
      el.loginPassword.focus();
      return;
    }

    state.currentUser = user;
    saveAuthSession(user.id, el.loginRemember.checked);
    renderAuthHeader();
    closeModal('authModal');
    showToast(`Chào mừng ${user.name} quay trở lại!`);
  }

  async function handleRegisterSubmit(e) {
    e.preventDefault();
    showAuthError('');

    const name = el.registerName.value.trim();
    const rawIdentifier = el.registerIdentifier.value.trim();
    const identifier = normalizeIdentifier(rawIdentifier);
    const password = el.registerPassword.value;
    const confirmPassword = el.registerConfirmPassword.value;

    if (name.length < 2) {
      showAuthError('Vui lòng nhập họ và tên (tối thiểu 2 ký tự).');
      el.registerName.focus();
      return;
    }
    if (!isValidIdentifier(identifier)) {
      showAuthError('Vui lòng nhập email hợp lệ hoặc số điện thoại (9–12 chữ số).');
      el.registerIdentifier.focus();
      return;
    }
    if (password.length < 6) {
      showAuthError('Mật khẩu cần tối thiểu 6 ký tự.');
      el.registerPassword.focus();
      return;
    }
    if (password !== confirmPassword) {
      showAuthError('Mật khẩu nhập lại chưa khớp.');
      el.registerConfirmPassword.focus();
      return;
    }

    const users = loadAuthUsers();
    if (users.some((u) => u.identifier === identifier)) {
      showAuthError('Email hoặc số điện thoại này đã được đăng ký. Hãy chuyển sang Đăng nhập.');
      return;
    }

    const passwordHash = await hashPassword(password);
    const newUser = {
      id: 'user-' + Date.now(),
      name,
      identifier,
      contactDisplay: rawIdentifier,
      passwordHash,
      createdAt: new Date().toISOString(),
      orders: []
    };

    users.push(newUser);
    saveAuthUsers(users);
    state.currentUser = newUser;
    saveAuthSession(newUser.id, true);
    renderAuthHeader();
    closeModal('authModal');
    showToast(`Đăng ký thành công! Xin chào ${newUser.name}.`);
  }

  function handleLogout() {
    const name = state.currentUser ? state.currentUser.name : '';
    state.currentUser = null;
    clearAuthSession();
    toggleUserDropdown(false);
    closeModal('accountModal');
    renderAuthHeader();
    showToast(name ? `Đã đăng xuất khỏi tài khoản ${name}.` : 'Đã đăng xuất.');
  }

  // Init
  loadState();
  loadAuthSession();
  bindEvents();
  const initialView = window.location.hash === '#thuc-don' ? 'menu' : 'home';
  renderAll();
  renderAuthHeader();
  switchView(initialView, { updateHash: false });
})();
