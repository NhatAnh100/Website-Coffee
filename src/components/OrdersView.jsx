import React, { useEffect, useMemo, useRef, useState } from 'react';
import { formatDateVi, formatVND } from '../data/defaults.js';

const STATUS_META = {
  pending: { label: 'Chờ xác nhận', cls: 'status-pending' },
  preparing: { label: 'Đang pha chế', cls: 'status-preparing' },
  completed: { label: 'Hoàn thành', cls: 'status-completed' },
  cancelled: { label: 'Đã hủy', cls: 'status-cancelled' }
};

const FILTER_TABS = [
  { id: 'all', label: 'Tất cả' },
  { id: 'pending', label: 'Chờ xác nhận' },
  { id: 'preparing', label: 'Đang pha chế' },
  { id: 'completed', label: 'Hoàn thành' },
  { id: 'cancelled', label: 'Đã hủy' }
];

function getPaymentLabel(method) {
  if (method === 'bank') return 'Chuyển khoản ngân hàng';
  return 'Tiền mặt khi nhận hàng (COD)';
}

function getDaysInMonth(year, month) {
  if (!month) return 31;
  const y = year ? Number(year) : new Date().getFullYear();
  return new Date(y, Number(month), 0).getDate();
}

export default function OrdersView({
  user,
  isAdmin,
  orders,
  loadingOrders,
  highlightOrderId,
  onOpenAuth,
  onGoMenu,
  onRefreshOrders,
  onReorder,
  onCancelOrder,
  onAdminUpdateStatus
}) {
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchText, setSearchText] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [monthFilter, setMonthFilter] = useState('');
  const [dayFilter, setDayFilter] = useState('');
  const [pageSize, setPageSize] = useState(10); // 10 | 20 | 'all'
  const [currentPage, setCurrentPage] = useState(1);
  const [busyOrderId, setBusyOrderId] = useState(null);
  const listTopRef = useRef(null);

  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  const currentDay = now.getDate();

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);

  const availableYears = useMemo(() => {
    const years = new Set([currentYear, currentYear - 1]);
    orders.forEach((o) => {
      if (o.created_at) {
        const y = new Date(o.created_at).getFullYear();
        if (!Number.isNaN(y)) years.add(y);
      }
    });
    return Array.from(years).sort((a, b) => b - a);
  }, [orders, currentYear]);

  const maxDays = getDaysInMonth(yearFilter, monthFilter);

  const dateFilteredOrders = useMemo(() => {
    return orders.filter((order) => {
      if (yearFilter || monthFilter || dayFilter) {
        const dt = new Date(order.created_at);
        if (Number.isNaN(dt.getTime())) return false;
        if (yearFilter && dt.getFullYear() !== Number(yearFilter)) return false;
        if (monthFilter && dt.getMonth() + 1 !== Number(monthFilter)) return false;
        if (dayFilter && dt.getDate() !== Number(dayFilter)) return false;
      }
      if (searchText.trim()) {
        const q = searchText.trim().toLowerCase();
        const hay = [
          `#${order.order_code}`,
          order.order_code,
          order.customer_name,
          order.customer_phone,
          order.delivery_address,
          order.items_summary,
          order.note,
          formatDateVi(order.created_at)
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [orders, yearFilter, monthFilter, dayFilter, searchText]);

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'all') return dateFilteredOrders;
    return dateFilteredOrders.filter((o) => o.status === statusFilter);
  }, [dateFilteredOrders, statusFilter]);

  const totalFiltered = filteredOrders.length;
  const totalPages =
    pageSize === 'all' ? 1 : Math.max(1, Math.ceil(totalFiltered / Number(pageSize)));
  const safePage = Math.min(currentPage, totalPages);

  useEffect(() => {
    setCurrentPage(1);
  }, [statusFilter, searchText, yearFilter, monthFilter, dayFilter, pageSize]);

  const paginatedOrders = useMemo(() => {
    if (pageSize === 'all') return filteredOrders;
    const size = Number(pageSize);
    const start = (safePage - 1) * size;
    return filteredOrders.slice(start, start + size);
  }, [filteredOrders, pageSize, safePage]);

  const rangeStart = totalFiltered === 0 ? 0 : pageSize === 'all' ? 1 : (safePage - 1) * Number(pageSize) + 1;
  const rangeEnd =
    totalFiltered === 0
      ? 0
      : pageSize === 'all'
        ? totalFiltered
        : Math.min(safePage * Number(pageSize), totalFiltered);

  const pageNumbers = useMemo(() => {
    if (totalPages <= 7) {
      return Array.from({ length: totalPages }, (_, i) => i + 1);
    }
    const pages = [1];
    if (safePage > 3) pages.push('...');
    for (let p = Math.max(2, safePage - 1); p <= Math.min(totalPages - 1, safePage + 1); p += 1) {
      pages.push(p);
    }
    if (safePage < totalPages - 2) pages.push('...');
    pages.push(totalPages);
    return pages;
  }, [totalPages, safePage]);

  const goToPage = (page) => {
    const target = Math.max(1, Math.min(totalPages, page));
    setCurrentPage(target);
    listTopRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const adminStats = useMemo(() => {
    const pendingCount = dateFilteredOrders.filter((o) => o.status === 'pending').length;
    const preparingCount = dateFilteredOrders.filter((o) => o.status === 'preparing').length;
    const revenue = dateFilteredOrders
      .filter((o) => o.status !== 'cancelled')
      .reduce((sum, o) => sum + (Number(o.total_price) || 0), 0);
    return { total: dateFilteredOrders.length, pendingCount, preparingCount, revenue };
  }, [dateFilteredOrders]);

  const activeTimeLabel = useMemo(() => {
    if (dayFilter && monthFilter && yearFilter) {
      return `${String(dayFilter).padStart(2, '0')}/${String(monthFilter).padStart(2, '0')}/${yearFilter}`;
    }
    if (monthFilter && yearFilter) return `Tháng ${monthFilter}/${yearFilter}`;
    if (yearFilter) return `Năm ${yearFilter}`;
    if (monthFilter && dayFilter) {
      return `${String(dayFilter).padStart(2, '0')}/${String(monthFilter).padStart(2, '0')}`;
    }
    if (monthFilter) return `Tháng ${monthFilter}`;
    if (dayFilter) return `Ngày ${dayFilter}`;
    return '';
  }, [yearFilter, monthFilter, dayFilter]);

  const activeQuickPreset = useMemo(() => {
    if (!yearFilter && !monthFilter && !dayFilter) return 'all';
    if (
      Number(yearFilter) === currentYear &&
      Number(monthFilter) === currentMonth &&
      Number(dayFilter) === currentDay
    ) {
      return 'today';
    }
    if (
      Number(yearFilter) === yesterday.getFullYear() &&
      Number(monthFilter) === yesterday.getMonth() + 1 &&
      Number(dayFilter) === yesterday.getDate()
    ) {
      return 'yesterday';
    }
    if (Number(yearFilter) === currentYear && Number(monthFilter) === currentMonth && !dayFilter) {
      return 'this-month';
    }
    if (Number(yearFilter) === currentYear && !monthFilter && !dayFilter) {
      return 'this-year';
    }
    return '';
  }, [yearFilter, monthFilter, dayFilter, currentYear, currentMonth, currentDay, yesterday]);

  const hasActiveFilters = Boolean(
    statusFilter !== 'all' || searchText.trim() || yearFilter || monthFilter || dayFilter
  );

  const applyQuickTime = (preset) => {
    if (preset === 'all') {
      setYearFilter('');
      setMonthFilter('');
      setDayFilter('');
    } else if (preset === 'today') {
      setYearFilter(String(currentYear));
      setMonthFilter(String(currentMonth));
      setDayFilter(String(currentDay));
    } else if (preset === 'yesterday') {
      setYearFilter(String(yesterday.getFullYear()));
      setMonthFilter(String(yesterday.getMonth() + 1));
      setDayFilter(String(yesterday.getDate()));
    } else if (preset === 'this-month') {
      setYearFilter(String(currentYear));
      setMonthFilter(String(currentMonth));
      setDayFilter('');
    } else if (preset === 'this-year') {
      setYearFilter(String(currentYear));
      setMonthFilter('');
      setDayFilter('');
    }
  };

  const resetAllFilters = () => {
    setStatusFilter('all');
    setSearchText('');
    setYearFilter('');
    setMonthFilter('');
    setDayFilter('');
  };

  const handleMonthChange = (val) => {
    setMonthFilter(val);
    const nextMax = getDaysInMonth(yearFilter, val);
    if (dayFilter && Number(dayFilter) > nextMax) {
      setDayFilter('');
    }
  };

  const handleYearChange = (val) => {
    setYearFilter(val);
    const nextMax = getDaysInMonth(val, monthFilter);
    if (dayFilter && Number(dayFilter) > nextMax) {
      setDayFilter('');
    }
  };

  const handleCancelClick = async (order) => {
    if (!window.confirm(`Bạn có chắc muốn hủy Đơn #${order.order_code} không?`)) return;
    setBusyOrderId(order.id);
    try {
      await onCancelOrder(order.id, order.order_code);
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleStatusChange = async (order, nextStatus) => {
    if (!onAdminUpdateStatus || order.status === nextStatus) return;
    const meta = STATUS_META[nextStatus] || STATUS_META.pending;
    setBusyOrderId(order.id);
    try {
      await onAdminUpdateStatus(order.id, order.order_code, nextStatus, meta.label);
    } finally {
      setBusyOrderId(null);
    }
  };

  return (
    <div id="ordersView" className="orders-view">
      <div className="orders-container">
        <section className="orders-page-head">
          <div>
            <div className="orders-kicker-row">
              <span className="section-kicker">
                {isAdmin ? 'Bảng quản trị chủ quán' : 'Theo dõi & Chi tiết giao hàng'}
              </span>
              {isAdmin && <span className="admin-role-badge">👑 Admin</span>}
            </div>
            <h1 className="orders-page-title">
              {isAdmin ? 'Quản lý tất cả đơn hàng' : 'Danh sách đơn hàng'}
            </h1>
            <p className="orders-page-sub">
              {isAdmin
                ? 'Xem tất cả đơn đặt nước từ khách hàng, duyệt xác nhận pha chế, hoàn thành đơn và theo dõi doanh thu.'
                : 'Xem địa chỉ giao hàng, số điện thoại, trạng thái và chi tiết từng ly nước bạn đã đặt.'}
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
            {isAdmin && (
              <section className="admin-stats-grid" aria-label="Thống kê đơn hàng">
                <div className="admin-stat-card">
                  <span>{activeTimeLabel ? `Đơn hàng (${activeTimeLabel})` : 'Tổng đơn hàng'}</span>
                  <strong>{adminStats.total}</strong>
                </div>
                <div className={`admin-stat-card ${adminStats.pendingCount > 0 ? 'is-alert' : ''}`}>
                  <span>Chờ xác nhận</span>
                  <strong>{adminStats.pendingCount}</strong>
                </div>
                <div className="admin-stat-card">
                  <span>Đang pha chế</span>
                  <strong>{adminStats.preparingCount}</strong>
                </div>
                <div className="admin-stat-card is-revenue">
                  <span>
                    {activeTimeLabel ? `Doanh thu (${activeTimeLabel})` : 'Doanh thu (không tính hủy)'}
                  </span>
                  <strong>{formatVND(adminStats.revenue)}</strong>
                </div>
              </section>
            )}

            {/* Redesigned Unified Filter & Date Search Panel */}
            <section ref={listTopRef} className="orders-filter-panel" aria-label="Bộ lọc và tìm kiếm đơn hàng">
              {/* Row 1: Search + Year / Month / Day Selects */}
              <div className="orders-filter-row-main">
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
                    placeholder="Tìm mã đơn (#0001), tên khách, SĐT, địa chỉ, tên món..."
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

                <div className="orders-date-selects" aria-label="Lọc theo năm, tháng, ngày">
                  <select
                    className="orders-date-select"
                    aria-label="Lọc theo năm"
                    value={yearFilter}
                    onChange={(e) => handleYearChange(e.target.value)}
                  >
                    <option value="">Tất cả năm</option>
                    {availableYears.map((y) => (
                      <option key={y} value={String(y)}>
                        Năm {y}
                      </option>
                    ))}
                  </select>

                  <select
                    className="orders-date-select"
                    aria-label="Lọc theo tháng"
                    value={monthFilter}
                    onChange={(e) => handleMonthChange(e.target.value)}
                  >
                    <option value="">Tất cả tháng</option>
                    {Array.from({ length: 12 }, (_, idx) => idx + 1).map((m) => (
                      <option key={m} value={String(m)}>
                        Tháng {m}
                      </option>
                    ))}
                  </select>

                  <select
                    className="orders-date-select"
                    aria-label="Lọc theo ngày"
                    value={dayFilter}
                    onChange={(e) => setDayFilter(e.target.value)}
                  >
                    <option value="">Tất cả ngày</option>
                    {Array.from({ length: maxDays }, (_, idx) => idx + 1).map((d) => (
                      <option key={d} value={String(d)}>
                        Ngày {String(d).padStart(2, '0')}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Row 2: Quick Time Presets */}
              <div className="orders-quick-time-row">
                <span className="orders-quick-label">📅 Lọc nhanh:</span>
                <div className="orders-quick-chips">
                  {[
                    { id: 'all', label: 'Tất cả thời gian' },
                    { id: 'today', label: 'Hôm nay' },
                    { id: 'yesterday', label: 'Hôm qua' },
                    { id: 'this-month', label: 'Tháng này' },
                    { id: 'this-year', label: 'Năm nay' }
                  ].map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      className={`orders-time-chip ${activeQuickPreset === item.id ? 'active' : ''}`}
                      onClick={() => applyQuickTime(item.id)}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="orders-filter-divider" />

              {/* Row 3: Status Tabs + Result Count & Clear Button */}
              <div className="orders-status-row">
                <div className="orders-filter-tabs" role="tablist" aria-label="Lọc theo trạng thái">
                  {FILTER_TABS.map((tab) => {
                    const count =
                      tab.id === 'all'
                        ? dateFilteredOrders.length
                        : dateFilteredOrders.filter((o) => o.status === tab.id).length;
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

                <div className="orders-filter-meta">
                  <span className="orders-result-label">
                    Hiển thị <strong>{rangeStart}–{rangeEnd}</strong> / {totalFiltered} đơn
                  </span>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      className="orders-reset-btn"
                      onClick={resetAllFilters}
                    >
                      Xóa bộ lọc
                    </button>
                  )}
                </div>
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
                    : 'Thử đổi ngày/tháng/năm, trạng thái hoặc từ khóa tìm kiếm.'}
                </p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    if (orders.length === 0) {
                      onGoMenu();
                    } else {
                      resetAllFilters();
                    }
                  }}
                >
                  {orders.length === 0 ? 'Xem thực đơn ngay' : 'Hiện tất cả đơn hàng'}
                </button>
              </div>
            ) : (
              <section className="orders-list" aria-live="polite">
                {paginatedOrders.map((order) => {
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
                          {isAdmin ? (
                            <>
                              {order.status === 'pending' && (
                                <button
                                  type="button"
                                  className="btn btn-primary btn-sm"
                                  disabled={busyOrderId === order.id}
                                  onClick={() => handleStatusChange(order, 'preparing')}
                                >
                                  ✓ Xác nhận &amp; Pha chế
                                </button>
                              )}
                              {order.status === 'preparing' && (
                                <button
                                  type="button"
                                  className="btn btn-matcha btn-sm"
                                  disabled={busyOrderId === order.id}
                                  onClick={() => handleStatusChange(order, 'completed')}
                                >
                                  ✓ Hoàn thành đơn
                                </button>
                              )}
                              <select
                                className="admin-status-select"
                                aria-label={`Đổi trạng thái Đơn #${order.order_code}`}
                                value={order.status}
                                disabled={busyOrderId === order.id}
                                onChange={(e) => handleStatusChange(order, e.target.value)}
                              >
                                <option value="pending">Chờ xác nhận</option>
                                <option value="preparing">Đang pha chế</option>
                                <option value="completed">Hoàn thành</option>
                                <option value="cancelled">Đã hủy</option>
                              </select>
                            </>
                          ) : (
                            <>
                              {order.status === 'pending' && (
                                <button
                                  type="button"
                                  className="btn btn-danger-ghost btn-sm"
                                  disabled={busyOrderId === order.id}
                                  onClick={() => handleCancelClick(order)}
                                >
                                  {busyOrderId === order.id ? 'Đang hủy...' : 'Hủy đơn'}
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
                            </>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </section>
            )}

            {totalFiltered > 0 && (
              <nav className="orders-pagination" aria-label="Phân trang danh sách đơn hàng">
                <div className="orders-pagination-left">
                  <span className="orders-page-info">
                    Đang xem <strong>{rangeStart}–{rangeEnd}</strong> trong{' '}
                    <strong>{totalFiltered}</strong> đơn
                  </span>
                  <div className="orders-pagesize-group" role="group" aria-label="Số đơn mỗi trang">
                    <span className="orders-pagesize-label">Mỗi trang:</span>
                    {[
                      { value: 10, label: '10' },
                      { value: 20, label: '20' },
                      { value: 'all', label: 'Tất cả' }
                    ].map((opt) => (
                      <button
                        key={String(opt.value)}
                        type="button"
                        className={`orders-pagesize-btn ${pageSize === opt.value ? 'active' : ''}`}
                        onClick={() => setPageSize(opt.value)}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {pageSize !== 'all' && totalPages > 1 && (
                  <div className="orders-page-controls">
                    <button
                      type="button"
                      className="orders-page-btn"
                      disabled={safePage <= 1}
                      onClick={() => goToPage(safePage - 1)}
                    >
                      ‹ Trước
                    </button>

                    {pageNumbers.map((item, idx) =>
                      item === '...' ? (
                        <span key={`ellipsis-${idx}`} className="orders-page-ellipsis">
                          …
                        </span>
                      ) : (
                        <button
                          key={item}
                          type="button"
                          className={`orders-page-num ${safePage === item ? 'active' : ''}`}
                          aria-current={safePage === item ? 'page' : undefined}
                          onClick={() => goToPage(item)}
                        >
                          {item}
                        </button>
                      )
                    )}

                    <button
                      type="button"
                      className="orders-page-btn"
                      disabled={safePage >= totalPages}
                      onClick={() => goToPage(safePage + 1)}
                    >
                      Sau ›
                    </button>
                  </div>
                )}
              </nav>
            )}
          </>
        )}
      </div>
    </div>
  );
}
