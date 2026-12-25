/**
 * HỘP THOẠI ĐĂNG NHẬP, ĐĂNG KÝ, XÁC THỰC MÃ OTP & QUÊN MẬT KHẨU (AUTHMODAL.JSX)
 * - Hỗ trợ 5 màn hình: Đăng nhập (login), Đăng ký (register), Nhập mã OTP (verify-otp),
 *   Quên mật khẩu (forgot) và Đặt mật khẩu mới (reset)
 * - Ô nhập mật khẩu ở phần Đăng ký & Đặt lại tắt gợi ý tạo mật khẩu tự động của Chrome để người dùng tự gõ
 */
import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { useLanguage } from '../i18n/translations.js';

// Kiểm tra trình duyệt có hỗ trợ che mật khẩu bằng CSS (-webkit-text-security) để chặn popup gợi ý mật khẩu mạnh của Chrome
const SUPPORTS_TEXT_SECURITY =
  typeof CSS !== 'undefined' &&
  typeof CSS.supports === 'function' &&
  CSS.supports('-webkit-text-security', 'disc');

// Dịch các thông báo lỗi tiếng Anh từ Supabase Auth sang câu chữ dễ hiểu (hỗ trợ cả VI & EN)
function translateSupabaseAuthError(message, lang = 'vi') {
  const msg = String(message || '').toLowerCase();
  if (lang === 'en') {
    if (msg.includes('invalid login credentials')) return 'Incorrect email or password. Please check and try again.';
    if (msg.includes('email not confirmed')) return 'Your email is not verified yet. Please enter your OTP code or resend a new one.';
    if (msg.includes('user already registered') || msg.includes('already been registered')) return 'This email is already registered. Please switch to Sign In.';
    if (msg.includes('password should be at least')) return 'Password must be at least 6 characters.';
    if (msg.includes('unable to validate email') || msg.includes('invalid email')) return 'Please enter a valid email address.';
    if (msg.includes('rate limit') || msg.includes('too many requests')) return 'Too many attempts. Please wait a moment and try again.';
    if (msg.includes('token has expired') || msg.includes('otp_expired') || (msg.includes('invalid') && msg.includes('token'))) {
      return 'Invalid or expired OTP code. Please check again or resend a new code.';
    }
    return message || 'Something went wrong. Please try again.';
  }
  if (msg.includes('invalid login credentials')) {
    return 'Email hoặc mật khẩu chưa chính xác. Vui lòng kiểm tra lại.';
  }
  if (msg.includes('email not confirmed')) {
    return 'Email chưa được xác nhận. Vui lòng nhập mã OTP hoặc bấm gửi lại mã xác thực.';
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
  if (msg.includes('token has expired') || msg.includes('otp_expired') || (msg.includes('invalid') && msg.includes('token'))) {
    return 'Mã OTP chưa đúng hoặc đã hết hạn. Vui lòng kiểm tra lại hoặc bấm gửi lại mã mới.';
  }
  return message || 'Có lỗi xảy ra, vui lòng thử lại.';
}

export default function AuthModal({ isOpen, initialMode = 'login', onClose, onAuthSuccess }) {
  const { lang, t } = useLanguage();
  const [mode, setMode] = useState(initialMode);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [needsResendEmail, setNeedsResendEmail] = useState('');
  const [resending, setResending] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  // === DỮ LIỆU FORM ĐĂNG NHẬP ===
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showLoginPw, setShowLoginPw] = useState(false);

  // === DỮ LIỆU FORM ĐĂNG KÝ TÀI KHOẢN MỚI ===
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirm, setRegConfirm] = useState('');
  const [showRegPw, setShowRegPw] = useState(false);
  const [showRegConfirm, setShowRegConfirm] = useState(false);

  // === DỮ LIỆU FORM QUÊN MẬT KHẨU / ĐẶT MẬT KHẨU MỚI ===
  const [forgotEmail, setForgotEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');
  const [showNewPw, setShowNewPw] = useState(false);

  // === DỮ LIỆU MÀN HÌNH XÁC THỰC MÃ OTP GỬI VỀ GMAIL ===
  const [otpEmail, setOtpEmail] = useState('');
  const [otpMeta, setOtpMeta] = useState({ fullName: '', phone: '' });
  const [otpCode, setOtpCode] = useState('');
  const [resendCooldown, setResendCooldown] = useState(0);

  // Đếm ngược 60 giây trước khi cho bấm "Gửi lại mã OTP"
  useEffect(() => {
    if (resendCooldown <= 0) return undefined;
    const timer = setTimeout(() => setResendCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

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
      setOtpCode('');
    }
  }, [isOpen, initialMode]);

  if (!isOpen) return null;

  const switchMode = (nextMode) => {
    setMode(nextMode);
    setError('');
    setNotice('');
    setNeedsResendEmail('');
  };

  // Gửi lại mã xác thực OTP về email đăng ký
  const handleResendConfirmation = async (targetEmailOverride = '') => {
    const targetEmail = (targetEmailOverride || otpEmail || needsResendEmail || '').trim().toLowerCase();
    if (!targetEmail || resending || resendCooldown > 0) return;
    setResending(true);
    setError('');
    try {
      const { error: resendErr } = await supabase.auth.resend({
        type: 'signup',
        email: targetEmail
      });
      if (resendErr) {
        setError(translateSupabaseAuthError(resendErr.message, lang));
      } else {
        setOtpEmail(targetEmail);
        setOtpCode('');
        setMode('verify-otp');
        setResendCooldown(60);
        setNotice(
          lang === 'en'
            ? `A new OTP code has been sent to ${targetEmail}. Please check your inbox and enter it below.`
            : `Đã gửi mã xác thực OTP mới tới ${targetEmail}. Vui lòng mở Gmail lấy mã số và nhập vào ô bên dưới.`
        );
        setNeedsResendEmail('');
      }
    } finally {
      setResending(false);
    }
  };

  // Kiểm tra mã OTP (6–8 chữ số) người dùng nhập vào để kích hoạt tài khoản trên Supabase
  const handleVerifyOtpSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');

    const cleanCode = otpCode.replace(/\D+/g, '').trim();
    if (cleanCode.length < 6 || cleanCode.length > 8) {
      setError('Vui lòng nhập đầy đủ mã OTP (6 đến 8 chữ số) được gửi trong email.');
      return;
    }

    setSubmitting(true);
    try {
      const { data, error: verifyErr } = await supabase.auth.verifyOtp({
        email: otpEmail,
        token: cleanCode,
        type: 'signup'
      });

      if (verifyErr) {
        setError(translateSupabaseAuthError(verifyErr.message, lang));
        return;
      }

      const verifiedUser = data?.user;
      if (verifiedUser) {
        const finalName =
          otpMeta.fullName ||
          verifiedUser.user_metadata?.full_name ||
          otpEmail.split('@')[0];
        const finalPhone = otpMeta.phone || verifiedUser.user_metadata?.phone || '';

        await supabase.from('profiles').upsert(
          {
            id: verifiedUser.id,
            full_name: finalName,
            phone: finalPhone,
            email: verifiedUser.email || otpEmail
          },
          { onConflict: 'id' }
        );
        onAuthSuccess(`Xác thực OTP thành công! Chào mừng ${finalName} đến với Hà Phương Tea.`);
      } else {
        onAuthSuccess('Xác thực tài khoản thành công!');
      }
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  // Xử lý đăng nhập bằng Email & Mật khẩu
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
        setError(translateSupabaseAuthError(authErr.message, lang));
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

  // Xử lý đăng ký tài khoản mới và chuyển sang màn hình nhập mã OTP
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
        setError(translateSupabaseAuthError(authErr.message, lang));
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
        setOtpEmail(email);
        setOtpMeta({ fullName, phone });
        setOtpCode('');
        setResendCooldown(60);
        setLoginEmail(email);
        setMode('verify-otp');
        setNotice(
          `Đã gửi mã xác thực OTP tới ${email}. Bạn hãy mở Gmail (kiểm tra cả mục Spam nếu chưa thấy) và nhập mã vào ô bên dưới.`
        );
      }
    } finally {
      setSubmitting(false);
    }
  };

  // Gửi email chứa link đặt lại mật khẩu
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
        setError(translateSupabaseAuthError(resetErr.message, lang));
        return;
      }
      setNotice(
        `Đã gửi link đặt lại mật khẩu tới ${email}. Bạn hãy mở hộp thư email và bấm vào link để tạo mật khẩu mới nhé!`
      );
    } finally {
      setSubmitting(false);
    }
  };

  // Lưu mật khẩu mới sau khi người dùng mở link khôi phục từ email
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
        setError(translateSupabaseAuthError(updateErr.message, lang));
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
  const isVerifyOtp = mode === 'verify-otp';

  const modalTitle = isVerifyOtp
    ? t('authOtpTitle')
    : isReset
      ? t('authResetTitle')
      : isForgot
        ? t('authForgotTitle')
        : isRegister
          ? t('authRegisterTitle')
          : t('authLoginTitle');

  const modalSubtitle = isVerifyOtp
    ? t('authOtpSub')
    : isReset
      ? t('authResetSub')
      : isForgot
        ? t('authForgotSub')
        : isRegister
          ? t('authRegisterSub')
          : t('authLoginSub');

  return (
    <div
      id="authModal"
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="authModalTitle"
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
          {!isForgot && !isReset && !isVerifyOtp && (
            <div className="auth-tabs" role="tablist">
              <button
                type="button"
                className={`auth-tab ${!isRegister ? 'active' : ''}`}
                role="tab"
                aria-selected={!isRegister}
                onClick={() => switchMode('login')}
              >
                {t('login')}
              </button>
              <button
                type="button"
                className={`auth-tab ${isRegister ? 'active' : ''}`}
                role="tab"
                aria-selected={isRegister}
                onClick={() => switchMode('register')}
              >
                {t('register')}
              </button>
            </div>
          )}

          {error && (
            <div className="auth-error" role="alert">
              <div>{error}</div>
              {needsResendEmail && (
                <div className="otp-inline-actions">
                  <button
                    type="button"
                    className="auth-link-btn"
                    onClick={() => {
                      setOtpEmail(needsResendEmail);
                      setOtpCode('');
                      setError('');
                      setMode('verify-otp');
                    }}
                  >
                    {t('enterReceivedOtp')}
                  </button>
                  <span>•</span>
                  <button
                    type="button"
                    className="auth-link-btn"
                    disabled={resending || resendCooldown > 0}
                    onClick={() => handleResendConfirmation(needsResendEmail)}
                  >
                    {resending
                      ? t('resendingOtp')
                      : resendCooldown > 0
                        ? t('resendAfter', { s: resendCooldown })
                        : t('resendOtpBtn')}
                  </button>
                </div>
              )}
            </div>
          )}

          {notice && (
            <div className="auth-success" role="status">
              {notice}
            </div>
          )}

          {isVerifyOtp ? (
            <form className="auth-form" noValidate onSubmit={handleVerifyOtpSubmit}>
              <div className="otp-email-pill">
                <span>{t('otpSentTo')}</span>
                <strong>{otpEmail}</strong>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="otpCodeInput">
                  {t('otpLabel')} <span className="req">*</span>
                </label>
                <input
                  type="text"
                  id="otpCodeInput"
                  className="form-input otp-code-input"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={8}
                  placeholder={t('otpPh')}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/[^\d]/g, '').slice(0, 8))}
                  autoFocus
                  required
                />
                <span className="field-hint">{t('otpHint')}</span>
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-block btn-lg"
                disabled={submitting || otpCode.length < 6}
              >
                {submitting ? t('verifyingOtp') : t('confirmOtpBtn')}
              </button>

              <div className="otp-footer-row">
                <button
                  type="button"
                  className="auth-link-btn"
                  disabled={resending || resendCooldown > 0}
                  onClick={() => handleResendConfirmation(otpEmail)}
                >
                  {resending
                    ? t('resendingOtp')
                    : resendCooldown > 0
                      ? t('resendAfter', { s: resendCooldown })
                      : t('resendOtpBtn')}
                </button>
                <button
                  type="button"
                  className="auth-link-btn"
                  onClick={() => switchMode('register')}
                >
                  {t('changeEmailBtn')}
                </button>
              </div>
            </form>
          ) : isReset ? (
            <form className="auth-form" autoComplete="off" noValidate onSubmit={handleResetPasswordSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="newPasswordInput">
                  {t('newPasswordLabel')} <span className="req">*</span>
                </label>
                <div className="password-field">
                  <input
                    type={showNewPw ? 'text' : SUPPORTS_TEXT_SECURITY ? 'text' : 'password'}
                    id="newPasswordInput"
                    className={`form-input ${!showNewPw && SUPPORTS_TEXT_SECURITY && newPassword ? 'password-masked' : ''}`}
                    placeholder={t('passwordMinPh')}
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowNewPw((v) => !v)}
                  >
                    {showNewPw ? t('hidePw') : t('showPw')}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="confirmNewPasswordInput">
                  {t('confirmNewPasswordLabel')} <span className="req">*</span>
                </label>
                <input
                  type={showNewPw ? 'text' : SUPPORTS_TEXT_SECURITY ? 'text' : 'password'}
                  id="confirmNewPasswordInput"
                  className={`form-input ${!showNewPw && SUPPORTS_TEXT_SECURITY && confirmNewPassword ? 'password-masked' : ''}`}
                  placeholder={t('confirmPasswordPh')}
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck={false}
                  value={confirmNewPassword}
                  onChange={(e) => setConfirmNewPassword(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={submitting}>
                {submitting ? t('updatingBtn') : t('saveNewPw')}
              </button>
            </form>
          ) : isForgot ? (
            <form className="auth-form" noValidate onSubmit={handleForgotSubmit}>
              <div className="form-group">
                <label className="form-label" htmlFor="forgotEmailInput">
                  {t('emailLabel')} <span className="req">*</span>
                </label>
                <input
                  type="email"
                  id="forgotEmailInput"
                  className="form-input"
                  placeholder="name@email.com"
                  autoComplete="email"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  required
                />
              </div>

              <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={submitting}>
                {submitting ? t('sendingResetLink') : t('sendResetLink')}
              </button>

              <p className="auth-switch-text">
                {t('rememberedPw')}{' '}
                <button
                  type="button"
                  className="auth-link-btn"
                  onClick={() => switchMode('login')}
                >
                  {t('backToLogin')}
                </button>
              </p>
            </form>
          ) : !isRegister ? (
            <form className="auth-form" noValidate onSubmit={handleLogin}>
              <div className="form-group">
                <label className="form-label" htmlFor="loginEmail">
                  {t('emailLabel')} <span className="req">*</span>
                </label>
                <input
                  type="email"
                  id="loginEmail"
                  className="form-input"
                  placeholder="name@email.com"
                  autoComplete="email"
                  value={loginEmail}
                  onChange={(e) => setLoginEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="loginPassword">
                  {t('passwordLabel')} <span className="req">*</span>
                </label>
                <div className="password-field">
                  <input
                    type={showLoginPw ? 'text' : 'password'}
                    id="loginPassword"
                    className="form-input"
                    placeholder={t('passwordPh')}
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
                    {showLoginPw ? t('hidePw') : t('showPw')}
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
                  {t('forgotPwLink')}
                </button>
              </div>

              <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={submitting}>
                {submitting ? t('loggingIn') : t('login')}
              </button>

              <p className="auth-switch-text">
                {t('noAccountYet')}{' '}
                <button
                  type="button"
                  className="auth-link-btn"
                  onClick={() => switchMode('register')}
                >
                  {t('registerNowLink')}
                </button>
              </p>
            </form>
          ) : (
            <form className="auth-form" autoComplete="off" noValidate onSubmit={handleRegister}>
              <div className="form-group">
                <label className="form-label" htmlFor="registerName">
                  {t('fullNameLabel')} <span className="req">*</span>
                </label>
                <input
                  type="text"
                  id="registerName"
                  className="form-input"
                  placeholder={t('recipientNamePh')}
                  autoComplete="name"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="registerEmail">
                  {t('emailLabel')} <span className="req">*</span>
                </label>
                <input
                  type="email"
                  id="registerEmail"
                  className="form-input"
                  placeholder="name@email.com"
                  autoComplete="email"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="registerPhone">
                  {t('phoneOptionalLabel')}
                </label>
                <input
                  type="tel"
                  id="registerPhone"
                  className="form-input"
                  placeholder={t('recipientPhonePh')}
                  autoComplete="tel"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="registerPassword">
                  {t('passwordLabel')} <span className="req">*</span>
                </label>
                <div className="password-field">
                  <input
                    type={showRegPw ? 'text' : SUPPORTS_TEXT_SECURITY ? 'text' : 'password'}
                    id="registerPassword"
                    className={`form-input ${!showRegPw && SUPPORTS_TEXT_SECURITY && regPassword ? 'password-masked' : ''}`}
                    placeholder={t('passwordMinPh')}
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowRegPw((v) => !v)}
                  >
                    {showRegPw ? t('hidePw') : t('showPw')}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="registerConfirmPassword">
                  {t('confirmPasswordLabel')} <span className="req">*</span>
                </label>
                <div className="password-field">
                  <input
                    type={showRegConfirm ? 'text' : SUPPORTS_TEXT_SECURITY ? 'text' : 'password'}
                    id="registerConfirmPassword"
                    className={`form-input ${!showRegConfirm && SUPPORTS_TEXT_SECURITY && regConfirm ? 'password-masked' : ''}`}
                    placeholder={t('confirmPasswordPh')}
                    autoComplete="off"
                    autoCorrect="off"
                    autoCapitalize="off"
                    spellCheck={false}
                    value={regConfirm}
                    onChange={(e) => setRegConfirm(e.target.value)}
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle-btn"
                    onClick={() => setShowRegConfirm((v) => !v)}
                  >
                    {showRegConfirm ? t('hidePw') : t('showPw')}
                  </button>
                </div>
              </div>

              <button type="submit" className="btn btn-primary btn-block btn-lg" disabled={submitting}>
                {submitting ? t('creatingAccount') : t('createAccountSubmit')}
              </button>

              <p className="auth-switch-text">
                {t('alreadyHaveAccount')}{' '}
                <button
                  type="button"
                  className="auth-link-btn"
                  onClick={() => switchMode('login')}
                >
                  {t('login')}
                </button>
              </p>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
