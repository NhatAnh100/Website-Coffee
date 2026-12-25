/**
 * HỘP THOẠI THÔNG TIN TÀI KHOẢN & PHÂN QUYỀN ADMIN (ACCOUNTMODAL.JSX)
 * - Tab "Thông tin": xem mã thành viên (ID001, ID002...), sửa họ tên, SĐT và địa chỉ giao hàng mặc định
 * - Tab "Đổi mật khẩu": đổi mật khẩu đăng nhập mới trực tiếp trên web
 * - Tab "Quản lý Admin" (chỉ hiện với Admin): xem danh sách thành viên và cấp / gỡ quyền Admin bằng email
 */
import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { formatDateVi, getUserInitial } from '../data/defaults.js';
import { useLanguage } from '../i18n/translations.js';

// Kiểm tra hỗ trợ che mật khẩu bằng CSS để tắt popup tạo mật khẩu tự động của Chrome
const SUPPORTS_TEXT_SECURITY =
  typeof CSS !== 'undefined' &&
  typeof CSS.supports === 'function' &&
  CSS.supports('-webkit-text-security', 'disc');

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
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState('profile'); // 'profile' | 'password' | 'admins'
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [savingPw, setSavingPw] = useState(false);

  // Admin Management State
  const [members, setMembers] = useState([]);
  const [adminUserIds, setAdminUserIds] = useState(new Set());
  const [loadingMembers, setLoadingMembers] = useState(false);
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [busyAdminId, setBusyAdminId] = useState(null);

  const [error, setError] = useState('');

  // Tải danh sách toàn bộ thành viên & ai đang có quyền Admin (chỉ gọi khi Admin mở tab Quản lý Admin)
  const fetchMembersAndAdmins = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingMembers(true);
    try {
      const [{ data: profileRows }, { data: adminRows }] = await Promise.all([
        supabase
          .from('profiles')
          .select('id, user_code, full_name, email, phone, created_at')
          .order('user_code', { ascending: true }),
        supabase.from('admin_users').select('user_id, email, user_code')
      ]);

      setMembers(Array.isArray(profileRows) ? profileRows : []);
      setAdminUserIds(new Set((adminRows || []).map((r) => r.user_id)));
    } finally {
      setLoadingMembers(false);
    }
  }, [isAdmin]);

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
    setNewAdminEmail('');
  }, [isOpen, user, profile]);

  useEffect(() => {
    if (isOpen && isAdmin && activeTab === 'admins') {
      fetchMembersAndAdmins();
    }
  }, [isOpen, isAdmin, activeTab, fetchMembersAndAdmins]);

  if (!isOpen || !user) return null;

  const displayName =
    fullName.trim() ||
    profile?.full_name ||
    user?.user_metadata?.full_name ||
    user?.email?.split('@')[0] ||
    'Khách hàng';
  const email = profile?.email || user?.email || '';
  const userCode = profile?.user_code || '';
  const joinedAt = profile?.created_at || user?.created_at;

  // Lưu thay đổi hồ sơ cá nhân (Họ tên, SĐT, Địa chỉ mặc định) lên bảng profiles Supabase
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

      const { data: savedRow, error: dbErr } = await supabase
        .from('profiles')
        .upsert(updated, { onConflict: 'id' })
        .select('*')
        .single();

      if (dbErr) {
        setError(`Không thể lưu thông tin: ${dbErr.message}`);
        return;
      }

      await supabase.auth.updateUser({
        data: { full_name: cleanName, phone: cleanPhone }
      });

      onProfileSaved(savedRow || { ...profile, ...updated });
      onToast('Đã cập nhật thông tin tài khoản thành công!');
    } finally {
      setSavingProfile(false);
    }
  };

  // Đổi mật khẩu mới cho tài khoản đang đăng nhập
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

  // Cấp quyền Quản trị viên (Admin) cho 1 thành viên
  const grantAdminToMember = async (member) => {
    setError('');
    setBusyAdminId(member.id);
    try {
      const { error: insErr } = await supabase.from('admin_users').insert({
        user_id: member.id,
        email: member.email,
        user_code: member.user_code || ''
      });
      if (insErr) {
        setError(`Không thể cấp quyền Admin: ${insErr.message}`);
        return;
      }
      setAdminUserIds((prev) => new Set([...prev, member.id]));
      onToast(`Đã cấp quyền Admin cho ${member.user_code} (${member.email})!`);
    } finally {
      setBusyAdminId(null);
    }
  };

  // Gỡ quyền Quản trị viên (Admin) của 1 thành viên (không cho tự gỡ chính mình)
  const revokeAdminFromMember = async (member) => {
    if (member.id === user.id) return;
    if (!window.confirm(`Bạn có chắc muốn gỡ quyền Admin của ${member.email}?`)) return;
    setError('');
    setBusyAdminId(member.id);
    try {
      const { error: delErr } = await supabase
        .from('admin_users')
        .delete()
        .eq('user_id', member.id);
      if (delErr) {
        setError(`Không thể gỡ quyền Admin: ${delErr.message}`);
        return;
      }
      setAdminUserIds((prev) => {
        const next = new Set(prev);
        next.delete(member.id);
        return next;
      });
      onToast(`Đã gỡ quyền Admin của ${member.user_code} (${member.email}).`, 'accent');
    } finally {
      setBusyAdminId(null);
    }
  };

  // Tìm thành viên theo email nhập vào và cấp quyền Admin nhanh
  const handleAddAdminByEmail = async (e) => {
    e.preventDefault();
    setError('');
    const targetEmail = newAdminEmail.trim().toLowerCase();
    if (!targetEmail || !targetEmail.includes('@')) {
      setError('Vui lòng nhập email hợp lệ.');
      return;
    }

    const found = members.find((m) => String(m.email || '').toLowerCase() === targetEmail);
    if (!found) {
      setError('Không tìm thấy tài khoản nào với email này. Người đó cần đăng ký tài khoản trên web trước.');
      return;
    }
    if (adminUserIds.has(found.id)) {
      setError(`Tài khoản ${found.user_code} (${found.email}) đã là Admin rồi.`);
      return;
    }

    await grantAdminToMember(found);
    setNewAdminEmail('');
  };

  return (
    <div
      id="accountModal"
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="accountModalTitle"
    >
      <div className={`modal-dialog ${isAdmin && activeTab === 'admins' ? 'modal-md' : 'modal-sm'}`}>
        <div className="modal-header">
          <div>
            <h3 id="accountModalTitle" className="modal-title">
              {t('accountModalTitle')}
            </h3>
            <p className="modal-subtitle">{t('accountModalSub')}</p>
          </div>
          <button className="icon-btn modal-close" aria-label="Close" onClick={onClose}>
            &times;
          </button>
        </div>

        <div className="modal-body">
          <div className="account-profile-card">
            <div className="account-avatar-lg">{getUserInitial(displayName)}</div>
            <div className="account-profile-info">
              <div className="user-dropdown-name-row">
                <strong>{displayName}</strong>
                {userCode && <span className="user-code-badge">{userCode}</span>}
                {isAdmin && <span className="admin-role-badge">Admin</span>}
              </div>
              <span>{email}</span>
              <small>
                {joinedAt ? `${t('joinedPrefix')} ${formatDateVi(joinedAt)}` : t('memberTagline')}
              </small>
            </div>
          </div>

          <div
            className={`auth-tabs ${isAdmin ? 'auth-tabs-3' : ''}`}
            role="tablist"
          >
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
              {t('tabProfile')}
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
              {t('tabPassword')}
            </button>
            {isAdmin && (
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'admins'}
                className={`auth-tab ${activeTab === 'admins' ? 'active' : ''}`}
                onClick={() => {
                  setActiveTab('admins');
                  setError('');
                }}
              >
                {t('tabAdmins')}
              </button>
            )}
          </div>

          {error && (
            <div className="auth-error" role="alert">
              {error}
            </div>
          )}

          {activeTab === 'profile' ? (
            <form className="auth-form" noValidate onSubmit={handleSaveProfile}>
              <div className="form-row-2">
                <div className="form-group">
                  <label className="form-label" htmlFor="accountCodeInput">
                    {t('memberCodeLabel')}
                  </label>
                  <input
                    type="text"
                    id="accountCodeInput"
                    className="form-input form-input-readonly"
                    value={userCode || '...'}
                    readOnly
                    disabled
                  />
                </div>
                <div className="form-group">
                  <label className="form-label" htmlFor="accountPhoneInput">
                    {t('phoneLabel')}
                  </label>
                  <input
                    type="tel"
                    id="accountPhoneInput"
                    className="form-input"
                    placeholder={t('recipientPhonePh')}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="accountEmailInput">
                  {t('loginEmailLabel')}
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
                  {t('fullNameLabel')} <span className="req">*</span>
                </label>
                <input
                  type="text"
                  id="accountFullNameInput"
                  className="form-input"
                  placeholder={t('recipientNamePh')}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="accountAddressInput">
                  {t('defaultAddressLabel')}
                </label>
                <textarea
                  id="accountAddressInput"
                  className="form-input form-textarea"
                  rows="2"
                  placeholder={t('deliveryAddressPh')}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                />
              </div>

              <button
                type="submit"
                className="btn btn-primary btn-block btn-lg"
                disabled={savingProfile}
              >
                {savingProfile ? t('savingBtn') : t('saveInfoBtn')}
              </button>
            </form>
          ) : activeTab === 'password' ? (
            <form className="auth-form" autoComplete="off" noValidate onSubmit={handleChangePassword}>
              <div className="form-group">
                <label className="form-label" htmlFor="accountNewPw">
                  {t('newPasswordLabel')} <span className="req">*</span>
                </label>
                <div className="password-field">
                  <input
                    type={showPw ? 'text' : SUPPORTS_TEXT_SECURITY ? 'text' : 'password'}
                    id="accountNewPw"
                    className={`form-input ${!showPw && SUPPORTS_TEXT_SECURITY && newPassword ? 'password-masked' : ''}`}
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
                    onClick={() => setShowPw((v) => !v)}
                  >
                    {showPw ? t('hidePw') : t('showPw')}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="accountConfirmPw">
                  {t('confirmNewPasswordLabel')} <span className="req">*</span>
                </label>
                <input
                  type={showPw ? 'text' : SUPPORTS_TEXT_SECURITY ? 'text' : 'password'}
                  id="accountConfirmPw"
                  className={`form-input ${!showPw && SUPPORTS_TEXT_SECURITY && confirmPassword ? 'password-masked' : ''}`}
                  placeholder={t('confirmPasswordPh')}
                  autoComplete="off"
                  autoCorrect="off"
                  autoCapitalize="off"
                  spellCheck={false}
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
                {savingPw ? t('updatingBtn') : t('updatePwBtn')}
              </button>
            </form>
          ) : (
            <div className="admin-manage-box">
              <form className="admin-add-row" onSubmit={handleAddAdminByEmail}>
                <input
                  type="email"
                  className="form-input"
                  placeholder={t('addAdminPh')}
                  value={newAdminEmail}
                  onChange={(e) => setNewAdminEmail(e.target.value)}
                  required
                />
                <button type="submit" className="btn btn-primary btn-sm" disabled={Boolean(busyAdminId)}>
                  {t('addAdminBtn')}
                </button>
              </form>

              <div className="admin-members-list">
                {loadingMembers ? (
                  <div className="account-orders-empty">{t('loadingMembers')}</div>
                ) : members.length === 0 ? (
                  <div className="account-orders-empty">{t('noMembers')}</div>
                ) : (
                  members.map((m) => {
                    const memberIsAdmin = adminUserIds.has(m.id);
                    const isSelf = m.id === user.id;
                    return (
                      <div key={m.id} className="admin-member-row">
                        <div className="admin-member-info">
                          <div className="user-dropdown-name-row">
                            <span className="user-code-badge">{m.user_code || 'ID---'}</span>
                            <strong>{m.full_name || m.email}</strong>
                            {memberIsAdmin && <span className="admin-role-badge">Admin</span>}
                          </div>
                          <span className="admin-member-email">
                            {m.email}
                            {m.phone ? ` • ${m.phone}` : ''}
                          </span>
                        </div>
                        <div className="admin-member-action">
                          {isSelf ? (
                            <span className="admin-self-tag">{t('youTag')}</span>
                          ) : memberIsAdmin ? (
                            <button
                              type="button"
                              className="btn btn-danger-ghost btn-sm"
                              disabled={busyAdminId === m.id}
                              onClick={() => revokeAdminFromMember(m)}
                            >
                              {t('revokeAdminBtn')}
                            </button>
                          ) : (
                            <button
                              type="button"
                              className="btn btn-soft btn-sm"
                              disabled={busyAdminId === m.id}
                              onClick={() => grantAdminToMember(m)}
                            >
                              {t('grantAdminBtn')}
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          <div className="modal-footer account-modal-footer">
            <button type="button" className="btn btn-danger-ghost btn-block" onClick={onLogout}>
              {t('logout')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
