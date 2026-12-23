import React, { useState } from 'react';
import PromoCarousel from './PromoCarousel.jsx';
import { formatVND, getBadgeClass } from '../data/defaults.js';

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
  const [editingPriceDrinkId, setEditingPriceDrinkId] = useState(null);
  const [inlinePriceValue, setInlinePriceValue] = useState('');

  const filteredDrinks = drinks
    .filter((drink) => {
      if (activeCategoryId !== 'all' && drink.categoryId !== activeCategoryId) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        const cat = categories.find((c) => c.id === drink.categoryId);
        const hay = `${drink.name} ${drink.desc || ''} ${cat?.name || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name, 'vi');
      return 0;
    });

  const activeCategory = categories.find((c) => c.id === activeCategoryId);

  const startInlineEdit = (drink) => {
    setEditingPriceDrinkId(drink.id);
    setInlinePriceValue(String(drink.price));
  };

  const commitInlinePrice = async (drinkId) => {
    const ok = await onSaveInlinePrice(drinkId, Number(inlinePriceValue));
    if (ok) {
      setEditingPriceDrinkId(null);
    }
  };

  const stepInlinePrice = (delta) => {
    const next = Math.max(1000, (Number(inlinePriceValue) || 0) + delta);
    setInlinePriceValue(String(next));
  };

  return (
    <div id="menuView" className="menu-view">
      <div className="app-shell">
        <aside
          id="sidebar"
          className={`sidebar ${mobileSidebarOpen ? 'open' : ''}`}
          aria-label="Danh mục loại nước"
        >
          <div className="sidebar-top mobile-only">
            <span className="sidebar-mobile-title">Phân loại nước uống</span>
            <button
              id="closeSidebarBtn"
              className="icon-btn"
              aria-label="Đóng danh mục"
              onClick={onCloseMobileSidebar}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </div>

          <div className="sidebar-section">
            <div className="sidebar-section-header">
              <span className="sidebar-label">Phân loại nước uống</span>
              {isAdmin && (
                <button
                  id="openAddCategoryBtn"
                  className="mini-add-btn"
                  title="Thêm loại nước mới"
                  aria-label="Thêm loại nước mới"
                  onClick={onOpenAddCategory}
                >
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
                    <path d="M12 5v14M5 12h14" />
                  </svg>
                  <span>Thêm loại</span>
                </button>
              )}
            </div>

            <nav id="categoryList" className="category-list" aria-label="Danh sách loại đồ uống">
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
                  <span className="category-name">Tất cả đồ uống</span>
                </span>
                <span className="category-count">{drinks.length}</span>
              </button>

              {categories.map((cat) => {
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
                  <span>Thêm nước uống</span>
                </button>
              </div>
            </>
          )}
        </aside>

        <div className="main-wrapper">
          <header className="topbar">
            <div className="topbar-left">
              <button
                id="openSidebarBtn"
                className="icon-btn mobile-only"
                aria-label="Mở danh mục loại nước"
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
                  placeholder="Tìm trà sữa, trà trái cây, matcha, cà phê..."
                  autoComplete="off"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                />
                {searchQuery && (
                  <button
                    id="clearSearchBtn"
                    className="clear-search"
                    aria-label="Xóa tìm kiếm"
                    onClick={() => onSearchChange('')}
                  >
                    &times;
                  </button>
                )}
              </div>
            </div>

            <div className="topbar-actions">
              <div className="sort-control">
                <label htmlFor="sortSelect" className="sr-only">
                  Sắp xếp
                </label>
                <select
                  id="sortSelect"
                  className="select-pill"
                  value={sortBy}
                  onChange={(e) => onSortChange(e.target.value)}
                >
                  <option value="default">Sắp xếp: Nổi bật</option>
                  <option value="price-asc">Giá: Thấp → Cao</option>
                  <option value="price-desc">Giá: Cao → Thấp</option>
                  <option value="name-asc">Tên: A → Z</option>
                </select>
              </div>

              {isAdmin && (
                <>
                  <button
                    id="headerQuickPriceBtn"
                    className={`btn btn-outline ${quickPriceMode ? 'active' : ''}`}
                    title="Bật/tắt chế độ sửa giá trực tiếp"
                    onClick={() => {
                      setEditingPriceDrinkId(null);
                      onToggleQuickPrice(!quickPriceMode);
                    }}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M12 20h9" />
                      <path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
                    </svg>
                    <span className="hide-sm">Sửa giá</span>
                  </button>

                  <button id="headerAddDrinkBtn" className="btn btn-primary" onClick={onOpenAddDrink}>
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round">
                      <path d="M12 5v14M5 12h14" />
                    </svg>
                    <span className="hide-xs">Thêm nước uống</span>
                  </button>
                </>
              )}
            </div>
          </header>

          <main className="content">
            <PromoCarousel
              isActive={isActive}
              drinks={drinks}
              categories={categories}
              onOrderDrink={onOrderDrink}
            />

            {isAdmin && quickPriceMode && (
              <section id="bulkPriceBar" className="bulk-price-bar" aria-label="Công cụ chỉnh giá hàng loạt">
                <div className="bulk-info">
                  <span className="bulk-badge">Chế độ chỉnh sửa giá</span>
                  <span className="bulk-hint">
                    Bấm trực tiếp vào giá của từng món để sửa ngay, hoặc tăng/giảm nhanh toàn bộ
                    danh mục đang xem:
                  </span>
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
                    Xong
                  </button>
                </div>
              </section>
            )}

            <section className="catalog-header">
              <div>
                <h2 id="activeCategoryTitle" className="catalog-title">
                  {activeCategoryId === 'all'
                    ? 'Tất cả đồ uống'
                    : activeCategory
                      ? `${activeCategory.icon || ''} ${activeCategory.name}`
                      : 'Thực đơn'}
                </h2>
                <p id="activeCategorySubtitle" className="catalog-subtitle">
                  {activeCategoryId === 'all'
                    ? searchQuery
                      ? `Kết quả tìm kiếm cho "${searchQuery}"`
                      : 'Hiển thị toàn bộ thực đơn hiện có tại Hà Phương Tea'
                    : activeCategory?.desc || 'Danh mục nước uống chọn lọc'}
                </p>
              </div>
              <div className="catalog-meta">
                <span id="resultCountPill" className="count-pill">
                  {filteredDrinks.length} món
                </span>
              </div>
            </section>

            {filteredDrinks.length === 0 ? (
              <div id="emptyState" className="empty-state">
                <div className="empty-icon" aria-hidden="true">
                  <svg viewBox="0 0 64 64" fill="none">
                    <circle cx="32" cy="32" r="28" fill="#FDF1EA" />
                    <path
                      d="M22 24h20l-2 20a3 3 0 0 1-3 2.7H27a3 3 0 0 1-3-2.7L22 24z"
                      stroke="#C46334"
                      strokeWidth="2.5"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M19 24h26M32 24l3.5-8"
                      stroke="#C46334"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </div>
                <h3>Không tìm thấy nước uống phù hợp</h3>
                <p>Thử đổi từ khóa tìm kiếm, chọn loại nước khác hoặc thêm món mới vào thực đơn.</p>
                <div className="empty-actions">
                  <button
                    id="emptyClearBtn"
                    className="btn btn-outline"
                    onClick={() => {
                      onSearchChange('');
                      onSelectCategory('all');
                    }}
                  >
                    Xem tất cả món
                  </button>
                  {isAdmin && (
                    <button id="emptyAddBtn" className="btn btn-primary" onClick={onOpenAddDrink}>
                      + Thêm nước uống
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <section id="drinkGrid" className="drink-grid" aria-live="polite">
                {filteredDrinks.map((drink) => {
                  const cat = categories.find((c) => c.id === drink.categoryId);
                  const catName = cat ? cat.name : 'Đồ uống';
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
                            {drink.badge}
                          </span>
                        )}
                        {isAdmin && (
                          <div className="drink-card-actions">
                            <button
                              type="button"
                              className="card-icon-btn"
                              title="Chỉnh sửa thông tin & giảm giá"
                              onClick={() => onOpenEditDrink(drink.id)}
                            >
                              <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
                                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                              </svg>
                            </button>
                            <button
                              type="button"
                              className="card-icon-btn danger"
                              title="Xóa món"
                              onClick={() => onDeleteDrink(drink.id)}
                            >
                              <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              >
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
                        <p className="drink-desc">
                          {drink.desc || 'Hương vị thơm ngon, pha chế tươi mới theo yêu cầu.'}
                        </p>

                        {isAdmin && isEditingPrice ? (
                          <div className="drink-footer is-editing">
                            <div className="inline-price-editor">
                              <div className="inline-price-input-row">
                                <button
                                  type="button"
                                  className="inline-step-btn"
                                  title="Giảm 1.000₫"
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
                                  aria-label={`Nhập giá mới cho ${drink.name}`}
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
                                  title="Tăng 1.000₫"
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
                                  Lưu giá
                                </button>
                                <button
                                  type="button"
                                  className="inline-cancel-btn"
                                  onClick={() => setEditingPriceDrinkId(null)}
                                >
                                  Hủy
                                </button>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="drink-footer">
                            <div
                              className="drink-price-col"
                              title={isAdmin && quickPriceMode ? 'Bấm để chỉnh sửa giá nhanh' : undefined}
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
                              <svg
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2.3"
                                strokeLinecap="round"
                              >
                                <path d="M12 5v14M5 12h14" />
                              </svg>
                              <span>Chọn mua</span>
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
