import React, { useRef } from 'react';
import BobaCupCanvas from './BobaCupCanvas.jsx';
import { formatVND, getBadgeClass, getPromoDrinks } from '../data/defaults.js';

export default function HomeView({
  isActive,
  categories,
  drinks,
  onGoMenu,
  onSelectCategory,
  onOrderDrink
}) {
  const featuredSectionRef = useRef(null);
  const featured = getPromoDrinks(drinks).slice(0, 4);

  const getCategoryName = (catId) =>
    categories.find((c) => c.id === catId)?.name || 'Đồ uống';

  return (
    <div id="homeView" className="home-view">
      <section className="landing-hero">
        <div className="landing-hero-overlay" />
        <div className="landing-hero-inner">
          <div className="landing-hero-copy">
            <div className="landing-eyebrow">
              <span className="dot" />
              <span>Hà Phương Tea • Trà sữa &amp; Đồ uống thủ công</span>
            </div>
            <h1 className="landing-title">
              Đậm vị trà nguyên bản,
              <br />
              <em>ngọt dịu tinh tế</em> từng ngụm
            </h1>
            <p className="landing-subtitle">
              Thưởng thức hương trà Ô Long rang mộc, trân châu đường đen nấu chậm dẻo thơm, trà trái
              cây tươi và matcha kem muối chuẩn vị mỗi ngày.
            </p>
            <div className="landing-cta-row">
              <button
                type="button"
                id="heroGoMenuBtn"
                className="btn btn-primary btn-lg"
                onClick={onGoMenu}
              >
                <span>Chọn món nước ngay</span>
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <line x1="5" y1="12" x2="19" y2="12" />
                  <polyline points="12 5 19 12 12 19" />
                </svg>
              </button>
              <button
                type="button"
                id="heroScrollFeaturedBtn"
                className="btn landing-btn-glass btn-lg"
                onClick={() =>
                  featuredSectionRef.current?.scrollIntoView({ behavior: 'smooth' })
                }
              >
                <span>Xem món nổi bật</span>
              </button>
            </div>

            <div className="landing-perks">
              <div className="landing-perk">
                <span className="perk-icon" aria-hidden="true">
                  🍃
                </span>
                <div>
                  <strong>100% Lá trà tuyển chọn</strong>
                  <span>Ủ tươi mới mỗi ngày</span>
                </div>
              </div>
              <div className="landing-perk">
                <span className="perk-icon" aria-hidden="true">
                  🧋
                </span>
                <div>
                  <strong>Trân châu nấu thủ công</strong>
                  <span>Mềm dẻo đậm vị đường đen</span>
                </div>
              </div>
              <div className="landing-perk">
                <span className="perk-icon" aria-hidden="true">
                  ⚡
                </span>
                <div>
                  <strong>Giao nhanh 20 phút</strong>
                  <span>Giữ trọn hương vị mát lạnh</span>
                </div>
              </div>
            </div>
          </div>

          <BobaCupCanvas isActive={isActive} />
        </div>
      </section>

      <section ref={featuredSectionRef} id="homeFeaturedSection" className="landing-section">
        <div className="landing-container">
          <div className="landing-section-head">
            <div>
              <span className="section-kicker">Best Seller &amp; Món Mới</span>
              <h2 className="section-heading">Hương vị được yêu thích nhất</h2>
            </div>
            <button
              type="button"
              id="homeViewAllMenuBtn"
              className="btn btn-outline"
              onClick={onGoMenu}
            >
              <span>Xem toàn bộ thực đơn</span>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </button>
          </div>

          <div id="homeFeaturedGrid" className="drink-grid">
            {featured.map((drink) => {
              const hasOldPrice = drink.oldPrice && drink.oldPrice > drink.price;
              const discountPct = hasOldPrice
                ? Math.round(((drink.oldPrice - drink.price) / drink.oldPrice) * 100)
                : 0;
              return (
                <article key={drink.id} className="drink-card">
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
                  </div>
                  <div className="drink-body">
                    <span className="drink-category-tag">{getCategoryName(drink.categoryId)}</span>
                    <h3 className="drink-name">{drink.name}</h3>
                    <p className="drink-desc">
                      {drink.desc || 'Hương vị thơm ngon, pha chế tươi mới theo yêu cầu.'}
                    </p>
                    <div className="drink-footer">
                      <div className="drink-price-col">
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
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="landing-section landing-section-tinted">
        <div className="landing-container">
          <div className="landing-section-head">
            <div>
              <span className="section-kicker">Bộ sưu tập đồ uống</span>
              <h2 className="section-heading">Khám phá theo từng loại nước</h2>
            </div>
          </div>
          <div id="homeCategoryGrid" className="home-cat-grid">
            {categories.map((cat) => {
              const count = drinks.filter((d) => d.categoryId === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  className="home-cat-card"
                  onClick={() => onSelectCategory(cat.id)}
                >
                  <span className="home-cat-icon" aria-hidden="true">
                    {cat.icon || '🧋'}
                  </span>
                  <div className="home-cat-info">
                    <strong>{cat.name}</strong>
                    <span>{cat.desc || 'Danh mục nước uống chọn lọc'}</span>
                  </div>
                  <span className="home-cat-count">{count} món</span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <footer className="site-footer">
        <div className="landing-container site-footer-inner">
          <div className="footer-brand-col">
            <strong className="footer-brand">Hà Phương Tea</strong>
            <p className="footer-sub">
              Trà sữa &amp; Đồ uống thủ công • Mở cửa 08:00 – 22:30 mỗi ngày
            </p>
          </div>
          <div className="footer-contact-col">
            <div className="footer-info-row">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              <span>
                <strong>Địa chỉ quán:</strong> 128 Nguyễn Huệ, Phường Bến Nghé, Quận 1, TP. Hồ Chí
                Minh
              </span>
            </div>
            <div className="footer-info-row">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.362 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.338 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
              </svg>
              <span>
                <strong>Hotline đặt nước:</strong> 0901 234 567
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
