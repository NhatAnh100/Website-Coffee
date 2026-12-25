/**
 * NGĂN KÉO GIỎ HÀNG & FORM THÔNG TIN GIAO HÀNG (CARTDRAWER.JSX)
 * - Bước 1 (cart): hiển thị các ly nước đã chọn, tăng/giảm số lượng, xóa món và tính tạm tính
 * - Bước 2 (checkout): nhập tên người nhận, SĐT, địa chỉ giao hàng, chọn thanh toán (Tiền mặt / Chuyển khoản) và ghi chú
 * - Tự điền sẵn tên/SĐT/địa chỉ từ hồ sơ tài khoản nếu khách đã đăng nhập
 */
import React, { useEffect, useState } from 'react';
import { formatVND } from '../data/defaults.js';
import { useLanguage } from '../i18n/translations.js';

export default function CartDrawer({
  isOpen,
  cart,
  user,
  profile,
  checkingOut,
  onClose,
  onRemoveItem,
  onChangeQty,
  onCheckout
}) {
  const { t, localizeOption } = useLanguage();
  const [step, setStep] = useState('cart');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState('');

  // Khi mở giỏ hàng: tự điền sẵn thông tin người nhận từ hồ sơ Supabase nếu đã đăng nhập
  useEffect(() => {
    if (!isOpen) {
      setStep('cart');
      setFormError('');
      return;
    }
    const defaultName =
      profile?.full_name ||
      user?.user_metadata?.full_name ||
      user?.email?.split('@')[0] ||
      '';
    const defaultPhone = profile?.phone || user?.user_metadata?.phone || '';
    const defaultAddress = profile?.address || '';

    setCustomerName((prev) => prev || defaultName);
    setCustomerPhone((prev) => prev || defaultPhone);
    setDeliveryAddress((prev) => prev || defaultAddress);
  }, [isOpen, user, profile]);

  // Nếu khách xóa hết món khi đang ở bước nhập giao hàng -> tự quay lại bước xem giỏ hàng
  useEffect(() => {
    if (cart.length === 0 && step === 'checkout') {
      setStep('cart');
    }
  }, [cart.length, step]);

  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);

  // Kiểm tra dữ liệu người nhận (họ tên, SĐT, địa chỉ) rồi gửi đơn hàng lên Supabase
  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    setFormError('');

    const name = customerName.trim();
    const phone = customerPhone.trim();
    const address = deliveryAddress.trim();

    if (name.length < 2) {
      setFormError(t('errName'));
      return;
    }
    if (!/^[\d\s.+-]{9,14}$/.test(phone)) {
      setFormError(t('errPhone'));
      return;
    }
    if (address.length < 6) {
      setFormError(t('errAddress'));
      return;
    }

    const ok = await onCheckout({
      customerName: name,
      customerPhone: phone,
      deliveryAddress: address,
      paymentMethod,
      note: note.trim()
    });
    if (ok) {
      setNote('');
      setStep('cart');
    }
  };

  return (
    <>
      <div
        id="cartBackdrop"
        className={`backdrop ${isOpen ? 'show' : ''}`}
        aria-hidden={!isOpen}
        onClick={() => {
          if (step !== 'checkout') onClose();
        }}
      />
      <aside id="cartDrawer" className={`cart-drawer ${isOpen ? 'open' : ''}`} aria-label={t('cartTitle')}>
        <div className="cart-drawer-header">
          <div className="cart-drawer-title-wrap">
            {step === 'checkout' && (
              <button
                type="button"
                className="icon-btn cart-back-btn"
                aria-label="Back"
                onClick={() => {
                  setStep('cart');
                  setFormError('');
                }}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" width="18" height="18">
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
            )}
            <div>
              <h3>{step === 'checkout' ? t('deliveryTitle') : t('cartTitle')}</h3>
              <span>
                {step === 'checkout'
                  ? `${totalCount} ${t('cupsUnit')} • ${formatVND(subtotal)}`
                  : `${totalCount} ${t('productsUnit')}`}
              </span>
            </div>
          </div>
          <button id="closeCartBtn" className="icon-btn" aria-label="Close" onClick={onClose}>
            &times;
          </button>
        </div>

        {/* Bước 1: Danh sách các món trong giỏ hàng | Bước 2: Form nhập thông tin giao hàng */}
        {step === 'cart' ? (
          <>
            <div id="cartItemsContainer" className="cart-items">
              {cart.length === 0 ? (
                <div className="cart-empty">
                  <p>
                    {t('cartEmptyLine1')}
                    <br />
                    {t('cartEmptyLine2')}
                  </p>
                </div>
              ) : (
                cart.map((item, idx) => {
                  const extras = [
                    `Size ${item.size}`,
                    localizeOption(item.sugar),
                    localizeOption(item.ice),
                    ...(item.toppings || []).map(localizeOption)
                  ].join(' • ');
                  return (
                    <div key={`${item.drinkId}-${idx}`} className="cart-item">
                      <img
                        src={item.image}
                        alt={item.name}
                        onError={(e) => {
                          e.currentTarget.src = 'assets/brown-sugar-boba.jpg';
                        }}
                      />
                      <div className="cart-item-info">
                        <div className="cart-item-top">
                          <h4 className="cart-item-name">{item.name}</h4>
                          <button
                            type="button"
                            className="cart-item-remove"
                            aria-label="Remove"
                            onClick={() => onRemoveItem(idx)}
                          >
                            &times;
                          </button>
                        </div>
                        <div className="cart-item-meta">{extras}</div>
                        <div className="cart-item-bottom">
                          <span className="cart-item-price">
                            {formatVND(item.unitPrice * item.qty)}
                          </span>
                          <div className="cart-mini-qty">
                            <button type="button" onClick={() => onChangeQty(idx, -1)}>
                              −
                            </button>
                            <span>{item.qty}</span>
                            <button type="button" onClick={() => onChangeQty(idx, 1)}>
                              +
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="cart-drawer-footer">
              <div className="cart-summary-row">
                <span>{t('subtotal')}</span>
                <strong>{formatVND(subtotal)}</strong>
              </div>
              <div className="cart-summary-row small">
                <span>{t('shippingFee')}</span>
                <span className="free-ship">{t('freeShip')}</span>
              </div>
              <div className="cart-summary-row total">
                <span>{t('total')}</span>
                <strong>{formatVND(subtotal)}</strong>
              </div>
              <button
                id="checkoutBtn"
                className="btn btn-primary btn-block btn-lg"
                disabled={cart.length === 0}
                onClick={() => {
                  setFormError('');
                  setStep('checkout');
                }}
              >
                {t('proceedCheckout')}
              </button>
            </div>
          </>
        ) : (
          <form className="checkout-drawer-form" noValidate onSubmit={handleSubmitOrder}>
            <div className="checkout-scroll-body">
              {formError && (
                <div className="auth-error" role="alert">
                  {formError}
                </div>
              )}

              <div className="form-group">
                <label className="form-label" htmlFor="checkoutName">
                  {t('recipientName')} <span className="req">*</span>
                </label>
                <input
                  type="text"
                  id="checkoutName"
                  className="form-input"
                  placeholder={t('recipientNamePh')}
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="checkoutPhone">
                  {t('recipientPhone')} <span className="req">*</span>
                </label>
                <input
                  type="tel"
                  id="checkoutPhone"
                  className="form-input"
                  placeholder={t('recipientPhonePh')}
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="checkoutAddress">
                  {t('deliveryAddress')} <span className="req">*</span>
                </label>
                <textarea
                  id="checkoutAddress"
                  className="form-input form-textarea"
                  rows="2"
                  placeholder={t('deliveryAddressPh')}
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <span className="form-label">{t('paymentMethod')}</span>
                <div className="payment-methods">
                  <label className={`payment-option ${paymentMethod === 'cod' ? 'active' : ''}`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cod"
                      checked={paymentMethod === 'cod'}
                      onChange={() => setPaymentMethod('cod')}
                    />
                    <span className="payment-icon" aria-hidden="true">
                      💵
                    </span>
                    <div>
                      <strong>{t('payCod')}</strong>
                      <small>{t('payCodSub')}</small>
                    </div>
                  </label>
                  <label className={`payment-option ${paymentMethod === 'bank' ? 'active' : ''}`}>
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="bank"
                      checked={paymentMethod === 'bank'}
                      onChange={() => setPaymentMethod('bank')}
                    />
                    <span className="payment-icon" aria-hidden="true">
                      🏦
                    </span>
                    <div>
                      <strong>{t('payBank')}</strong>
                      <small>{t('payBankSub')}</small>
                    </div>
                  </label>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="checkoutNote">
                  {t('orderNote')}
                </label>
                <textarea
                  id="checkoutNote"
                  className="form-input form-textarea"
                  rows="2"
                  placeholder={t('orderNotePh')}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </div>
            </div>

            <div className="cart-drawer-footer">
              <div className="cart-summary-row total">
                <span>{t('totalPay')}</span>
                <strong>{formatVND(subtotal)}</strong>
              </div>
              <button
                type="submit"
                className="btn btn-primary btn-block btn-lg"
                disabled={checkingOut}
              >
                {checkingOut ? t('sendingOrder') : `${t('confirmOrder')} (${formatVND(subtotal)})`}
              </button>
            </div>
          </form>
        )}
      </aside>
    </>
  );
}
