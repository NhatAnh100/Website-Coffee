/**
 * TRANG DANH SÁCH & QUẢN LÝ ĐƠN HÀNG (ORDERSVIEW.JSX)
 * - Với Khách hàng: xem các đơn đã đặt, tiến độ đơn hàng, hủy đơn (kèm lý do) khi đang chờ xác nhận, hoặc đặt lại đơn cũ
 * - Với Admin: xem 4 thẻ thống kê màu đặc trưng (Tổng đơn, Chờ xác nhận, Đang pha chế, Doanh thu), lọc theo Năm/Tháng/Ngày,
 *   lọc theo trạng thái, duyệt đơn / đổi trạng thái và ghi lý do hủy đơn
 * - Hỗ trợ phân trang gọn gàng (10 đơn, 20 đơn hoặc Tất cả)
 */
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { formatDateVi, formatVND } from '../data/defaults.js';
import { useLanguage } from '../i18n/translations.js';

// Tính số ngày tối đa trong 1 tháng (28/29/30/31) cho bộ lọc Ngày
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
  const { lang, t, localizeOption } = useLanguage();
  const [statusFilter, setStatusFilter] = useState('all');
  const [searchText, setSearchText] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [monthFilter, setMonthFilter] = useState('');
  const [dayFilter, setDayFilter] = useState('');
  const [pageSize, setPageSize] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);
  const [busyOrderId, setBusyOrderId] = useState(null);
  const [cancelModalOrder, setCancelModalOrder] = useState(null);
  const [cancelModalMode, setCancelModalMode] = useState('cancel'); // 'cancel' | 'edit'
  const [cancelReasonText, setCancelReasonText] = useState('');
  const [cancelReasonErr, setCancelReasonErr] = useState('');
  const listTopRef = useRef(null);

  // Cấu hình nhãn, màu sắc, biểu tượng và câu thông báo trạng thái cho từng loại trạng thái đơn
  const STATUS_META = {
    pending: {
      label: t('statusPending'),
      cls: 'status-pending',
      icon: '⏳',
      message: t('statusMsgPending')
    },
    preparing: {
      label: t('statusPreparing'),
      cls: 'status-preparing',
      icon: '🧋',
      message: t('statusMsgPreparing')
    },
    completed: {
      label: t('statusCompleted'),
      cls: 'status-completed',
      icon: '✅',
      message: t('statusMsgCompleted')
    },
    cancelled: {
      label: t('statusCancelled'),
      cls: 'status-cancelled',
      icon: '❌',
      message: t('statusMsgCancelled')
    }
  };

  // Danh sách gợi ý nhanh lý do hủy đơn (riêng cho Admin và riêng cho Khách hàng)
  const CANCEL_PRESETS = isAdmin
    ? lang === 'en'
      ? [
          'Out of ingredients / item unavailable',
          'Store is currently overloaded',
          'Unable to reach customer by phone',
          'Delivery address is out of service area',
          'Customer requested cancellation'
        ]
      : [
          'Hết nguyên liệu / hết món',
          'Quán đang quá tải đơn hàng',
          'Không liên hệ được khách hàng',
          'Địa chỉ giao hàng ngoài phạm vi',
          'Khách yêu cầu hủy đơn'
        ]
    : lang === 'en'
      ? [
          'Want to change drink / size / toppings',
          'Entered wrong address or phone number',
          'Ordered wrong quantity',
          'No longer need this order'
        ]
      : [
          'Muốn đổi món / đổi size / topping',
          'Nhập nhầm địa chỉ hoặc số điện thoại',
          'Đặt nhầm số lượng ly',
          'Không còn nhu cầu đặt nữa'
        ];

  const FILTER_TABS = [
    { id: 'all', label: t('statusAll') },
    { id: 'pending', label: t('statusPending') },
    { id: 'preparing', label: t('statusPreparing') },
    { id: 'completed', label: t('statusCompleted') },
    { id: 'cancelled', label: t('statusCancelled') }
  ];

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

  // Bước lọc 1: lọc đơn hàng theo Năm / Tháng / Ngày và từ khóa tìm kiếm (mã đơn, SĐT, địa chỉ, lý do hủy...)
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
          order.cancel_reason,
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

  const rangeStart =
    totalFiltered === 0 ? 0 : pageSize === 'all' ? 1 : (safePage - 1) * Number(pageSize) + 1;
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
    if (monthFilter && yearFilter) return `${monthFilter}/${yearFilter}`;
    if (yearFilter) return `${t('yearPrefix')} ${yearFilter}`;
    if (monthFilter && dayFilter) {
      return `${String(dayFilter).padStart(2, '0')}/${String(monthFilter).padStart(2, '0')}`;
    }
    if (monthFilter) return `${t('monthPrefix')} ${monthFilter}`;
    if (dayFilter) return `${t('dayPrefix')} ${dayFilter}`;
    return '';
  }, [yearFilter, monthFilter, dayFilter, lang]);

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
    if (dayFilter && Number(dayFilter) > nextMax) setDayFilter('');
  };

  const handleYearChange = (val) => {
    setYearFilter(val);
    const nextMax = getDaysInMonth(val, monthFilter);
    if (dayFilter && Number(dayFilter) > nextMax) setDayFilter('');
  };

  // Mở hộp thoại nhập/sửa lý do hủy đơn
  const openCancelModal = (order, mode = 'cancel') => {
    setCancelModalOrder(order);
    setCancelModalMode(mode);
    setCancelReasonText(order?.cancel_reason || '');
    setCancelReasonErr('');
  };

  const closeCancelModal = () => {
    setCancelModalOrder(null);
    setCancelReasonText('');
    setCancelReasonErr('');
  };

  // Xác nhận gửi lý do hủy đơn lên Supabase (bắt buộc tối thiểu 3 ký tự)
  const handleConfirmCancelSubmit = async (e) => {
    e.preventDefault();
    if (!cancelModalOrder) return;
    const cleanReason = cancelReasonText.trim();
    if (cleanReason.length < 3) {
      setCancelReasonErr(t('cancelReasonRequired'));
      return;
    }

    const target = cancelModalOrder;
    setBusyOrderId(target.id);
    try {
      if (isAdmin && onAdminUpdateStatus) {
        await onAdminUpdateStatus(
          target.id,
          target.order_code,
          'cancelled',
          STATUS_META.cancelled.label,
          cleanReason
        );
      } else if (onCancelOrder) {
        await onCancelOrder(target.id, target.order_code, cleanReason);
      }
      closeCancelModal();
    } finally {
      setBusyOrderId(null);
    }
  };

  // Xử lý khi Admin đổi trạng thái đơn (nếu chọn "Đã hủy" sẽ mở hộp thoại bắt buộc nhập lý do)
  const handleStatusChange = async (order, nextStatus) => {
    if (!onAdminUpdateStatus || order.status === nextStatus) return;
    if (nextStatus === 'cancelled') {
      openCancelModal(order, 'cancel');
      return;
    }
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
                {isAdmin ? t('ordersAdminKicker') : t('ordersUserKicker')}
              </span>
              {isAdmin && <span className="admin-role-badge">👑 Admin</span>}
            </div>
            <h1 className="orders-page-title">
              {isAdmin ? t('ordersAdminTitle') : t('ordersUserTitle')}
            </h1>
            <p className="orders-page-sub">
              {isAdmin ? t('ordersAdminSub') : t('ordersUserSub')}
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
                {loadingOrders ? t('loadingText') : t('refreshBtn')}
              </button>
            )}
            <button type="button" className="btn btn-primary" onClick={onGoMenu}>
              {t('addMoreDrinksBtn')}
            </button>
          </div>
        </section>

        {!user ? (
          <section className="orders-guest-card">
            <div className="orders-guest-icon" aria-hidden="true">
              🧾
            </div>
            <h2>{t('ordersGuestTitle')}</h2>
            <p>{t('ordersGuestSub')}</p>
            <div className="orders-guest-actions">
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => onOpenAuth('login')}
              >
                {t('loginNowBtn')}
              </button>
              <button
                type="button"
                className="btn btn-outline btn-lg"
                onClick={() => onOpenAuth('register')}
              >
                {t('createAccountBtn')}
              </button>
            </div>
          </section>
        ) : (
          <>
            {/* 1. BỐN THẺ THỐNG KÊ MÀU ĐẶC TRƯNG (CHỈ HIỂN THỊ VỚI ADMIN) */}
            {isAdmin && (
              <section className="admin-stats-grid" aria-label="Order statistics">
                <div className="admin-stat-card is-total">
                  <div className="admin-stat-top">
                    <span>
                      {activeTimeLabel ? `${t('statOrdersRange')} (${activeTimeLabel})` : t('statTotalOrders')}
                    </span>
                    <em className="admin-stat-icon" aria-hidden="true">🧾</em>
                  </div>
                  <strong>{adminStats.total}</strong>
                </div>
                <div className={`admin-stat-card is-pending ${adminStats.pendingCount > 0 ? 'is-alert' : ''}`}>
                  <div className="admin-stat-top">
                    <span>{t('statPending')}</span>
                    <em className="admin-stat-icon" aria-hidden="true">⏳</em>
                  </div>
                  <strong>{adminStats.pendingCount}</strong>
                </div>
                <div className="admin-stat-card is-preparing">
                  <div className="admin-stat-top">
                    <span>{t('statPreparing')}</span>
                    <em className="admin-stat-icon" aria-hidden="true">🧋</em>
                  </div>
                  <strong>{adminStats.preparingCount}</strong>
                </div>
                <div className="admin-stat-card is-revenue">
                  <div className="admin-stat-top">
                    <span>
                      {activeTimeLabel ? `${t('statRevenueRange')} (${activeTimeLabel})` : t('statRevenue')}
                    </span>
                    <em className="admin-stat-icon" aria-hidden="true">💰</em>
                  </div>
                  <strong>{formatVND(adminStats.revenue)}</strong>
                </div>
              </section>
            )}

            {/* 2. KHUNG TÌM KIẾM, LỌC THEO NĂM/THÁNG/NGÀY VÀ CÁC TAB TRẠNG THÁI */}
            <section ref={listTopRef} className="orders-filter-panel">
              <div className="orders-filter-row-main">
                <div className="orders-search-box">
                  <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <circle cx="11" cy="11" r="7" />
                    <path d="M20 20l-3.5-3.5" />
                  </svg>
                  <input
                    type="text"
                    placeholder={t('ordersSearchPh')}
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                  />
                  {searchText && (
                    <button
                      type="button"
                      className="clear-search"
                      aria-label="Clear"
                      onClick={() => setSearchText('')}
                    >
                      &times;
                    </button>
                  )}
                </div>

                <div className="orders-date-selects">
                  <select
                    className="orders-date-select"
                    value={yearFilter}
                    onChange={(e) => handleYearChange(e.target.value)}
                  >
                    <option value="">{t('allYears')}</option>
                    {availableYears.map((y) => (
                      <option key={y} value={String(y)}>
                        {t('yearPrefix')} {y}
                      </option>
                    ))}
                  </select>

                  <select
                    className="orders-date-select"
                    value={monthFilter}
                    onChange={(e) => handleMonthChange(e.target.value)}
                  >
                    <option value="">{t('allMonths')}</option>
                    {Array.from({ length: 12 }, (_, idx) => idx + 1).map((m) => (
                      <option key={m} value={String(m)}>
                        {t('monthPrefix')} {m}
                      </option>
                    ))}
                  </select>

                  <select
                    className="orders-date-select"
                    value={dayFilter}
                    onChange={(e) => setDayFilter(e.target.value)}
                  >
                    <option value="">{t('allDays')}</option>
                    {Array.from({ length: maxDays }, (_, idx) => idx + 1).map((d) => (
                      <option key={d} value={String(d)}>
                        {t('dayPrefix')} {String(d).padStart(2, '0')}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="orders-quick-time-row">
                <span className="orders-quick-label">{t('quickFilterLabel')}</span>
                <div className="orders-quick-chips">
                  {[
                    { id: 'all', label: t('quickAll') },
                    { id: 'today', label: t('quickToday') },
                    { id: 'yesterday', label: t('quickYesterday') },
                    { id: 'this-month', label: t('quickMonth') },
                    { id: 'this-year', label: t('quickYear') }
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

              <div className="orders-status-row">
                <div className="orders-filter-tabs" role="tablist">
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
                        className={`orders-filter-chip tab-${tab.id} ${statusFilter === tab.id ? 'active' : ''}`}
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
                    {t('showingText')} <strong>{rangeStart}–{rangeEnd}</strong> / {totalFiltered}{' '}
                    {t('ordersUnit')}
                  </span>
                  {hasActiveFilters && (
                    <button
                      type="button"
                      className="orders-reset-btn"
                      onClick={resetAllFilters}
                    >
                      {t('clearFiltersBtn')}
                    </button>
                  )}
                </div>
              </div>
            </section>

            {loadingOrders && orders.length === 0 ? (
              <div className="orders-empty-card">
                <p>{t('loadingOrdersMsg')}</p>
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="orders-empty-card">
                <div className="orders-guest-icon" aria-hidden="true">
                  🧋
                </div>
                <h3>{orders.length === 0 ? t('emptyOrdersTitle') : t('emptyOrdersFilterTitle')}</h3>
                <p>{orders.length === 0 ? t('emptyOrdersSub') : t('emptyOrdersFilterSub')}</p>
                <button
                  type="button"
                  className="btn btn-primary"
                  onClick={() => {
                    if (orders.length === 0) onGoMenu();
                    else resetAllFilters();
                  }}
                >
                  {orders.length === 0 ? t('viewMenuNowBtn') : t('showAllOrdersBtn')}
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
                          <span className="order-code-badge">
                            {t('orderPrefix')}
                            {order.order_code}
                          </span>
                          <span className={`order-status-pill ${statusInfo.cls}`}>
                            {statusInfo.label}
                          </span>
                          <span className="order-time-text">{formatDateVi(order.created_at)}</span>
                        </div>
                        <div className="order-card-total">
                          <span>
                            {t('total')} ({order.total_items} {t('cupsUnit')})
                          </span>
                          <strong>{formatVND(order.total_price)}</strong>
                        </div>
                      </div>

                      {/* Dải thông báo tiến độ đơn hàng (và lý do hủy nếu đơn đã bị hủy) */}
                      <div className={`order-status-banner ${statusInfo.cls}`}>
                        <span className="order-status-banner-icon" aria-hidden="true">
                          {statusInfo.icon}
                        </span>
                        <div className="order-status-banner-body">
                          {order.status === 'cancelled' ? (
                            <>
                              <div className="order-cancel-headline">
                                <strong>{statusInfo.message}</strong>
                                {order.cancelled_by && (
                                  <span className="order-cancelled-by-tag">
                                    {order.cancelled_by === 'admin'
                                      ? t('cancelledByAdmin')
                                      : t('cancelledByCustomer')}
                                  </span>
                                )}
                              </div>
                              <div className="order-cancel-reason-line">
                                <span className="order-cancel-reason-label">
                                  {t('cancelReasonLabel')}
                                </span>{' '}
                                <span>{order.cancel_reason || t('cancelReasonNone')}</span>
                              </div>
                            </>
                          ) : (
                            <span className="order-status-banner-text">{statusInfo.message}</span>
                          )}
                        </div>
                        {isAdmin && order.status === 'cancelled' && (
                          <button
                            type="button"
                            className="order-edit-reason-btn"
                            onClick={() => openCancelModal(order, 'edit')}
                          >
                            {t('editCancelReasonBtn')}
                          </button>
                        )}
                      </div>

                      <div className="order-card-grid">
                        <div className="order-delivery-box">
                          <h4>{t('deliveryInfoTitle')}</h4>
                          <div className="order-info-rows">
                            <div className="order-info-row">
                              <span className="order-info-icon" aria-hidden="true">
                                👤
                              </span>
                              <div>
                                <small>{t('recipientLabel')}</small>
                                <strong>{order.customer_name || t('guestCustomer')}</strong>
                              </div>
                            </div>

                            <div className="order-info-row">
                              <span className="order-info-icon" aria-hidden="true">
                                📞
                              </span>
                              <div>
                                <small>{t('phoneLabel')}</small>
                                <strong>{order.customer_phone || t('notUpdated')}</strong>
                              </div>
                            </div>

                            <div className="order-info-row">
                              <span className="order-info-icon" aria-hidden="true">
                                📍
                              </span>
                              <div>
                                <small>{t('addressLabel')}</small>
                                <strong>{order.delivery_address || t('pickupOrEmpty')}</strong>
                              </div>
                            </div>

                            <div className="order-info-row">
                              <span className="order-info-icon" aria-hidden="true">
                                💳
                              </span>
                              <div>
                                <small>{t('paymentLabel')}</small>
                                <strong>
                                  {order.payment_method === 'bank'
                                    ? t('payBankFull')
                                    : t('payCodFull')}
                                </strong>
                              </div>
                            </div>

                            {order.note && (
                              <div className="order-info-row">
                                <span className="order-info-icon" aria-hidden="true">
                                  📝
                                </span>
                                <div>
                                  <small>{t('noteLabel')}</small>
                                  <strong>{order.note}</strong>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>

                        <div className="order-items-box">
                          <h4>
                            {t('orderItemsTitle')} ({order.total_items} {t('cupsUnit')})
                          </h4>
                          {items.length > 0 ? (
                            <div className="order-items-detail-list">
                              {items.map((item, idx) => {
                                const opts = [
                                  `Size ${item.size || 'M'}`,
                                  item.sugar ? localizeOption(item.sugar) : '',
                                  item.ice ? localizeOption(item.ice) : '',
                                  ...(Array.isArray(item.toppings)
                                    ? item.toppings.map(localizeOption)
                                    : [])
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
                          <span>{t('shipFromLabel')}</span>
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
                                  {t('approvePrepareBtn')}
                                </button>
                              )}
                              {order.status === 'preparing' && (
                                <button
                                  type="button"
                                  className="btn btn-matcha btn-sm"
                                  disabled={busyOrderId === order.id}
                                  onClick={() => handleStatusChange(order, 'completed')}
                                >
                                  {t('completeOrderBtn')}
                                </button>
                              )}
                              <select
                                className="admin-status-select"
                                value={order.status}
                                disabled={busyOrderId === order.id}
                                onChange={(e) => handleStatusChange(order, e.target.value)}
                              >
                                <option value="pending">{t('statusPending')}</option>
                                <option value="preparing">{t('statusPreparing')}</option>
                                <option value="completed">{t('statusCompleted')}</option>
                                <option value="cancelled">{t('statusCancelled')}</option>
                              </select>
                            </>
                          ) : (
                            <>
                              {order.status === 'pending' && (
                                <button
                                  type="button"
                                  className="btn btn-danger-ghost btn-sm"
                                  disabled={busyOrderId === order.id}
                                  onClick={() => openCancelModal(order, 'cancel')}
                                >
                                  {busyOrderId === order.id ? t('cancellingBtn') : t('cancelOrderBtn')}
                                </button>
                              )}
                              {items.length > 0 && (
                                <button
                                  type="button"
                                  className="btn btn-soft btn-sm"
                                  onClick={() => onReorder(items, order.order_code)}
                                >
                                  {t('reorderBtn')}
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

            {/* 3. THANH PHÂN TRANG (10 / 20 / TẤT CẢ & CHUYỂN SỐ TRANG) */}
            {totalFiltered > 0 && (
              <nav className="orders-pagination" aria-label="Pagination">
                <div className="orders-pagination-left">
                  <span className="orders-page-info">
                    {t('viewingRange')} <strong>{rangeStart}–{rangeEnd}</strong> {t('ofTotal')}{' '}
                    <strong>{totalFiltered}</strong> {t('ordersUnit')}
                  </span>
                  <div className="orders-pagesize-group" role="group">
                    <span className="orders-pagesize-label">{t('perPageLabel')}</span>
                    {[
                      { value: 10, label: '10' },
                      { value: 20, label: '20' },
                      { value: 'all', label: t('statusAll') }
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
                      {t('prevPage')}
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
                      {t('nextPage')}
                    </button>
                  </div>
                )}
              </nav>
            )}
          </>
        )}
      </div>

      {/* 4. HỘP THOẠI NHẬP / CHỌN NHANH LÝ DO HỦY ĐƠN */}
      {cancelModalOrder && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancelOrderModalTitle"
        >
          <div className="modal-dialog modal-sm">
            <div className="modal-header">
              <div>
                <h3 id="cancelOrderModalTitle" className="modal-title">
                  {cancelModalMode === 'edit'
                    ? t('cancelModalEditTitle', { code: cancelModalOrder.order_code })
                    : t('cancelModalTitle', { code: cancelModalOrder.order_code })}
                </h3>
                <p className="modal-subtitle">{t('cancelModalSub')}</p>
              </div>
              <button
                type="button"
                className="icon-btn modal-close"
                aria-label="Close"
                onClick={closeCancelModal}
              >
                &times;
              </button>
            </div>

            <form className="modal-body" noValidate onSubmit={handleConfirmCancelSubmit}>
              {cancelReasonErr && (
                <div className="auth-error" role="alert">
                  {cancelReasonErr}
                </div>
              )}

              <div className="form-group">
                <span className="form-label">{t('cancelQuickSelectLabel')}</span>
                <div className="cancel-reason-chips">
                  {CANCEL_PRESETS.map((preset) => (
                    <button
                      key={preset}
                      type="button"
                      className={`cancel-reason-chip ${cancelReasonText.trim() === preset ? 'active' : ''}`}
                      onClick={() => {
                        setCancelReasonText(preset);
                        setCancelReasonErr('');
                      }}
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="cancelReasonTextarea">
                  {t('cancelReasonFieldLabel')} <span className="req">*</span>
                </label>
                <textarea
                  id="cancelReasonTextarea"
                  className="form-input form-textarea"
                  rows="3"
                  placeholder={t('cancelReasonPh')}
                  value={cancelReasonText}
                  onChange={(e) => {
                    setCancelReasonText(e.target.value);
                    if (cancelReasonErr) setCancelReasonErr('');
                  }}
                  autoFocus
                  required
                />
              </div>

              <div className="modal-footer">
                <button
                  type="button"
                  className="btn btn-outline"
                  disabled={busyOrderId === cancelModalOrder.id}
                  onClick={closeCancelModal}
                >
                  {t('keepOrderBtn')}
                </button>
                <button
                  type="submit"
                  className="btn btn-danger"
                  disabled={busyOrderId === cancelModalOrder.id}
                >
                  {busyOrderId === cancelModalOrder.id
                    ? t('cancellingBtn')
                    : cancelModalMode === 'edit'
                      ? t('saveReasonBtn')
                      : t('confirmCancelBtn')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
