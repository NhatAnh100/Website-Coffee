import React, { useEffect, useState } from 'react';
import { formatVND } from '../data/defaults.js';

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
  const [step, setStep] = useState('cart'); // 'cart' | 'checkout'
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [note, setNote] = useState('');
  const [formError, setFormError] = useState('');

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

  useEffect(() => {
    if (cart.length === 0 && step === 'checkout') {
      setStep('cart');
    }
  }, [cart.length, step]);

  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);

  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    setFormError('');

    const name = customerName.trim();
    const phone = customerPhone.trim();
    const address = deliveryAddress.trim();

    if (name.length < 2) {
      setFormError('Vui lòng nhập họ tên người nhận.');
      return;
    }
    if (!/^[\d\s.+-]{9,14}$/.test(phone)) {
      setFormError('Vui lòng nhập số điện thoại hợp lệ để shipper liên hệ.');
      return;
    }
    if (address.length < 6) {
      setFormError('Vui lòng nhập địa chỉ giao hàng chi tiết (số nhà, tên đường, phường/quận).');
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
      <aside id="cartDrawer" className={`cart-drawer ${isOpen ? 'open' : ''}`} aria-label="Giỏ hàng">
        <div className="cart-drawer-header">
          <div className="cart-drawer-title-wrap">
            {step === 'checkout' && (
              <button
                type="button"
                className="icon-btn cart-back-btn"
                aria-label="Quay lại giỏ hàng"
                onClick={() => {
                  setStep('cart');
                  setFormError('');
                }}
              >
                <svg
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  width="18"
                  height="18"
                >
                  <polyline points="15 18 9 12 15 6" />
                </svg>
              </button>
            )}
            <div>
              <h3>{step === 'checkout' ? 'Thông tin giao hàng' : 'Giỏ hàng của bạn'}</h3>
              <span>
                {step === 'checkout'
                  ? `${totalCount} ly • ${formatVND(subtotal)}`
                  : `${totalCount} sản phẩm`}
              </span>
            </div>
          </div>
          <button id="closeCartBtn" className="icon-btn" aria-label="Đóng giỏ hàng" onClick={onClose}>
            &times;
          </button>
        </div>

        {step === 'cart' ? (
          <>
            <div id="cartItemsContainer" className="cart-items">
              {cart.length === 0 ? (
                <div className="cart-empty">
                  <p>
                    Giỏ hàng đang trống.
                    <br />
                    Hãy chọn món nước yêu thích để thưởng thức nhé!
                  </p>
                </div>
              ) : (
                cart.map((item, idx) => {
                  const extras = [
                    `Size ${item.size}`,
                    item.sugar,
                    item.ice,
                    ...(item.toppings || [])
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
                            aria-label="Xóa khỏi giỏ"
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
                            <button
                              type="button"
                              aria-label="Giảm"
                              onClick={() => onChangeQty(idx, -1)}
                            >
                              −
                            </button>
                            <span>{item.qty}</span>
                            <button
                              type="button"
                              aria-label="Tăng"
                              onClick={() => onChangeQty(idx, 1)}
                            >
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
                <span>Tạm tính</span>
                <strong>{formatVND(subtotal)}</strong>
              </div>
              <div className="cart-summary-row small">
                <span>Phí giao hàng</span>
                <span className="free-ship">Miễn phí</span>
              </div>
              <div className="cart-summary-row total">
                <span>Tổng cộng</span>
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
                Tiếp tục đặt hàng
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
                  Tên người nhận <span className="req">*</span>
                </label>
                <input
                  type="text"
                  id="checkoutName"
                  className="form-input"
                  placeholder="VD: Nguyễn Minh Anh"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="checkoutPhone">
                  Số điện thoại nhận hàng <span className="req">*</span>
                </label>
                <input
                  type="tel"
                  id="checkoutPhone"
                  className="form-input"
                  placeholder="VD: 0901 234 567"
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="checkoutAddress">
                  Địa chỉ giao hàng <span className="req">*</span>
                </label>
                <textarea
                  id="checkoutAddress"
                  className="form-input form-textarea"
                  rows="2"
                  placeholder="Số nhà, tên đường, phường/xã, quận/huyện..."
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <span className="form-label">Phương thức thanh toán</span>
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
                      <strong>Tiền mặt (COD)</strong>
                      <small>Thanh toán khi nhận nước</small>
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
                      <strong>Chuyển khoản</strong>
                      <small>Quét mã QR / Chuyển ngân hàng</small>
                    </div>
                  </label>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="checkoutNote">
                  Ghi chú cho quán / shipper
                </label>
                <textarea
                  id="checkoutNote"
                  className="form-input form-textarea"
                  rows="2"
                  placeholder="VD: Giao trước 15h, gọi trước khi đến, để riêng đá..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </div>
            </div>

            <div className="cart-drawer-footer">
              <div className="cart-summary-row total">
                <span>Tổng thanh toán</span>
                <strong>{formatVND(subtotal)}</strong>
              </div>
              <button
                type="submit"
                className="btn btn-primary btn-block btn-lg"
                disabled={checkingOut}
              >
                {checkingOut ? 'Đang gửi đơn...' : `Xác nhận đặt hàng (${formatVND(subtotal)})`}
              </button>
            </div>
          </form>
        )}
      </aside>
    </>
  );
}
