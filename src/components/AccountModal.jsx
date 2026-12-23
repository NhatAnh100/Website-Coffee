import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { formatDateVi, getUserInitial } from '../data/defaults.js';

export default function AccountModal({
  isOpen,
  user,
  profile,
  isAdmin,
  onClose,
  onProfileSaved,
  onToast,
  onLogout
}) {
  const [activeTab, setActiveTab] = useState('profile'); // 'profile' | 'password'
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [savingPw, setSavingPw] = useState(false);

  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen || !user) return;
    setActiveTab('profile');
    setError('');
    setFullName(
      profile?.full_name || user?.user_metadata?.full_name || user?.email?.split('@')[0] || ''
    );
    setPhone(profile?.phone || user?.user_metadata?.phone || '');
    setAddress(profile?.address || '');
    setNewPassword('');
    setConfirmPassword('');
    setShowPw(false);
  }, [isOpen, user, profile]);

  if (!isOpen || !user) return null;

  const displayName =
    fullName.trim() ||
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.email?.split('@')[0] ||
    'Khách hàng';
  const email = profile?.email || user?.email || '';
  const joinedAt = profile?.created_at || user?.created_at;

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setError('');
    const cleanName = fullName.trim();
    const cleanPhone = phone.trim();
    const cleanAddress = address.trim();

    if (cleanName.length < 2) {
      setError('Vui lòng nhập họ và tên (tối thiểu 2 ký tự).');
      return;
    }
    if (cleanPhone && !/^[\d\s.+-]{9,14}$/.test(cleanPhone)) {
      setError('Số điện thoại chưa đúng định dạng (9–12 chữ số).');
      return;
    }

    setSavingProfile(true);
    try {
      const updated = {
        id: user.id,
        full_name: cleanName,
        phone: cleanPhone,
        address: cleanAddress,
        email
      };

      const { error: dbErr } = await supabase
        .from('profiles')
        .upsert(updated, { onConflict: 'id' });

      if (dbErr) {
        setError(`Không thể lưu thông tin: ${dbErr.message}`);
        return;
      }

      // Sync display name & phone into auth metadata as well
      await supabase.auth.updateUser({
        data: { full_name: cleanName, phone: cleanPhone }
      });

      onProfileSaved({ ...profile, ...updated });
      onToast('Đã cập nhật thông tin tài khoản thành công!');
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    setError('');
    if (newPassword.length < 6) {
      setError('Mật khẩu mới cần tối thiểu 6 ký tự.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Mật khẩu nhập lại chưa khớp.');
      return;
    }

    setSavingPw(true);
    try {
      const { error: pwErr } = await supabase.auth.updateUser({
        password: newPassword
      });
      if (pwErr) {
        setError(pwErr.message || 'Không thể đổi mật khẩu. Vui lòng thử lại.');
        return;
      }
      setNewPassword('');
      setConfirmPassword('');
      onToast('Đổi mật khẩu thành công!');
      setActiveTab('profile');
    } finally {
      setSavingPw(false);
    }
  };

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
              Thông tin tài khoản
            </h3>
            <p className="modal-subtitle">Chỉnh sửa hồ sơ cá nhân &amp; bảo mật</p>
          </div>
          <button className="icon-btn modal-close" aria-label="Đóng" onClick={onClose}>
            &times;
          </button>
        </div>

        <div className="modal-body">
          <div className="account-profile-card">
            <div className="account-avatar-lg">{getUserInitial(displayName)}</div>
            <div className="account-profile-info">
              <div className="user-dropdown-name-row">
                <strong>{displayName}</strong>
                {isAdmin && <span className="admin-role-badge">Admin</span>}
              </div>
              <span>{email}</span>
              <small>
                {joinedAt ? `Tham gia: ${formatDateVi(joinedAt)}` : 'Thành viên Hà Phương Tea'}
              </small>
            </div>
          </div>

          <div className="auth-tabs" role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'profile'}
              className={`auth-tab ${activeTab === 'profile' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('profile');
                setError('');
              }}
            >
              Thông tin cá nhân
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'password'}
              className={`auth-tab ${activeTab === 'password' ? 'active' : ''}`}
              onClick={() => {
                setActiveTab('password');
                setError('');
              }}
            >
              Đổi mật khẩu
            </button>
          </div>

          {error && (
            <div className="auth-error" role="alert">
              {error}
            </div>
          )}

          {activeTab === 'profile' ? (
            <form className="auth-form" noValidate onSubmit={handleSaveProfile}>
              <div className="form-group">
                <label className="form-label" htmlFor="accountEmailInput">
                  Email đăng nhập
                </label>
                <input
                  type="email"
                  id="accountEmailInput"
                  className="form-input form-input-readonly"
                  value={email}
                  readOnly
                  disabled
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="accountFullNameInput">
                  Họ và tên <span className="req">*</span>
                </label>
                <input
                  type="text"
                  id="accountFullNameInput"
                  className="form-input"
                  placeholder="Nhập họ và tên của bạn"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="accountPhoneInput">
                  Số điện thoại
                </label>
                <input
                  type="tel"
                  id="accountPhoneInput"
                  className="form-input"
                  placeholder="VD: 0901 234 567"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="accountAddressInput">
                  Địa chỉ giao hàng mặc định
                </label>
                <textarea
                  id="accountAddressInput"
                  className="form-input form-textarea"
                  rows="2"
                  placeholder="Số nhà, tên đường, phường/xã, quận/huyện..."
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-block btn-lg"
                disabled={savingProfile}
              >
                {savingProfile ? 'Đang lưu...' : 'Lưu thông tin'}
              </button>
            </form>
          ) : (
            <form className="auth-form" noValidate onSubmit={handleChangePassword}>
              <div className="form-group">
                <label className="form-label" htmlFor="accountNewPw">
                  Mật khẩu mới <span className="req">*</span>
                </label>
                <div className="password-field">
                  <input
                    type={showPw ? 'text' : 'password'}
                    id="accountNewPw"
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
                    onClick={() => setShowPw((v) => !v)}
                  >
                    {showPw ? 'Ẩn' : 'Hiện'}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="accountConfirmPw">
                  Nhập lại mật khẩu mới <span className="req">*</span>
                </label>
                <input
                  type={showPw ? 'text' : 'password'}
                  id="accountConfirmPw"
                  className="form-input"
                  placeholder="Nhập lại mật khẩu mới"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-block btn-lg"
                disabled={savingPw}
              >
                {savingPw ? 'Đang cập nhật...' : 'Cập nhật mật khẩu'}
              </button>
            </form>
          )}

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
