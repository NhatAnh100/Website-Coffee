/**
 * TRANG CHỦ GIỚI THIỆU QUÁN (HOMEVIEW.JSX)
 * - Phần mở đầu (Hero) với lời giới thiệu, nút Đặt nước ngay và mô hình ly trà sữa trân châu lắc được
 * - Danh sách 4 món nước nổi bật để khách bấm chọn đặt nhanh
 * - Lưới các danh mục đồ uống (bấm vào sẽ mở thẳng danh mục đó trong Thực đơn)
 * - Chân trang (Footer) hiển thị địa chỉ quán & hotline đặt nước
 */
import React, { useRef } from 'react';
import BobaCupCanvas from './BobaCupCanvas.jsx';
import { formatVND, getBadgeClass, getPromoDrinks } from '../data/defaults.js';
import { useLanguage } from '../i18n/translations.js';

export default function HomeView({
  isActive,
  categories,
  drinks,
  onGoMenu,
  onSelectCategory,
  onOrderDrink
}) {
  const { lang, t, localizeCategory, localizeDrink } = useLanguage();
  // Lấy 4 món nổi bật nhất để hiển thị ở mục "Món nước nổi bật"
  const featuredSectionRef = useRef(null);
  const featured = getPromoDrinks(drinks).slice(0, 4);

  // Tìm tên danh mục theo ID (có dịch sang Tiếng Anh nếu đang bật EN)
  const getCategoryName = (catId) => {
    const cat = categories.find((c) => c.id === catId);
    return cat ? localizeCategory(cat).name : lang === 'en' ? 'Drink' : 'Đồ uống';
  };

  return (
    <div id="homeView" className="home-view">
      {/* 1. KHU VỰC MỞ ĐẦU (HERO): Tiêu đề, nút đặt nước, 3 điểm nổi bật và ly trà sữa tương tác */}
      <section className="landing-hero">
        <div className="landing-hero-overlay" />
        <div className="landing-hero-inner">
          <div className="landing-hero-copy">
            <div className="landing-eyebrow">
              <span className="dot" />
              <span>{t('heroEyebrow')}</span>
            </div>
            <h1 className="landing-title">
              {t('heroTitleLine1')}
              <br />
              <em>{t('heroTitleEm')}</em> {t('heroTitleLine2')}
            </h1>
            <p className="landing-subtitle">{t('heroSubtitle')}</p>
            <div className="landing-cta-row">
              <button
                type="button"
                id="heroGoMenuBtn"
                className="btn btn-primary btn-lg"
                onClick={onGoMenu}
              >
                <span>{t('heroOrderBtn')}</span>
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
                <span>{t('heroFeaturedBtn')}</span>
              </button>
            </div>

            <div className="landing-perks">
              <div className="landing-perk">
                <span className="perk-icon" aria-hidden="true">
                  🍃
                </span>
                <div>
                  <strong>{t('perk1Title')}</strong>
                  <span>{t('perk1Sub')}</span>
                </div>
              </div>
              <div className="landing-perk">
                <span className="perk-icon" aria-hidden="true">
                  🧋
                </span>
                <div>
                  <strong>{t('perk2Title')}</strong>
                  <span>{t('perk2Sub')}</span>
                </div>
              </div>
              <div className="landing-perk">
                <span className="perk-icon" aria-hidden="true">
                  ⚡
                </span>
                <div>
                  <strong>{t('perk3Title')}</strong>
                  <span>{t('perk3Sub')}</span>
                </div>
              </div>
            </div>
          </div>

          <BobaCupCanvas isActive={isActive} />
        </div>
      </section>

      {/* 2. KHU VỰC CÁC MÓN NƯỚC NỔI BẬT (4 MÓN HOT NHẤT) */}
      <section ref={featuredSectionRef} id="homeFeaturedSection" className="landing-section">
        <div className="landing-container">
          <div className="landing-section-head">
            <div>
              <span className="section-kicker">{t('featuredKicker')}</span>
              <h2 className="section-heading">{t('featuredHeading')}</h2>
            </div>
            <button
              type="button"
              id="homeViewAllMenuBtn"
              className="btn btn-outline"
              onClick={onGoMenu}
            >
              <span>{t('viewAllMenu')}</span>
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
            {featured.map((rawDrink) => {
              const drink = localizeDrink(rawDrink);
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
                        {drink.displayBadge || drink.badge}
                      </span>
                    )}
                  </div>
                  <div className="drink-body">
                    <span className="drink-category-tag">{getCategoryName(drink.categoryId)}</span>
                    <h3 className="drink-name">{drink.name}</h3>
                    <p className="drink-desc">{drink.desc || t('drinkDefaultDesc')}</p>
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
                        <span>{t('chooseDrink')}</span>
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. KHU VỰC KHÁM PHÁ CÁC LOẠI THỨC UỐNG THEO DANH MỤC */}
      <section className="landing-section landing-section-tinted">
        <div className="landing-container">
          <div className="landing-section-head">
            <div>
              <span className="section-kicker">{t('catKicker')}</span>
              <h2 className="section-heading">{t('catHeading')}</h2>
            </div>
          </div>
          <div id="homeCategoryGrid" className="home-cat-grid">
            {categories.map((rawCat) => {
              const cat = localizeCategory(rawCat);
              const count = drinks.filter((d) => d.categoryId === cat.id).length;
              return (
                <button
                  key={cat.id}
                  type="button"
                  className="home-cat-card"
                  onClick={() => onSelectCategory(cat.id)}
                >
                  <div className="home-cat-top">
                    <span className="home-cat-icon" aria-hidden="true">
                      {cat.icon || '🧋'}
                    </span>
                    <span className="home-cat-count">
                      {count} {t('itemsCountUnit')}
                    </span>
                  </div>
                  <h3>{cat.name}</h3>
                  <p>{cat.desc || t('categoryDefaultDesc')}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. CHÂN TRANG (FOOTER): Tên quán, Địa chỉ quán và Số hotline đặt nước */}
      <footer className="site-footer">
        <div className="landing-container site-footer-inner">
          <div className="footer-brand-col">
            <strong className="footer-brand">Hà Phương Tea</strong>
            <p className="footer-sub">{t('footerSub')}</p>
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
                <strong>{t('footerAddressLabel')}</strong>{' '}
                {lang === 'en'
                  ? 'Bien Hoa, Dong Nai, Vietnam'
                  : 'Biên Hòa, Thành Phố Đồng Nai'}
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
                <strong>{t('footerHotlineLabel')}</strong> 0362664487
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
