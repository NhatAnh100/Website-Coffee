/**
 * HỘP THOẠI TẠO LOẠI NƯỚC / DANH MỤC MỚI (CATEGORYMODAL.JSX - CHỈ ADMIN)
 * - Cho phép Admin nhập tên loại thức uống mới (VD: Đá Xay, Soda...) và chọn 1 biểu tượng emoji đại diện
 */
import React, { useEffect, useState } from 'react';
import { CATEGORY_ICONS } from '../data/defaults.js';
import { useLanguage } from '../i18n/translations.js';

export default function CategoryModal({ isOpen, onClose, onSave }) {
  const { t } = useLanguage();
  const [name, setName] = useState('');
  const [icon, setIcon] = useState(CATEGORY_ICONS[0]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setName('');
      setIcon(CATEGORY_ICONS[0]);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  // Gửi tên loại nước và icon mới tạo lên Supabase
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      await onSave({ name: name.trim(), icon });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      id="categoryModal"
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="categoryModalTitle"
    >
      <div className="modal-dialog modal-sm">
        <div className="modal-header">
          <div>
            <h3 id="categoryModalTitle" className="modal-title">
              {t('addCategoryTitle')}
            </h3>
            <p className="modal-subtitle">{t('addCategorySub')}</p>
          </div>
          <button className="icon-btn modal-close" aria-label="Close" onClick={onClose}>
            &times;
          </button>
        </div>

        <form className="modal-body" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="newCategoryNameInput" className="form-label">
              {t('categoryNameLabel')} <span className="req">*</span>
            </label>
            <input
              type="text"
              id="newCategoryNameInput"
              className="form-input"
              placeholder="VD: Đá Xay, Nước Ép, Soda..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
              required
            />
          </div>

          <div className="form-group">
            <span className="form-label">Biểu tượng</span>
            <div className="icon-picker">
              {CATEGORY_ICONS.map((ic) => (
                <button
                  key={ic}
                  type="button"
                  className={`icon-choice ${ic === icon ? 'selected' : ''}`}
                  onClick={() => setIcon(ic)}
                >
                  {ic}
                </button>
              ))}
            </div>
          </div>

          <div className="modal-footer">
            <span />
            <div className="modal-footer-right">
              <button type="button" className="btn btn-outline" onClick={onClose}>
                {t('cancelBtn')}
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving || !name.trim()}>
                {saving ? t('creatingBtn') : t('addCategorySubmit')}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
