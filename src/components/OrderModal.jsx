/**
 * HỘP THOẠI TÙY CHỈNH LY NƯỚC TRƯỚC KHI THÊM VÀO GIỎ (ORDERMODAL.JSX)
 * - Cho khách chọn Size (M / L), Mức đường (0%–100%), Mức đá (0%–100%), Topping thêm và Số lượng ly
 * - Tự động cộng phụ thu size L (+7.000₫) và topping để hiển thị tổng tiền ngay trên nút "Thêm vào giỏ"
 */
import React, { useEffect, useState } from 'react';
import {
  ICE_OPTIONS,
  SIZE_OPTIONS,
  SUGAR_OPTIONS,
  TOPPING_OPTIONS,
  formatVND
} from '../data/defaults.js';
import { useLanguage } from '../i18n/translations.js';

export default function OrderModal({ drink: rawDrink, category: rawCategory, onClose, onConfirm }) {
  const { lang, t, localizeDrink, localizeCategory, localizeOption } = useLanguage();
  const [size, setSize] = useState('M');
  const [sugar, setSugar] = useState('70% đường');
  const [ice, setIce] = useState('Đá vừa');
  const [toppings, setToppings] = useState([]);
  const [qty, setQty] = useState(1);

  // Đưa các tùy chọn về mặc định (Size M, 70% đường, Đá vừa, 1 ly) mỗi khi chọn 1 món mới
  useEffect(() => {
    if (rawDrink) {
      setSize('M');
      setSugar('70% đường');
      setIce('Đá vừa');
      setToppings([]);
      setQty(1);
    }
  }, [rawDrink]);

  if (!rawDrink) return null;

  const drink = localizeDrink(rawDrink);
  const category = rawCategory ? localizeCategory(rawCategory) : null;

  // Tính đơn giá 1 ly = Giá gốc món + phụ thu Size + tổng tiền các Topping đã chọn
  const sizeExtra = SIZE_OPTIONS.find((s) => s.value === size)?.extra || 0;
  const toppingExtra = toppings.reduce((sum, tName) => {
    const found = TOPPING_OPTIONS.find((item) => item.name === tName);
    return sum + (found ? found.extra : 0);
  }, 0);
  const unitPrice = drink.price + sizeExtra + toppingExtra;
  const totalPrice = unitPrice * qty;

  const hasDiscount = Boolean(drink.oldPrice && drink.oldPrice > drink.price);
  const saved = hasDiscount ? drink.oldPrice - drink.price : 0;
  const discountPct = hasDiscount ? Math.round((saved / drink.oldPrice) * 100) : 0;

  // Bật / tắt chọn 1 loại topping trong danh sách
  const toggleTopping = (name) => {
    setToppings((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  return (
    <div
      id="orderModal"
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="orderModalTitle"
    >
      <div className="modal-dialog modal-md">
        <div className="modal-header">
          <div>
            <h3 id="orderModalTitle" className="modal-title">
              {t('orderModalTitle')}
            </h3>
            <p className="modal-subtitle">
              {category ? `${category.icon || ''} ${category.name}` : lang === 'en' ? 'Drink' : 'Đồ uống'}
            </p>
          </div>
          <button className="icon-btn modal-close" aria-label="Close" onClick={onClose}>
            &times;
          </button>
        </div>

        <div className="modal-body">
          <div className="order-drink-summary">
            <img
              src={drink.image}
              alt={drink.name}
              onError={(e) => {
                e.currentTarget.src = 'assets/brown-sugar-boba.jpg';
              }}
            />
            <div>
              <h4>{drink.name}</h4>
              <p>{drink.desc || ''}</p>
              <div className="order-price-box">
                <strong className="order-base-price">{formatVND(drink.price)}</strong>
                {hasDiscount && (
                  <>
                    <span className="order-old-price">{formatVND(drink.oldPrice)}</span>
                    <span className="order-discount-badge">
                      {t('discountSavePrefix')} {formatVND(saved)} (-{discountPct}%)
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="option-block">
            <span className="option-title">{t('chooseSize')}</span>
            <div className="option-pills">
              {SIZE_OPTIONS.map((opt) => (
                <label
                  key={opt.value}
                  className={`option-pill ${size === opt.value ? 'active' : ''}`}
                >
                  <input
                    type="radio"
                    name="drinkSize"
                    value={opt.value}
                    checked={size === opt.value}
                    onChange={() => setSize(opt.value)}
                  />
                  <span>{opt.label}</span>
                  <small>{opt.extra === 0 ? t('sizeStandard') : opt.sub}</small>
                </label>
              ))}
            </div>
          </div>

          <div className="option-row-2">
            <div className="option-block">
              <span className="option-title">{t('sugarLevel')}</span>
              <div className="chip-group">
                {SUGAR_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    className={`choice-chip ${sugar === opt.value ? 'active' : ''}`}
                    onClick={() => setSugar(opt.value)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="option-block">
              <span className="option-title">{t('iceLevel')}</span>
              <div className="chip-group">
                {ICE_OPTIONS.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    className={`choice-chip ${ice === opt.value ? 'active' : ''}`}
                    onClick={() => setIce(opt.value)}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="option-block">
            <span className="option-title">{t('addToppings')}</span>
            <div className="topping-list">
              {TOPPING_OPTIONS.map((tp) => (
                <label key={tp.name} className="topping-item">
                  <input
                    type="checkbox"
                    checked={toppings.includes(tp.name)}
                    onChange={() => toggleTopping(tp.name)}
                  />
                  <span>{localizeOption(tp.name)}</span>
                  <em>+{formatVND(tp.extra)}</em>
                </label>
              ))}
            </div>
          </div>

          <div className="order-footer">
            <div className="qty-control">
              <button
                type="button"
                aria-label="Decrease"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
              >
                −
              </button>
              <span>{qty}</span>
              <button
                type="button"
                aria-label="Increase"
                onClick={() => setQty((q) => Math.min(20, q + 1))}
              >
                +
              </button>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() =>
                onConfirm({
                  drinkId: rawDrink.id,
                  name: drink.name,
                  image: rawDrink.image,
                  size,
                  sugar,
                  ice,
                  toppings,
                  unitPrice,
                  qty
                })
              }
            >
              <span>{t('addToCart')}</span>
              <strong>{formatVND(totalPrice)}</strong>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
