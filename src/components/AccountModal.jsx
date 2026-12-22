import React from 'react';
import { formatDateVi, formatVND, getUserInitial } from '../data/defaults.js';

export default function AccountModal({
  isOpen,
  user,
  profile,
  orders,
  loadingOrders,
  onClose,
  onLogout
}) {
  if (!isOpen || !user) return null;

  const displayName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.email?.split('@')[0] ||
    'Khách hàng';
  const contact = profile?.email || user?.email || '';
  const phone = profile?.phone || user?.user_metadata?.phone || '';
  const joinedAt = profile?.created_at || user?.created_at;

  return (
    <div
      id="accountModal"
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="accountModalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-dialog modal-sm">
        <div className="modal-header">
          <div>
            <h3 id="accountModalTitle" className="modal-title">
              Tài khoản của tôi
            </h3>
            <p className="modal-subtitle">Đồng bộ trực tiếp với Supabase</p>
          </div>
          <button className="icon-btn modal-close" aria-label="Đóng" onClick={onClose}>
            &times;
          </button>
        </div>

        <div className="modal-body">
          <div className="account-profile-card">
            <div className="account-avatar-lg">{getUserInitial(displayName)}</div>
            <div className="account-profile-info">
              <strong>{displayName}</strong>
              <span>{contact}</span>
              {phone && <span>SĐT: {phone}</span>}
              <small>
                {joinedAt ? `Tham gia: ${formatDateVi(joinedAt)}` : 'Thành viên Hà Phương Tea'}
              </small>
            </div>
          </div>

          <div className="account-orders-section">
            <div className="account-orders-head">
              <span className="option-title">Lịch sử đơn hàng</span>
              <span className="account-order-count">{orders.length} đơn</span>
            </div>

            <div className="account-orders-list">
              {loadingOrders ? (
                <div className="account-orders-empty">Đang tải lịch sử đơn hàng...</div>
              ) : orders.length === 0 ? (
                <div className="account-orders-empty">
                  Bạn chưa có đơn hàng nào. Hãy chọn món nước yêu thích ngay nhé!
                </div>
              ) : (
                orders.map((order) => (
                  <div key={order.id} className="account-order-item">
                    <div className="account-order-top">
                      <strong>
                        Đơn #{order.order_code} • {order.total_items} ly
                      </strong>
                      <span className="account-order-price">{formatVND(order.total_price)}</span>
                    </div>
                    <div className="account-order-meta">{order.items_summary}</div>
                    <div className="account-order-meta">{formatDateVi(order.created_at)}</div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="modal-footer account-modal-footer">
            <button type="button" className="btn btn-danger-ghost btn-block" onClick={onLogout}>
              Đăng xuất
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
