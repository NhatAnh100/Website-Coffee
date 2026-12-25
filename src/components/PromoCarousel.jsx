/**
 * BANNER TRƯỢT QUẢNG CÁO MÓN NỔI BẬT VÒNG LẶP VÔ TẬN (PROMOCAROUSEL.JSX)
 * - Tự động trượt nối tiếp các món nổi bật đầu trang Thực đơn
 * - Dùng kỹ thuật nhân bản slide đầu & slide cuối để trượt từ trang cuối -> trang đầu nối tiếp liền mạch (không tua ngược)
 * - Hỗ trợ bấm mũi tên Trái/Phải, bấm chấm tròn, tạm dừng khi rê chuột và vuốt ngang trên điện thoại
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { PROMO_INTERVAL_MS, formatVND, getPromoDrinks } from '../data/defaults.js';
import { useLanguage } from '../i18n/translations.js';

export default function PromoCarousel({ isActive, drinks, categories, onOrderDrink }) {
  const { t, localizeCategory, localizeDrink } = useLanguage();
  const slides = useMemo(() => getPromoDrinks(drinks), [drinks]);
  const slideCount = slides.length;
  const hasLoop = slideCount > 1;

  // Tạo dải slide mở rộng: [bản sao slide cuối, ...các slide thật, bản sao slide đầu] để chạy vòng lặp vô tận
  const extendedSlides = useMemo(() => {
    if (!hasLoop) return slides;
    return [slides[slideCount - 1], ...slides, slides[0]];
  }, [hasLoop, slides, slideCount]);

  const [trackIndex, setTrackIndex] = useState(() => (hasLoop ? 1 : 0));
  const [withTransition, setWithTransition] = useState(true);
  const [paused, setPaused] = useState(false);
  const touchStartXRef = useRef(null);

  // Đưa vị trí trượt về đầu an toàn nếu số lượng món nổi bật thay đổi
  useEffect(() => {
    setWithTransition(false);
    setTrackIndex(hasLoop ? 1 : 0);
  }, [hasLoop, slideCount]);

  // Bật lại hiệu ứng trượt mượt ngay sau khi đã nhảy ngầm từ slide bản sao về slide thật
  useEffect(() => {
    if (withTransition) return undefined;
    let raf1 = 0;
    let raf2 = 0;
    raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => {
        setWithTransition(true);
      });
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, [withTransition]);

  // Dự phòng tự nhảy về slide thật nếu người dùng chuyển tab trình duyệt làm trình duyệt bỏ qua sự kiện transitionend
  useEffect(() => {
    if (!hasLoop) return undefined;
    if (trackIndex !== 0 && trackIndex !== slideCount + 1) return undefined;
    const fallbackTimer = setTimeout(() => {
      setWithTransition(false);
      setTrackIndex(trackIndex === 0 ? slideCount : 1);
    }, 750);
    return () => clearTimeout(fallbackTimer);
  }, [hasLoop, trackIndex, slideCount]);

  // Tự động trượt tiến tới slide tiếp theo liên tục sau mỗi 3 giây (không bao giờ tua ngược)
  useEffect(() => {
    if (!isActive || paused || !hasLoop) return undefined;
    const timer = setInterval(() => {
      setTrackIndex((prev) => {
        if (prev >= slideCount + 1) return prev;
        return prev + 1;
      });
    }, PROMO_INTERVAL_MS);
    return () => clearInterval(timer);
  }, [isActive, paused, hasLoop, slideCount]);

  if (slideCount === 0) return null;

  const activeDotIndex = !hasLoop
    ? 0
    : trackIndex <= 0
      ? slideCount - 1
      : trackIndex >= slideCount + 1
        ? 0
        : trackIndex - 1;

  const getBadgeMeta = (badge) => {
    if (badge === 'Mới') return { text: t('promoNew'), cls: 'is-new', chip: t('promoNewChip') };
    if (badge === 'Best Seller') return { text: t('promoBest'), cls: '', chip: t('promoBestChip') };
    if (badge === 'Signature') return { text: t('promoSig'), cls: 'is-signature', chip: t('promoSigChip') };
    if (badge === 'Yêu thích') return { text: t('promoFav'), cls: '', chip: t('promoFavChip') };
    return { text: t('promoDefault'), cls: '', chip: t('promoDefaultChip') };
  };

  // Chuyển sang slide kế tiếp (+1) hoặc slide trước đó (-1)
  const step = (delta) => {
    if (!hasLoop || !withTransition) return;
    // Wait until a clone slide finishes snapping before stepping further out of bounds
    if (trackIndex <= 0 || trackIndex >= slideCount + 1) return;
    setWithTransition(true);
    setTrackIndex((prev) => prev + delta);
  };

  const goToSlide = (idx) => {
    if (!hasLoop) return;
    setWithTransition(true);
    setTrackIndex(idx + 1);
  };

  // Khi trượt xong tới slide bản sao ở hai đầu, nhảy ngầm không hiệu ứng về slide thật tương ứng
  const handleTrackTransitionEnd = (e) => {
    if (!hasLoop || e.target !== e.currentTarget || e.propertyName !== 'transform') return;
    if (trackIndex === slideCount + 1) {
      setWithTransition(false);
      setTrackIndex(1);
    } else if (trackIndex === 0) {
      setWithTransition(false);
      setTrackIndex(slideCount);
    }
  };

  // Xử lý vuốt ngang bằng ngón tay trên điện thoại
  const handleTouchStart = (e) => {
    if (e.touches && e.touches.length === 1) {
      touchStartXRef.current = e.touches[0].clientX;
      setPaused(true);
    }
  };

  const handleTouchEnd = (e) => {
    setPaused(false);
    if (touchStartXRef.current === null || !e.changedTouches || e.changedTouches.length === 0) return;
    const dx = e.changedTouches[0].clientX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(dx) >= 42) {
      step(dx < 0 ? 1 : -1);
    }
  };

  return (
    <section
      id="promoCarousel"
      className="promo-carousel"
      aria-label="Promotional drinks carousel"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      <div className="promo-viewport">
        <div
          id="promoTrack"
          className="promo-track"
          onTransitionEnd={handleTrackTransitionEnd}
          style={{
            transform: `translateX(-${trackIndex * 100}%)`,
            transition: withTransition ? undefined : 'none'
          }}
        >
          {extendedSlides.map((rawDrink, extIdx) => {
            const drink = localizeDrink(rawDrink);
            const rawCat = categories.find((c) => c.id === drink.categoryId);
            const cat = rawCat ? localizeCategory(rawCat) : null;
            const meta = getBadgeMeta(drink.badge);
            const hasOld = drink.oldPrice && drink.oldPrice > drink.price;
            const discountPct = hasOld
              ? Math.round(((drink.oldPrice - drink.price) / drink.oldPrice) * 100)
              : 0;
            const isClone = hasLoop && (extIdx === 0 || extIdx === extendedSlides.length - 1);
            return (
              <div
                key={`${drink.id}-${extIdx}`}
                className={`promo-slide theme-${drink.categoryId || 'default'}`}
                aria-hidden={isClone || undefined}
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
                      tabIndex={isClone ? -1 : undefined}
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

      {hasLoop && (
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
              className={`promo-dot ${idx === activeDotIndex ? 'active' : ''}`}
              aria-label={drink.name}
              onClick={() => goToSlide(idx)}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
