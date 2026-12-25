/**
 * THANH TIÊU ĐỀ TRÊN CÙNG CỦA WEBSITE (HEADER.JSX)
 * - Gồm: Logo Hà Phương Tea, 3 tab chuyển trang (Trang chủ / Thức uống / Đơn hàng kèm số đơn chờ xác nhận)
 * - Nút chuyển đổi ngôn ngữ VI / EN ở góc trên phải
 * - Khu vực Đăng nhập / Đăng ký hoặc Menu tài khoản người dùng + Nút mở Giỏ hàng
 */
import React, { useEffect, useRef, useState } from 'react';
import { getUserInitial } from '../data/defaults.js';
import { useLanguage } from '../i18n/translations.js';

export default function Header({
  currentView,
  onSwitchView,
  cartCount,
  ordersCount,
  onOpenCart,
  user,
  profile,
  isAdmin,
  onOpenAuth,
  onOpenAccount,
  onLogout
}) {
  const { lang, setLang, t } = useLanguage();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const menuWrapRef = useRef(null);

  // Tự động đóng menu tài khoản khi bấm ra ngoài hoặc nhấn phím ESC
  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (menuWrapRef.current && !menuWrapRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === 'Escape') setDropdownOpen(false);
    };
    document.addEventListener('click', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('click', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  // Tên hiển thị & thông tin liên hệ lấy từ hồ sơ Supabase
  const displayName =
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.email?.split('@')[0] ||
    t('memberFallback');
  const contactText = profile?.email || user?.email || profile?.phone || '';

  return (
    <header className="site-header">
      <div className="site-header-inner">
        {/* 1. Logo thương hiệu Hà Phương Tea (bấm để quay về Trang chủ) */}
        <a
          href="#trang-chu"
          className="brand"
          id="brandLogo"
          onClick={(e) => {
            e.preventDefault();
            onSwitchView('home');
          }}
        >
          <div className="brand-mark" aria-hidden="true">
            <svg viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
              <rect width="36" height="36" rx="11" fill="#C46334" />
              <path
                d="M11 14H25L23.5 26.5C23.3 27.9 22.1 29 20.7 29H15.3C13.9 29 12.7 27.9 12.5 26.5L11 14Z"
                fill="#FAF7F2"
              />
              <path d="M9.5 14H26.5" stroke="#FAF7F2" strokeWidth="2.2" strokeLinecap="round" />
              <path d="M18 14L20.5 7.5" stroke="#FAF7F2" strokeWidth="2.2" strokeLinecap="round" />
              <circle cx="15.5" cy="24.5" r="1.4" fill="#C46334" />
              <circle cx="19.5" cy="25.2" r="1.4" fill="#C46334" />
              <circle cx="17.8" cy="21.8" r="1.3" fill="#C46334" />
            </svg>
          </div>
          <div className="brand-text">
            <span className="brand-name">Hà Phương Tea</span>
            <span className="brand-tagline">Artisan Tea &amp; Drink Bar</span>
          </div>
        </a>

        {/* 2. Thanh chuyển trang chính: Trang chủ | Thức uống | Đơn hàng (hiện số đơn chờ xác nhận) */}
        <nav className="site-nav" aria-label="Main navigation">
          <button
            type="button"
            className={`site-nav-btn ${currentView === 'home' ? 'active' : ''}`}
            onClick={() => onSwitchView('home')}
          >
            {t('navHome')}
          </button>
          <button
            type="button"
            className={`site-nav-btn ${currentView === 'menu' ? 'active' : ''}`}
            onClick={() => onSwitchView('menu')}
          >
            {t('navMenu')}
          </button>
          <button
            type="button"
            className={`site-nav-btn ${currentView === 'orders' ? 'active' : ''}`}
            onClick={() => onSwitchView('orders')}
          >
            <span>{t('navOrders')}</span>
            {user && ordersCount > 0 && (
              <span
                className="nav-count-dot"
                title={
                  lang === 'en'
                    ? `${ordersCount} order${ordersCount > 1 ? 's' : ''} awaiting confirmation`
                    : `${ordersCount} đơn hàng chờ xác nhận`
                }
              >
                {ordersCount}
              </span>
            )}
          </button>
        </nav>

        {/* 3. Cụm nút góc trên bên phải: Đặt nước nhanh, Chuyển ngôn ngữ VI/EN, Tài khoản, Giỏ hàng */}
        <div className="site-header-right">
          {currentView === 'home' && (
            <button
              type="button"
              id="siteHeaderOrderBtn"
              className="btn btn-primary btn-sm hide-xs"
              onClick={() => onSwitchView('menu')}
            >
              {t('orderNowShort')}
            </button>
          )}

          {/* Nút chuyển ngôn ngữ Tiếng Việt (VI) / Tiếng Anh (EN) */}
          <div className="lang-switcher" role="group" aria-label="Chuyển ngôn ngữ / Switch language">
            <button
              type="button"
              className={`lang-btn ${lang === 'vi' ? 'active' : ''}`}
              aria-pressed={lang === 'vi'}
              onClick={() => setLang('vi')}
              title="Tiếng Việt"
            >
              VI
            </button>
            <button
              type="button"
              className={`lang-btn ${lang === 'en' ? 'active' : ''}`}
              aria-pressed={lang === 'en'}
              onClick={() => setLang('en')}
              title="English"
            >
              EN
            </button>
          </div>

          {/* Khu vực tài khoản: chưa đăng nhập hiện nút Đăng nhập/Đăng ký, đã đăng nhập hiện Avatar & Menu thả xuống */}
          {!user ? (
            <div id="headerAuthGuest" className="auth-header-actions">
              <button
                type="button"
                id="openLoginBtn"
                className="btn btn-outline btn-sm auth-btn-login"
                onClick={() => onOpenAuth('login')}
              >
                {t('login')}
              </button>
              <button
                type="button"
                id="openRegisterBtn"
                className="btn btn-soft btn-sm auth-btn-register"
                onClick={() => onOpenAuth('register')}
              >
                {t('register')}
              </button>
            </div>
          ) : (
            <div ref={menuWrapRef} id="headerAuthUser" className="user-menu-wrap">
              <button
                type="button"
                id="userMenuBtn"
                className="user-pill-btn"
                aria-haspopup="true"
                aria-expanded={dropdownOpen}
                onClick={() => setDropdownOpen((v) => !v)}
              >
                <span className="user-avatar">{getUserInitial(displayName)}</span>
                <span className="user-pill-name">{displayName}</span>
                <svg
                  className="user-caret"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </button>

              {dropdownOpen && (
                <div className="user-dropdown" role="menu">
                  <div className="user-dropdown-head">
                    <div className="user-dropdown-name-row">
                      <strong>{displayName}</strong>
                      {isAdmin && <span className="admin-role-badge">Admin</span>}
                    </div>
                    <span>{contactText}</span>
                  </div>
                  <button
                    type="button"
                    className="user-dropdown-item"
                    role="menuitem"
                    onClick={() => {
                      setDropdownOpen(false);
                      onSwitchView('orders');
                    }}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="16" y1="13" x2="8" y2="13" />
                      <line x1="16" y1="17" x2="8" y2="17" />
                    </svg>
                    <span>{t('orderListMenu')}</span>
                  </button>
                  <button
                    type="button"
                    className="user-dropdown-item"
                    role="menuitem"
                    onClick={() => {
                      setDropdownOpen(false);
                      onOpenAccount();
                    }}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                      <circle cx="12" cy="7" r="4" />
                    </svg>
                    <span>{t('accountInfoMenu')}</span>
                  </button>
                  <button
                    type="button"
                    className="user-dropdown-item danger"
                    role="menuitem"
                    onClick={() => {
                      setDropdownOpen(false);
                      onLogout();
                    }}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                      <polyline points="16 17 21 12 16 7" />
                      <line x1="21" y1="12" x2="9" y2="12" />
                    </svg>
                    <span>{t('logout')}</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Nút Giỏ hàng kèm vòng tròn hiển thị tổng số ly đang chọn */}
          <button id="openCartBtn" className="cart-btn" aria-label={t('cartAria')} onClick={onOpenCart}>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="9" cy="21" r="1" />
              <circle cx="20" cy="21" r="1" />
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
            </svg>
            <span id="cartCountBadge" className="cart-badge">
              {cartCount}
            </span>
          </button>
        </div>
      </div>
    </header>
  );
}
