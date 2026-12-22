import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';

function translateSupabaseAuthError(message) {
  const msg = String(message || '').toLowerCase();
  if (msg.includes('invalid login credentials')) {
    return 'Email hoặc mật khẩu chưa chính xác. Vui lòng kiểm tra lại.';
  }
  if (msg.includes('email not confirmed')) {
    return 'Email chưa được xác nhận. Vui lòng mở hộp thư email và bấm vào link xác thực tài khoản.';
  }
  if (msg.includes('user already registered') || msg.includes('already been registered')) {
    return 'Email này đã được đăng ký trước đó. Hãy chuyển sang tab Đăng nhập.';
  }
  if (msg.includes('password should be at least')) {
    return 'Mật khẩu cần tối thiểu 6 ký tự.';
  }
  if (msg.includes('unable to validate email') || msg.includes('invalid email')) {
    return 'Địa chỉ email chưa đúng định dạng.';
  }
  if (msg.includes('rate limit') || msg.includes('too many requests')) {
    return 'Bạn thao tác hơi nhanh, vui lòng đợi một lát rồi thử lại nhé.';
  }
  return message || 'Có lỗi xảy ra, vui lòng thử lại.';
}

export default function AuthModal({ isOpen, initialMode = 'login', onClose, onAuthSuccess }) {
  const [mode, setMode] = useState(initialMode);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [needsResendEmail, setNeedsResendEmail] = useState('');
  const [resending, setResending] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // Login fields
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPw, setShowLoginPw] = useState(false);

  // Register fields
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');
  const [showRegPw, setShowRegPw] = useState(false);
  const [showRegConfirm, setShowRegConfirm] = useState(false);

  // Forgot / Reset password fields
  const [forgotEmail, setForgotEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showNewPw, setShowNewPw] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setMode(initialMode);
      setError('');
      setNotice('');
      setNeedsResendEmail('');
      setShowLoginPw(false);
      setShowRegPw(false);
      setShowRegConfirm(false);
      setShowNewPw(false);
      setNewPassword('');
      setConfirmNewPassword('');
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setNotice('');
    setNeedsResendEmail('');
  };

  const handleResendConfirmation = async () => {
    if (!needsResendEmail || resending) return;
    setResending(true);
    setError('');
    try {
      const redirectTo = `${window.location.origin}${window.location.pathname}`;
      const { error: resendErr } = await supabase.auth.resend({
        type: 'signup',
        email: needsResendEmail,
        options: { emailRedirectTo: redirectTo }
      });
      if (resendErr) {
        setError(translateSupabaseAuthError(resendErr.message));
      } else {
        setNotice(
          `Đã gửi lại email xác nhận tới ${needsResendEmail}. Bạn hãy mở email mới nhất và bấm link xác nhận nhé!`
        );
        setNeedsResendEmail('');
      }
    } finally {
      setResending(false);
    }
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');

    const email = loginEmail.trim().toLowerCase();
    if (!email || !email.includes('@')) {
      setError('Vui lòng nhập email hợp lệ.');
      return;
    }
    if (!loginPassword) {
      setError('Vui lòng nhập mật khẩu.');
      return;
    }

    setSubmitting(true);
    try {
      const { data, error: authErr } = await supabase.auth.signInWithPassword({
        email,
        password: loginPassword
      });
      if (authErr) {
        setError(translateSupabaseAuthError(authErr.message));
        if (String(authErr.message || '').toLowerCase().includes('email not confirmed')) {
          setNeedsResendEmail(email);
        }
        return;
      }
      const user = data.user;
      if (user) {
        const displayName = user.user_metadata?.full_name || email.split('@')[0];
        await supabase.from('profiles').upsert(
          {
            id: user.id,
            full_name: displayName,
            phone: user.user_metadata?.phone || '',
            email: user.email || email
          },
          { onConflict: 'id' }
        );
        onAuthSuccess(`Chào mừng ${displayName} quay trở lại!`);
      }
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');

    const fullName = regName.trim();
    const email = regEmail.trim().toLowerCase();
    const phone = regPhone.trim();

    if (fullName.length < 2) {
      setError('Vui lòng nhập họ và tên (tối thiểu 2 ký tự).');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setError('Vui lòng nhập địa chỉ email hợp lệ.');
      return;
    }
    if (regPassword.length < 6) {
      setError('Mật khẩu cần tối thiểu 6 ký tự.');
      return;
    }
    if (regPassword !== regConfirm) {
      setError('Mật khẩu nhập lại chưa khớp.');
      return;
    }

    setSubmitting(true);
    try {
      const redirectTo = `${window.location.origin}${window.location.pathname}`;
      const { data, error: authErr } = await supabase.auth.signUp({
        email,
        password: regPassword,
        options: {
          emailRedirectTo: redirectTo,
          data: {
            full_name: fullName,
            phone
          }
        }
      });

      if (authErr) {
        setError(translateSupabaseAuthError(authErr.message));
        if (String(authErr.message || '').toLowerCase().includes('email not confirmed')) {
          setNeedsResendEmail(email);
        }
        return;
      }

      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
        setError(
          'Email này đã được đăng ký và kích hoạt trước đó rồi. Hãy chuyển sang tab Đăng nhập để vào tài khoản nhé!'
        );
        setLoginEmail(email);
        return;
      }

      if (data.session && data.user) {
        await supabase.from('profiles').upsert(
          {
            id: data.user.id,
            full_name: fullName,
            phone,
            email
          },
          { onConflict: 'id' }
        );
        onAuthSuccess(`Đăng ký thành công! Xin chào ${fullName}.`);
        onClose();
      } else {
        setNotice(
          'Đăng ký thành công! Vui lòng mở hộp thư email (cả mục Spam/Quảng cáo nếu chưa thấy) và bấm vào link xác nhận để kích hoạt tài khoản.'
        );
        setLoginEmail(email);
      }
    } finally {
      setSubmitting(false);
    }
  };

  const handleForgotSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    const email = forgotEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
      setError('Vui lòng nhập địa chỉ email hợp lệ.');
      return;
    }

    setSubmitting(true);
    try {
      const redirectTo = `${window.location.origin}${window.location.pathname}`;
      const { error: resetErr } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo
      });
      if (resetErr) {
        setError(translateSupabaseAuthError(resetErr.message));
        return;
      }
      setNotice(
        `Đã gửi link đặt lại mật khẩu tới ${email}. Bạn hãy mở hộp thư email và bấm vào link để tạo mật khẩu mới nhé!`
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPasswordSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    if (newPassword.length < 6) {
      setError('Mật khẩu mới cần tối thiểu 6 ký tự.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      setError('Mật khẩu nhập lại chưa khớp.');
      return;
    }

    setSubmitting(true);
    try {
      const { error: updateErr } = await supabase.auth.updateUser({
        password: newPassword
      });
      if (updateErr) {
        setError(translateSupabaseAuthError(updateErr.message));
        return;
      }
      onAuthSuccess('Đổi mật khẩu mới thành công! Bạn đã đăng nhập vào tài khoản.');
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  const isRegister = mode === 'register';
  const isForgot = mode === 'forgot';
  const isReset = mode === 'reset';

  const modalTitle = isReset
    ? 'Đặt mật khẩu mới'
    : isForgot
      ? 'Quên mật khẩu'
      : isRegister
        ? 'Đăng ký tài khoản'
        : 'Đăng nhập';

  const modalSubtitle = isReset
    ? 'Nhập mật khẩu mới cho tài khoản Hà Phương Tea của bạn'
    : isForgot
      ? 'Nhập email đã đăng ký để nhận link đặt lại mật khẩu'
      : isRegister
        ? 'Tạo tài khoản đồng bộ trên mọi thiết bị với Supabase'
        : 'Đăng nhập để quản lý đơn hàng và thực đơn Hà Phương Tea';

  return (
    <div
      id="authModal"
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="authModalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal-dialog modal-sm">
        <div className="modal-header">
          <div>
            <h3 id="authModalTitle" className="modal-title">
              {modalTitle}
            </h3>
            <p className="modal-subtitle">{modalSubtitle}</p>
          </div>
          <button className="icon-btn modal-close" aria-label="Đóng" onClick={onClose}>
            &times;
          </button>
        </div>

        <div className="modal-body">
          {!isForgot && !isReset && (
            <div className="auth-tabs" role="tablist">
              <button
                type="button"
                className={`auth-tab ${!isRegister ? 'active' : ''}`}
                role="tab"
                aria-selected={!isRegister}
                onClick={() => switchMode('login')}
              >
                Đăng nhập
              </button>
              <button
                type="button"
                className={`auth-tab ${isRegister ? 'active' : ''}`}
                role="tab"
                aria-selected={isRegister}
                onClick={() => switchMode('register')}
              >
                Đăng ký
              </button>
            </div>
          )}

          {error && (
            <div className="auth-error" role="alert">
              <div>{error}</div>
              {needsResendEmail && (
                <button
                  type="button"
                  className="auth-link-btn"
                  style={{ marginTop: 6 }}
                  disabled={resending}
                  onClick={handleResendConfirmation}
                >
                  {resending ? 'Đang gửi lại...' : 'Gửi lại email xác nhận ngay'}
                </button>
              )}
            </div>
          )}

          {notice && (
            <div className="auth-success" role="status">
              {notice}
            </div>
          )}

          {isReset ? (
            <form className="auth-form" noValidate onSubmit={handleResetPasswordSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="newPasswordInput">
                  Mật khẩu mới <span className="req">*</span>
                </label>
                <div className="password-field">
                  <input
                    type={showNewPw ? 'text' : 'password'}
                    id="newPasswordInput"
                    className="form-input"
                    placeholder="Tối thiểu 6 ký tự"
                    autoComplete="new-password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowNewPw((v) => !v)}
                  >
                    {showNewPw ? 'Ẩn' : 'Hiện'}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="confirmNewPasswordInput">
                  Nhập lại mật khẩu mới <span className="req">*</span>
                </label>
                <input
                  type={showNewPw ? 'text' : 'password'}
                  id="confirmNewPasswordInput"
                  className="form-input"
                  placeholder="Nhập lại mật khẩu mới"
                  autoComplete="new-password"
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={submitting}>
                {submitting ? 'Đang cập nhật...' : 'Lưu mật khẩu mới'}
              </button>
            </form>
          ) : isForgot ? (
            <form className="auth-form" noValidate onSubmit={handleForgotSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="forgotEmailInput">
                  Email đã đăng ký <span className="req">*</span>
                </label>
                <input
                  type="email"
                  id="forgotEmailInput"
                  className="form-input"
                  placeholder="VD: ten@email.com"
                  autoComplete="email"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={submitting}>
                {submitting ? 'Đang gửi link...' : 'Gửi link đặt lại mật khẩu'}
              </button>

              <p className="auth-switch-text">
                Nhớ lại mật khẩu rồi?{' '}
                <button
                  type="button"
                  className="auth-link-btn"
                  onClick={() => switchMode('login')}
                >
                  Quay lại đăng nhập
                </button>
              </p>
            </form>
          ) : !isRegister ? (
            <form className="auth-form" noValidate onSubmit={handleLogin}>
              <div className="form-group">
                <label className="form-label" htmlFor="loginEmail">
                  Email <span className="req">*</span>
                </label>
                <input
                  type="email"
                  id="loginEmail"
                  className="form-input"
                  placeholder="VD: ten@email.com"
                  autoComplete="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="loginPassword">
                  Mật khẩu <span className="req">*</span>
                </label>
                <div className="password-field">
                  <input
                    type={showLoginPw ? 'text' : 'password'}
                    id="loginPassword"
                    className="form-input"
                    placeholder="Nhập mật khẩu"
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowLoginPw((v) => !v)}
                  >
                    {showLoginPw ? 'Ẩn' : 'Hiện'}
                  </button>
                </div>
              </div>

              <div style={{ textAlign: 'right', margin: '-6px 0 14px' }}>
                <button
                  type="button"
                  className="auth-link-btn"
                  onClick={() => {
                    setForgotEmail(loginEmail);
                    switchMode('forgot');
                  }}
                >
                  Quên mật khẩu?
                </button>
              </div>

              <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={submitting}>
                {submitting ? 'Đang đăng nhập...' : 'Đăng nhập'}
              </button>

              <p className="auth-switch-text">
                Chưa có tài khoản?{' '}
                <button
                  type="button"
                  className="auth-link-btn"
                  onClick={() => switchMode('register')}
                >
                  Đăng ký ngay
                </button>
              </p>
            </form>
          ) : (
            <form className="auth-form" noValidate onSubmit={handleRegister}>
              <div className="form-group">
                <label className="form-label" htmlFor="registerName">
                  Họ và tên <span className="req">*</span>
                </label>
                <input
                  type="text"
                  id="registerName"
                  className="form-input"
                  placeholder="VD: Nguyễn Minh Anh"
                  autoComplete="name"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="registerEmail">
                  Email <span className="req">*</span>
                </label>
                <input
                  type="email"
                  id="registerEmail"
                  className="form-input"
                  placeholder="VD: ten@email.com"
                  autoComplete="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="registerPhone">
                  Số điện thoại (tùy chọn)
                </label>
                <input
                  type="tel"
                  id="registerPhone"
                  className="form-input"
                  placeholder="VD: 0912345678"
                  autoComplete="tel"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="registerPassword">
                  Mật khẩu <span className="req">*</span>
                </label>
                <div className="password-field">
                  <input
                    type={showRegPw ? 'text' : 'password'}
                    id="registerPassword"
                    className="form-input"
                    placeholder="Tối thiểu 6 ký tự"
                    autoComplete="new-password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowRegPw((v) => !v)}
                  >
                    {showRegPw ? 'Ẩn' : 'Hiện'}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="registerConfirmPassword">
                  Nhập lại mật khẩu <span className="req">*</span>
                </label>
                <div className="password-field">
                  <input
                    type={showRegConfirm ? 'text' : 'password'}
                    id="registerConfirmPassword"
                    className="form-input"
                    placeholder="Nhập lại mật khẩu"
                    autoComplete="new-password"
                    value={regConfirm}
                    onChange={(e) => setRegConfirm(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowRegConfirm((v) => !v)}
                  >
                    {showRegConfirm ? 'Ẩn' : 'Hiện'}
                  </button>
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={submitting}>
                {submitting ? 'Đang tạo tài khoản...' : 'Tạo tài khoản'}
              </button>

              <p className="auth-switch-text">
                Đã có tài khoản?{' '}
                <button
                  type="button"
                  className="auth-link-btn"
                  onClick={() => switchMode('login')}
                >
                  Đăng nhập
                </button>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
