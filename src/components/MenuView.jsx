/**
 * TRANG THỰC ĐƠN THỨC UỐNG (MENUVIEW.JSX)
 * - Cột bên trái (Sidebar): lọc theo Loại thức uống (Trà sữa, Trà trái cây, Matcha...) + nút Thêm loại/Thêm món (chỉ Admin)
 * - Thanh công cụ trên cùng: ô tìm kiếm món, sắp xếp theo giá/tên, nút Sửa giá nhanh & Thêm món (chỉ Admin)
 * - Banner trượt món nổi bật (<PromoCarousel />) + Thanh tăng/giảm giá hàng loạt (chỉ Admin)
 * - Lưới thẻ món nước cho phép khách bấm "Chọn món" hoặc Admin sửa giá trực tiếp / sửa / xóa món
 */
import React, { useState } from 'react';
import PromoCarousel from './PromoCarousel.jsx';
import { formatVND, getBadgeClass } from '../data/defaults.js';
import { useLanguage } from '../i18n/translations.js';

export default function MenuView({
  isActive,
  isAdmin,
  categories,
  drinks,
  activeCategoryId,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  sortBy,
  onSortChange,
  quickPriceMode,
  onToggleQuickPrice,
  flashedDrinkId,
  mobileSidebarOpen,
  onOpenMobileSidebar,
  onCloseMobileSidebar,
  onOpenAddCategory,
  onOpenAddDrink,
  onOpenEditDrink,
  onDeleteDrink,
  onSaveInlinePrice,
  onBulkPriceDelta,
  onOrderDrink
}) {
  const { lang, t, localizeCategory, localizeDrink } = useLanguage();
  const [editingPriceDrinkId, setEditingPriceDrinkId] = useState(null);
  const [inlinePriceValue, setInlinePriceValue] = useState('');

  // Lọc danh sách món theo loại nước, từ khóa tìm kiếm (hỗ trợ cả Tiếng Việt & Tiếng Anh) và sắp xếp
  const filteredDrinks = drinks
    .filter((rawDrink) => {
      if (activeCategoryId !== 'all' && rawDrink.categoryId !== activeCategoryId) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const locDrink = localizeDrink(rawDrink);
        const cat = categories.find((c) => c.id === rawDrink.categoryId);
        const locCat = cat ? localizeCategory(cat) : null;
        const hay = `${rawDrink.name} ${locDrink.name} ${rawDrink.desc || ''} ${locDrink.desc || ''} ${cat?.name || ''} ${locCat?.name || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'name-asc') {
        return localizeDrink(a).name.localeCompare(localizeDrink(b).name, lang);
      }
      return 0;
    });

  const rawActiveCategory = categories.find((c) => c.id === activeCategoryId);
  const activeCategory = rawActiveCategory ? localizeCategory(rawActiveCategory) : null;

  // Bật ô nhập sửa giá trực tiếp ngay trên thẻ món (chỉ Admin)
  const startInlineEdit = (drink) => {
    setEditingPriceDrinkId(drink.id);
    setInlinePriceValue(String(drink.price));
  };

  // Lưu giá mới vừa sửa trực tiếp lên Supabase
  const commitInlinePrice = async (drinkId) => {
    const ok = await onSaveInlinePrice(drinkId, Number(inlinePriceValue));
    if (ok) setEditingPriceDrinkId(null);
  };

  // Tăng/giảm nhanh 1.000₫ khi bấm dấu + / - trong ô sửa giá
  const stepInlinePrice = (delta) => {
    const next = Math.max(1000, (Number(inlinePriceValue) || 0) + delta);
    setInlinePriceValue(String(next));
  };

  return (
    <div id="menuView" className="menu-view">
      <div className="app-shell">
        {/* 1. CỘT DANH MỤC BÊN TRÁI (SIDEBAR) */}
        <aside
          id="sidebar"
          className={`sidebar ${mobileSidebarOpen ? 'open' : ''}`}
          aria-label={t('sidebarLabel')}
        >
          <div className="sidebar-top mobile-only">
            <span className="sidebar-mobile-title">{t('sidebarLabel')}</span>
            <button
              id="closeSidebarBtn"
              className="icon-btn"
              aria-label="Close"
              onClick={onCloseMobileSidebar}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="sidebar-section">
            <div className="sidebar-section-header">
              <span className="sidebar-label">{t('sidebarLabel')}</span>
              {isAdmin && (
                <button
                  id="openAddCategoryBtn"
                  className="mini-add-btn"
                  onClick={onOpenAddCategory}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                  <span>{t('addCategoryBtn')}</span>
                </button>
              )}
            </div>

            <nav id="categoryList" className="category-list">
              <button
                type="button"
                className={`category-item ${activeCategoryId === 'all' ? 'active' : ''}`}
                onClick={() => {
                  onSelectCategory('all');
                  setEditingPriceDrinkId(null);
                  onCloseMobileSidebar();
                }}
              >
                <span className="category-item-left">
                  <span className="category-icon" aria-hidden="true">
                    🍹
                  </span>
                  <span className="category-name">{t('allDrinks')}</span>
                </span>
                <span className="category-count">{drinks.length}</span>
              </button>

              {categories.map((rawCat) => {
                const cat = localizeCategory(rawCat);
                const count = drinks.filter((d) => d.categoryId === cat.id).length;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    className={`category-item ${activeCategoryId === cat.id ? 'active' : ''}`}
                    onClick={() => {
                      onSelectCategory(cat.id);
                      setEditingPriceDrinkId(null);
                      onCloseMobileSidebar();
                    }}
                  >
                    <span className="category-item-left">
                      <span className="category-icon" aria-hidden="true">
                        {cat.icon || '🧋'}
                      </span>
                      <span className="category-name">{cat.name}</span>
                    </span>
                    <span className="category-count">{count}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {isAdmin && (
            <>
              <div className="sidebar-divider" />
              <div className="sidebar-footer">
                <button
                  id="sidebarAddDrinkBtn"
                  className="btn btn-primary btn-block"
                  onClick={onOpenAddDrink}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                  <span>{t('addDrinkBtn')}</span>
                </button>
              </div>
            </>
          )}
        </aside>

        {/* 2. KHU VỰC NỘI DUNG CHÍNH BÊN PHẢI (TÌM KIẾM, BANNER, LƯỚI MÓN NƯỚC) */}
        <div className="main-wrapper">
          {/* Thanh tìm kiếm, sắp xếp và các nút quản trị (chỉ hiện với Admin) */}
          <header className="topbar">
            <div className="topbar-left">
              <button
                id="openSidebarBtn"
                className="icon-btn mobile-only"
                aria-label={t('sidebarLabel')}
                onClick={onOpenMobileSidebar}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="M3 6h18M3 12h18M3 18h18" />
                </svg>
              </button>
              <div className="search-box">
                <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-3.5-3.5" />
                </svg>
                <input
                  type="text"
                  id="searchInput"
                  placeholder={t('searchMenuPlaceholder')}
                  autoComplete="off"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                />
                {searchQuery && (
                  <button
                    id="clearSearchBtn"
                    className="clear-search"
                    aria-label="Clear"
                    onClick={() => onSearchChange('')}
                  >
                    &times;
                  </button>
                )}
              </div>
            </div>

            <div className="topbar-actions">
              <div className="sort-control">
                <select
                  id="sortSelect"
                  className="select-pill"
                  value={sortBy}
                  onChange={(e) => onSortChange(e.target.value)}
                >
                  <option value="default">{t('sortDefault')}</option>
                  <option value="price-asc">{t('sortPriceAsc')}</option>
                  <option value="price-desc">{t('sortPriceDesc')}</option>
                  <option value="name-asc">{t('sortNameAsc')}</option>
                </select>
              </div>

              {isAdmin && (
                <>
                  <button
                    id="headerQuickPriceBtn"
                    className={`btn btn-outline ${quickPriceMode ? 'active' : ''}`}
                    onClick={() => {
                      setEditingPriceDrinkId(null);
                      onToggleQuickPrice(!quickPriceMode);
                    }}
                  >
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 20h9" />
                      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                    </svg>
                    <span className="hide-sm">{t('editPriceBtn')}</span>
                  </button>

                  <button id="headerAddDrinkBtn" className="btn btn-primary" onClick={onOpenAddDrink}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                    <span className="hide-xs">{t('addDrinkBtn')}</span>
                  </button>
                </>
              )}
            </div>
          </header>

          <main className="content">
            {/* Banner trượt quảng cáo các món nổi bật */}
            <PromoCarousel
              isActive={isActive}
              drinks={drinks}
              categories={categories}
              onOrderDrink={onOrderDrink}
            />

            {/* Thanh điều chỉnh giá hàng loạt (-5k, -2k, +2k, +5k) khi Admin bật chế độ Sửa giá nhanh */}
            {isAdmin && quickPriceMode && (
              <section id="bulkPriceBar" className="bulk-price-bar">
                <div className="bulk-info">
                  <span className="bulk-badge">{t('bulkBadge')}</span>
                  <span className="bulk-hint">{t('bulkHint')}</span>
                </div>
                <div className="bulk-actions">
                  {[-5000, -2000, 2000, 5000].map((delta) => (
                    <button
                      key={delta}
                      type="button"
                      className="btn-chip"
                      onClick={() => onBulkPriceDelta(delta, filteredDrinks)}
                    >
                      {delta > 0 ? `+${formatVND(delta)}` : `-${formatVND(Math.abs(delta))}`}
                    </button>
                  ))}
                  <button
                    type="button"
                    id="exitQuickPriceBtn"
                    className="btn btn-sm btn-dark"
                    onClick={() => {
                      setEditingPriceDrinkId(null);
                      onToggleQuickPrice(false);
                    }}
                  >
                    {t('doneBtn')}
                  </button>
                </div>
              </section>
            )}

            {/* Tiêu đề danh mục đang xem & tổng số món tìm thấy */}
            <section className="catalog-header">
              <div>
                <h2 id="activeCategoryTitle" className="catalog-title">
                  {activeCategoryId === 'all'
                    ? t('allDrinks')
                    : activeCategory
                      ? `${activeCategory.icon || ''} ${activeCategory.name}`
                      : t('navMenu')}
                </h2>
                <p id="activeCategorySubtitle" className="catalog-subtitle">
                  {activeCategoryId === 'all'
                    ? searchQuery
                      ? `${t('searchResultPrefix')} "${searchQuery}"`
                      : t('allDrinksSubtitle')
                    : activeCategory?.desc || t('categoryDefaultDesc')}
                </p>
              </div>
              <div className="catalog-meta">
                <span id="resultCountPill" className="count-pill">
                  {filteredDrinks.length} {t('itemsCountUnit')}
                </span>
              </div>
            </section>

            {/* Lưới hiển thị các thẻ món nước (hoặc thông báo trống nếu không tìm thấy món phù hợp) */}
            {filteredDrinks.length === 0 ? (
              <div id="emptyState" className="empty-state">
                <div className="empty-icon" aria-hidden="true">
                  <svg viewBox="0 0 64 64" fill="none">
                    <circle cx="32" cy="32" r="28" fill="#FDF1EA" />
                    <path d="M22 24h20l-2 20a3 3 0 0 1-3 2.7H27a3 3 0 0 1-3-2.7L22 24z" stroke="#C46334" strokeWidth="2.5" strokeLinejoin="round" />
                    <path d="M19 24h26M32 24l3.5-8" stroke="#C46334" strokeWidth="2.5" strokeLinecap="round" />
                  </svg>
                </div>
                <h3>{t('emptyMenuTitle')}</h3>
                <p>{t('emptyMenuSub')}</p>
                <div className="empty-actions">
                  <button
                    id="emptyClearBtn"
                    className="btn btn-outline"
                    onClick={() => {
                      onSearchChange('');
                      onSelectCategory('all');
                    }}
                  >
                    {t('viewAllDrinksBtn')}
                  </button>
                  {isAdmin && (
                    <button id="emptyAddBtn" className="btn btn-primary" onClick={onOpenAddDrink}>
                      + {t('addDrinkBtn')}
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <section id="drinkGrid" className="drink-grid" aria-live="polite">
                {filteredDrinks.map((rawDrink) => {
                  const drink = localizeDrink(rawDrink);
                  const rawCat = categories.find((c) => c.id === drink.categoryId);
                  const catName = rawCat
                    ? localizeCategory(rawCat).name
                    : lang === 'en'
                      ? 'Drink'
                      : 'Đồ uống';
                  const isEditingPrice = editingPriceDrinkId === drink.id;
                  const hasOldPrice = drink.oldPrice && drink.oldPrice > drink.price;
                  const discountPct = hasOldPrice
                    ? Math.round(((drink.oldPrice - drink.price) / drink.oldPrice) * 100)
                    : 0;

                  return (
                    <article
                      key={drink.id}
                      className={`drink-card ${flashedDrinkId === drink.id ? 'price-flash' : ''}`}
                    >
                      <div className="drink-media">
                        <img
                          src={drink.image}
                          alt={drink.name}
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.src = 'assets/brown-sugar-boba.jpg';
                          }}
                        />
                        {drink.badge && (
                          <span className={`drink-badge ${getBadgeClass(drink.badge)}`}>
                            {drink.displayBadge || drink.badge}
                          </span>
                        )}
                        {isAdmin && (
                          <div className="drink-card-actions">
                            <button
                              type="button"
                              className="card-icon-btn"
                              onClick={() => onOpenEditDrink(drink.id)}
                            >
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                              </svg>
                            </button>
                            <button
                              type="button"
                              className="card-icon-btn danger"
                              onClick={() => onDeleteDrink(drink.id)}
                            >
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <polyline points="3 6 5 6 21 6" />
                                <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                                <path d="M10 11v6M14 11v6" />
                              </svg>
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="drink-body">
                        <span className="drink-category-tag">{catName}</span>
                        <h3 className="drink-name">{drink.name}</h3>
                        <p className="drink-desc">{drink.desc || t('drinkDefaultDesc')}</p>

                        {isAdmin && isEditingPrice ? (
                          <div className="drink-footer is-editing">
                            <div className="inline-price-editor">
                              <div className="inline-price-input-row">
                                <button
                                  type="button"
                                  className="inline-step-btn"
                                  onClick={() => stepInlinePrice(-1000)}
                                >
                                  −
                                </button>
                                <input
                                  type="number"
                                  className="inline-price-input"
                                  value={inlinePriceValue}
                                  min="1000"
                                  step="1000"
                                  autoFocus
                                  onChange={(e) => setInlinePriceValue(e.target.value)}
                                  onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                      e.preventDefault();
                                      commitInlinePrice(drink.id);
                                    } else if (e.key === 'Escape') {
                                      setEditingPriceDrinkId(null);
                                    }
                                  }}
                                />
                                <button
                                  type="button"
                                  className="inline-step-btn"
                                  onClick={() => stepInlinePrice(1000)}
                                >
                                  +
                                </button>
                              </div>
                              <div className="inline-price-actions">
                                <button
                                  type="button"
                                  className="inline-save-btn"
                                  onClick={() => commitInlinePrice(drink.id)}
                                >
                                  {t('savePriceBtn')}
                                </button>
                                <button
                                  type="button"
                                  className="inline-cancel-btn"
                                  onClick={() => setEditingPriceDrinkId(null)}
                                >
                                  {t('cancelBtn')}
                                </button>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="drink-footer">
                            <div
                              className="drink-price-col"
                              onClick={() => {
                                if (isAdmin && quickPriceMode) startInlineEdit(drink);
                              }}
                            >
                              <span className={`price-current ${hasOldPrice ? 'is-sale' : ''}`}>
                                {formatVND(drink.price)}
                              </span>
                              {hasOldPrice && (
                                <div className="price-old-row">
                                  <span className="price-old">{formatVND(drink.oldPrice)}</span>
                                  <span className="price-discount-tag">-{discountPct}%</span>
                                </div>
                              )}
                            </div>
                            <button
                              type="button"
                              className="order-cta-btn"
                              onClick={() => onOrderDrink(drink.id)}
                            >
                              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
                                <path d="M12 5v14M5 12h14" />
                              </svg>
                              <span>{t('chooseDrink')}</span>
                            </button>
                          </div>
                        )}
                      </div>
                    </article>
                  );
                })}
              </section>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
