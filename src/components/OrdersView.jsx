import React, { useMemo, useState } from 'react';
import { formatDateVi, formatVND } from '../data/defaults.js';

const STATUS_META = {
  pending: { label: 'Chờ xác nhận', cls: 'status-pending' },
  preparing: { label: 'Đang pha chế', cls: 'status-preparing' },
  delivering: { label: 'Đang giao hàng', cls: 'status-delivering' },
  completed: { label: 'Hoàn thành', cls: 'status-completed' },
  cancelled: { label: 'Đã hủy', cls: 'status-cancelled' }
};

const FILTER_TABS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'pending', label: 'Chờ xác nhận' },
  { id: 'preparing', label: 'Đang pha chế' },
  { id: 'delivering', label: 'Đang giao' },
  { id: 'completed', label: 'Hoàn thành' },
  { id: 'cancelled', label: 'Đã hủy' }
];

function getPaymentLabel(method) {
  if (method === 'bank') return 'Chuyển khoản ngân hàng';
  return 'Tiền mặt khi nhận hàng (COD)';
}

export default function OrdersView({
  user,
  orders,
  loadingOrders,
  highlightOrderId,
  onOpenAuth,
  onGoMenu,
  onRefreshOrders,
  onReorder,
  onCancelOrder
}) {
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchText, setSearchText] = useState('');
  const [cancellingId, setCancellingId] = useState(null);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      if (statusFilter !== 'all' && order.status !== statusFilter) return false;
      if (searchText.trim()) {
        const q = searchText.trim().toLowerCase();
        const hay = [
          `#${order.order_code}`,
          order.order_code,
          order.customer_name,
          order.customer_phone,
          order.delivery_address,
          order.items_summary,
          order.note
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, statusFilter, searchText]);

  const handleCancelClick = async (order) => {
    if (!window.confirm(`Bạn có chắc muốn hủy Đơn #${order.order_code} không?`)) return;
    setCancellingId(order.id);
    try {
      await onCancelOrder(order.id, order.order_code);
    } finally {
      setCancellingId(null);
    }
  };

  return (
    <div id="ordersView" className="orders-view">
      <div className="orders-container">
        <section className="orders-page-head">
          <div>
            <span className="section-kicker">Theo dõi &amp; Chi tiết giao hàng</span>
            <h1 className="orders-page-title">Danh sách đơn hàng</h1>
            <p className="orders-page-sub">
              Xem địa chỉ giao hàng, số điện thoại, trạng thái và chi tiết từng ly nước bạn đã đặt.
            </p>
          </div>
          <div className="orders-head-actions">
            {user && (
              <button
                type="button"
                className="btn btn-outline"
                disabled={loadingOrders}
                onClick={onRefreshOrders}
              >
                {loadingOrders ? 'Đang tải...' : 'Làm mới'}
              </button>
            )}
            <button type="button" className="btn btn-primary" onClick={onGoMenu}>
              + Đặt thêm nước
            </button>
          </div>
        </section>

        {!user ? (
          <section className="orders-guest-card">
            <div className="orders-guest-icon" aria-hidden="true">
              🧾
            </div>
            <h2>Đăng nhập để xem danh sách đơn hàng của bạn</h2>
            <p>
              Toàn bộ đơn hàng, địa chỉ giao hàng và trạng thái pha chế sẽ được đồng bộ tự động trên
              mọi điện thoại và máy tính.
            </p>
            <div className="orders-guest-actions">
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => onOpenAuth('login')}
              >
                Đăng nhập ngay
              </button>
              <button
                type="button"
                className="btn btn-outline btn-lg"
                onClick={() => onOpenAuth('register')}
              >
                Tạo tài khoản mới
              </button>
            </div>
          </section>
        ) : (
          <>
            <section className="orders-toolbar">
              <div className="orders-filter-tabs" role="tablist" aria-label="Lọc theo trạng thái">
                {FILTER_TABS.map((tab) => {
                  const count =
                    tab.id === 'all'
                      ? orders.length
                      : orders.filter((o) => o.status === tab.id).length;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={statusFilter === tab.id}
                      className={`orders-filter-chip ${statusFilter === tab.id ? 'active' : ''}`}
                      onClick={() => setStatusFilter(tab.id)}
                    >
                      <span>{tab.label}</span>
                      <span className="orders-chip-count">{count}</span>
                    </button>
                  );
                })}
              </div>

              <div className="orders-search-box">
                <svg
                  className="search-icon"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                >
                  <circle cx="11" cy="11" r="7" />
                  <path d="M20 20l-3.5-3.5" />
                </svg>
                <input
                  type="text"
                  placeholder="Tìm mã đơn (#0001), địa chỉ, tên món..."
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                />
                {searchText && (
                  <button
                    type="button"
                    className="clear-search"
                    aria-label="Xóa tìm kiếm"
                    onClick={() => setSearchText('')}
                  >
                    &times;
                  </button>
                )}
              </div>
            </section>

            {loadingOrders && orders.length === 0 ? (
              <div className="orders-empty-card">
                <p>Đang tải danh sách đơn hàng từ hệ thống...</p>
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="orders-empty-card">
                <div className="orders-guest-icon" aria-hidden="true">
                  🧋
                </div>
                <h3>
                  {orders.length === 0
                    ? 'Bạn chưa có đơn hàng nào'
                    : 'Không tìm thấy đơn hàng phù hợp'}
                </h3>
                <p>
                  {orders.length === 0
                    ? 'Hãy chọn món nước yêu thích từ thực đơn để đặt đơn đầu tiên nhé!'
                    : 'Thử đổi bộ lọc trạng thái hoặc từ khóa tìm kiếm.'}
                </p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    if (orders.length === 0) {
                      onGoMenu();
                    } else {
                      setStatusFilter('all');
                      setSearchText('');
                    }
                  }}
                >
                  {orders.length === 0 ? 'Xem thực đơn ngay' : 'Hiện tất cả đơn hàng'}
                </button>
              </div>
            ) : (
              <section className="orders-list" aria-live="polite">
                {filteredOrders.map((order) => {
                  const statusInfo = STATUS_META[order.status] || STATUS_META.pending;
                  const items = Array.isArray(order.items) ? order.items : [];
                  const isHighlighted = highlightOrderId && highlightOrderId === order.id;

                  return (
                    <article
                      key={order.id}
                      className={`order-card ${isHighlighted ? 'is-highlighted' : ''}`}
                    >
                      <div className="order-card-head">
                        <div className="order-card-head-left">
                          <span className="order-code-badge">Đơn #{order.order_code}</span>
                          <span className={`order-status-pill ${statusInfo.cls}`}>
                            {statusInfo.label}
                          </span>
                          <span className="order-time-text">{formatDateVi(order.created_at)}</span>
                        </div>
                        <div className="order-card-total">
                          <span>Tổng cộng ({order.total_items} ly)</span>
                          <strong>{formatVND(order.total_price)}</strong>
                        </div>
                      </div>

                      <div className="order-card-grid">
                        <div className="order-delivery-box">
                          <h4>Thông tin giao hàng</h4>
                          <div className="order-info-rows">
                            <div className="order-info-row">
                              <span className="order-info-icon" aria-hidden="true">
                                👤
                              </span>
                              <div>
                                <small>Người nhận</small>
                                <strong>{order.customer_name || 'Khách lẻ'}</strong>
                              </div>
                            </div>

                            <div className="order-info-row">
                              <span className="order-info-icon" aria-hidden="true">
                                📞
                              </span>
                              <div>
                                <small>Số điện thoại</small>
                                <strong>{order.customer_phone || 'Chưa cập nhật'}</strong>
                              </div>
                            </div>

                            <div className="order-info-row">
                              <span className="order-info-icon" aria-hidden="true">
                                📍
                              </span>
                              <div>
                                <small>Địa chỉ giao hàng</small>
                                <strong>
                                  {order.delivery_address || 'Nhận tại quán / Chưa nhập địa chỉ'}
                                </strong>
                              </div>
                            </div>

                            <div className="order-info-row">
                              <span className="order-info-icon" aria-hidden="true">
                                💳
                              </span>
                              <div>
                                <small>Thanh toán</small>
                                <strong>{getPaymentLabel(order.payment_method)}</strong>
                              </div>
                            </div>

                            {order.note && (
                              <div className="order-info-row">
                                <span className="order-info-icon" aria-hidden="true">
                                  📝
                                </span>
                                <div>
                                  <small>Ghi chú</small>
                                  <strong>{order.note}</strong>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="order-items-box">
                          <h4>Chi tiết món nước ({order.total_items} ly)</h4>
                          {items.length > 0 ? (
                            <div className="order-items-detail-list">
                              {items.map((item, idx) => {
                                const opts = [
                                  `Size ${item.size || 'M'}`,
                                  item.sugar,
                                  item.ice,
                                  ...(Array.isArray(item.toppings) ? item.toppings : [])
                                ]
                                  .filter(Boolean)
                                  .join(' • ');
                                return (
                                  <div key={`${order.id}-${idx}`} className="order-detail-item">
                                    <img
                                      src={item.image || 'assets/brown-sugar-boba.jpg'}
                                      alt={item.name}
                                      onError={(e) => {
                                        e.currentTarget.src = 'assets/brown-sugar-boba.jpg';
                                      }}
                                    />
                                    <div className="order-detail-item-info">
                                      <strong>
                                        {item.qty}x {item.name}
                                      </strong>
                                      <span>{opts}</span>
                                    </div>
                                    <span className="order-detail-item-price">
                                      {formatVND((item.unitPrice || 0) * (item.qty || 1))}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                          ) : (
                            <p className="order-summary-fallback">{order.items_summary}</p>
                          )}
                        </div>
                      </div>

                      <div className="order-card-footer">
                        <div className="order-shop-origin">
                          <span>🏪 Giao từ: Hà Phương Tea • 128 Nguyễn Huệ, Quận 1, TP.HCM</span>
                        </div>
                        <div className="order-card-actions">
                          {order.status === 'pending' && (
                            <button
                              type="button"
                              className="btn btn-danger-ghost btn-sm"
                              disabled={cancellingId === order.id}
                              onClick={() => handleCancelClick(order)}
                            >
                              {cancellingId === order.id ? 'Đang hủy...' : 'Hủy đơn'}
                            </button>
                          )}
                          {items.length > 0 && (
                            <button
                              type="button"
                              className="btn btn-soft btn-sm"
                              onClick={() => onReorder(items, order.order_code)}
                            >
                              Đặt lại đơn này
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </section>
            )}
          </>
        )}
      </div>
    </div>
  );
}
