import React, { useEffect, useState } from 'react';
import { PROMO_INTERVAL_MS, formatVND, getPromoDrinks } from '../data/defaults.js';
import { useLanguage } from '../i18n/translations.js';

export default function PromoCarousel({ isActive, drinks, categories, onOrderDrink }) {
  const { t, localizeCategory, localizeDrink } = useLanguage();
  const slides = getPromoDrinks(drinks);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const safeIndex = slides.length > 0 ? index % slides.length : 0;

  useEffect(() => {
    if (!isActive || paused || slides.length <= 1) return undefined;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, PROMO_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [isActive, paused, slides.length]);

  if (slides.length === 0) return null;

  const getBadgeMeta = (badge) => {
    if (badge === 'Mới') return { text: t('promoNew'), cls: 'is-new', chip: t('promoNewChip') };
    if (badge === 'Best Seller') return { text: t('promoBest'), cls: '', chip: t('promoBestChip') };
    if (badge === 'Signature') return { text: t('promoSig'), cls: 'is-signature', chip: t('promoSigChip') };
    if (badge === 'Yêu thích') return { text: t('promoFav'), cls: '', chip: t('promoFavChip') };
    return { text: t('promoDefault'), cls: '', chip: t('promoDefaultChip') };
  };

  const step = (delta) => {
    setIndex((prev) => (((prev + delta) % slides.length) + slides.length) % slides.length);
  };

  return (
    <section
      id="promoCarousel"
      className="promo-carousel"
      aria-label="Promotional drinks carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="promo-viewport">
        <div
          id="promoTrack"
          className="promo-track"
          style={{ transform: `translateX(-${safeIndex * 100}%)` }}
        >
          {slides.map((rawDrink) => {
            const drink = localizeDrink(rawDrink);
            const rawCat = categories.find((c) => c.id === drink.categoryId);
            const cat = rawCat ? localizeCategory(rawCat) : null;
            const meta = getBadgeMeta(drink.badge);
            const hasOld = drink.oldPrice && drink.oldPrice > drink.price;
            const discountPct = hasOld
              ? Math.round(((drink.oldPrice - drink.price) / drink.oldPrice) * 100)
              : 0;
            return (
              <div
                key={drink.id}
                className={`promo-slide theme-${drink.categoryId || 'default'}`}
              >
                <div className="promo-slide-bg" aria-hidden="true">
                  <img
                    src={drink.image}
                    alt=""
                    onError={(e) => {
                      e.currentTarget.src = 'assets/hero-milk-tea-bg.jpg';
                    }}
                  />
                </div>
                <div className="promo-slide-scrim" aria-hidden="true" />
                <div className="promo-slide-copy">
                  <div className="promo-tag-row">
                    <span className={`promo-badge ${meta.cls}`}>{meta.text}</span>
                    {cat && (
                      <span className="promo-cat-pill">
                        {cat.icon || ''} {cat.name}
                      </span>
                    )}
                  </div>
                  <h2 className="promo-title">{drink.name}</h2>
                  <p className="promo-desc">{drink.desc || t('drinkDefaultDesc')}</p>
                  <div className="promo-price-row">
                    <span className="promo-price-now">{formatVND(drink.price)}</span>
                    {hasOld && <span className="promo-price-old">{formatVND(drink.oldPrice)}</span>}
                    {discountPct > 0 && (
                      <span className="promo-discount-pill">
                        {t('promoDiscount')} {discountPct}%
                      </span>
                    )}
                  </div>
                  <div className="promo-cta-row">
                    <button
                      type="button"
                      className="btn btn-primary btn-lg"
                      onClick={() => onOrderDrink(drink.id)}
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                      >
                        <path d="M12 5v14M5 12h14" />
                      </svg>
                      <span>{t('promoOrderNow')}</span>
                    </button>
                  </div>
                </div>
                <div className="promo-slide-visual">
                  <div className="promo-image-frame">
                    <img
                      src={drink.image}
                      alt={drink.name}
                      onError={(e) => {
                        e.currentTarget.src = 'assets/brown-sugar-boba.jpg';
                      }}
                    />
                    <span className="promo-floating-chip">{meta.chip}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {slides.length > 1 && (
        <>
          <button
            type="button"
            id="promoPrevBtn"
            className="promo-arrow promo-arrow-prev"
            aria-label="Previous slide"
            onClick={() => step(-1)}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="15 18 9 12 15 6" />
            </svg>
          </button>
          <button
            type="button"
            id="promoNextBtn"
            className="promo-arrow promo-arrow-next"
            aria-label="Next slide"
            onClick={() => step(1)}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="9 18 15 12 9 6" />
            </svg>
          </button>
        </>
      )}

      <div className="promo-footer">
        <div id="promoDots" className="promo-dots" role="tablist">
          {slides.map((drink, idx) => (
            <button
              key={drink.id}
              type="button"
              className={`promo-dot ${idx === safeIndex ? 'active' : ''}`}
              aria-label={drink.name}
              onClick={() => setIndex(idx)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
