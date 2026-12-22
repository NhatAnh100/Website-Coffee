import React from 'react';
import { formatVND } from '../data/defaults.js';

export default function CartDrawer({
  isOpen,
  cart,
  checkingOut,
  onClose,
  onRemoveItem,
  onChangeQty,
  onCheckout
}) {
  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);

  return (
    <>
      <div
        id="cartBackdrop"
        className={`backdrop ${isOpen ? 'show' : ''}`}
        aria-hidden={!isOpen}
        onClick={onClose}
      />
      <aside id="cartDrawer" className={`cart-drawer ${isOpen ? 'open' : ''}`} aria-label="Giỏ hàng">
        <div className="cart-drawer-header">
          <div>
            <h3>Giỏ hàng của bạn</h3>
            <span>{totalCount} sản phẩm</span>
          </div>
          <button id="closeCartBtn" className="icon-btn" aria-label="Đóng giỏ hàng" onClick={onClose}>
            &times;
          </button>
        </div>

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
                      <span className="cart-item-price">{formatVND(item.unitPrice * item.qty)}</span>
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
            disabled={cart.length === 0 || checkingOut}
            onClick={onCheckout}
          >
            {checkingOut ? 'Đang gửi đơn...' : 'Đặt hàng ngay'}
          </button>
        </div>
      </aside>
    </>
  );
}
