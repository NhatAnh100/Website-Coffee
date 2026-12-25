/**
 * HỘP THOẠI THÊM MỚI HOẶC CHỈNH SỬA MÓN NƯỚC (DRINKMODAL.JSX - CHỈ ADMIN)
 * - Cho phép nhập tên món, chọn loại nước, nhãn nổi bật (Best Seller / Mới / Signature...), giá bán
 * - Hỗ trợ bật chế độ Giảm giá (tự tính chéo giữa Giá sau giảm và % giảm giá)
 * - Hỗ trợ chọn ảnh từ kho có sẵn, tải ảnh từ máy tính (tự nén nhẹ) hoặc dán đường dẫn URL ảnh
 */
import React, { useEffect, useState } from 'react';
import { PRESET_IMAGES, compressImageFile, formatVND } from '../data/defaults.js';
import { useLanguage } from '../i18n/translations.js';

export default function DrinkModal({
  isOpen,
  editingDrink,
  categories,
  defaultCategoryId,
  onClose,
  onSave,
  onDelete,
  onToast
}) {
  const { t } = useLanguage();
  const [name, setName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [badge, setBadge] = useState('Mới');
  const [priceInput, setPriceInput] = useState('45000');
  const [isDiscountOn, setIsDiscountOn] = useState(false);
  const [salePriceInput, setSalePriceInput] = useState('');
  const [discountPercentInput, setDiscountPercentInput] = useState('');
  const [desc, setDesc] = useState('');
  const [selectedImage, setSelectedImage] = useState(PRESET_IMAGES[0].src);
  const [mediaTab, setMediaTab] = useState('preset');
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [saving, setSaving] = useState(false);

  // Nạp dữ liệu món cần sửa vào form (hoặc đặt form trống nếu đang thêm món mới)
  useEffect(() => {
    if (!isOpen) return;
    setMediaTab('preset');
    setImageUrlInput('');
    if (editingDrink) {
      setName(editingDrink.name || '');
      setCategoryId(editingDrink.categoryId || categories[0]?.id || '');
      setBadge(editingDrink.badge || '');
      const hasDiscount = Boolean(editingDrink.oldPrice && editingDrink.oldPrice > editingDrink.price);
      setIsDiscountOn(hasDiscount);
      if (hasDiscount) {
        setPriceInput(String(editingDrink.oldPrice));
        setSalePriceInput(String(editingDrink.price));
        setDiscountPercentInput(
          String(Math.round(((editingDrink.oldPrice - editingDrink.price) / editingDrink.oldPrice) * 100))
        );
      } else {
        setPriceInput(String(editingDrink.price));
        setSalePriceInput('');
        setDiscountPercentInput('');
      }
      setDesc(editingDrink.desc || '');
      setSelectedImage(editingDrink.image || PRESET_IMAGES[0].src);
    } else {
      setName('');
      setCategoryId(defaultCategoryId || categories[0]?.id || '');
      setBadge('Mới');
      setPriceInput('45000');
      setIsDiscountOn(false);
      setSalePriceInput('');
      setDiscountPercentInput('');
      setDesc('');
      setSelectedImage(PRESET_IMAGES[0].src);
    }
  }, [isOpen, editingDrink, categories, defaultCategoryId]);

  if (!isOpen) return null;

  const originalPrice = Math.round(Number(priceInput) || 0);
  const salePrice = Math.round(Number(salePriceInput) || 0);
  const validDiscount = isDiscountOn && originalPrice >= 1000 && salePrice >= 1000 && salePrice < originalPrice;
  const discountPct = validDiscount
    ? Math.round(((originalPrice - salePrice) / originalPrice) * 100)
    : 0;

  // Khi gõ "Giá sau giảm" -> tự động tính ra % giảm giá tương ứng
  const handleSalePriceChange = (val) => {
    setSalePriceInput(val);
    const num = Math.round(Number(val) || 0);
    if (originalPrice > 0 && num > 0 && num < originalPrice) {
      setDiscountPercentInput(String(Math.max(1, Math.round(((originalPrice - num) / originalPrice) * 100))));
    } else {
      setDiscountPercentInput('');
    }
  };

  // Khi gõ hoặc chọn nhanh "% giảm giá" -> tự động tính ra Giá sau giảm tương ứng
  const applyDiscountPercent = (pctRaw) => {
    const pct = Math.min(90, Math.max(1, Math.round(Number(pctRaw) || 0)));
    setDiscountPercentInput(pctRaw === '' ? '' : String(pct));
    if (originalPrice >= 1000 && pct > 0) {
      const computed = Math.max(1000, Math.round((originalPrice * (100 - pct)) / 100));
      setSalePriceInput(String(computed < originalPrice ? computed : Math.max(1000, originalPrice - 1000)));
    }
  };

  // Đọc & nén nhẹ tệp ảnh người dùng tải lên từ máy tính
  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const dataUrl = await compressImageFile(file);
      setSelectedImage(dataUrl);
      onToast('Đã tải ảnh nước uống lên thành công');
    } catch {
      onToast('Không thể đọc tệp ảnh này.', 'accent');
    }
  };

  // Kiểm tra hợp lệ tên món & giá bán trước khi gửi lưu lên Supabase
  const handleSubmit = async (e) => {
    e.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) {
      onToast('Vui lòng nhập tên nước uống.', 'accent');
      return;
    }
    if (!Number.isFinite(originalPrice) || originalPrice < 1000) {
      onToast('Vui lòng nhập giá hợp lệ (tối thiểu 1.000₫).', 'accent');
      return;
    }
    let finalPrice = originalPrice;
    let finalOldPrice = null;
    if (isDiscountOn) {
      if (!Number.isFinite(salePrice) || salePrice < 1000) {
        onToast('Vui lòng nhập giá sau giảm hợp lệ (tối thiểu 1.000₫).', 'accent');
        return;
      }
      if (salePrice >= originalPrice) {
        onToast('Giá sau giảm phải thấp hơn giá gốc.', 'accent');
        return;
      }
      finalOldPrice = originalPrice;
      finalPrice = salePrice;
    }

    setSaving(true);
    try {
      await onSave({
        id: editingDrink?.id || null,
        name: trimmedName,
        categoryId,
        price: finalPrice,
        oldPrice: finalOldPrice,
        badge,
        desc: desc.trim() || 'Hương vị thơm ngon, pha chế tươi mới theo yêu cầu.',
        image: selectedImage || PRESET_IMAGES[0].src
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      id="drinkModal"
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="drinkModalTitle"
    >
      <div className="modal-dialog modal-lg">
        <div className="modal-header">
          <div>
            <h3 id="drinkModalTitle" className="modal-title">
              {editingDrink ? t('editDrinkTitle') : t('addDrinkTitle')}
            </h3>
            <p className="modal-subtitle">{t('drinkModalSub')}</p>
          </div>
          <button className="icon-btn modal-close" aria-label="Close" onClick={onClose}>
            &times;
          </button>
        </div>

        <form className="modal-body" noValidate onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-col">
              <div className="form-group">
                <label htmlFor="drinkNameInput" className="form-label">
                  {t('drinkNameLabel')} <span className="req">*</span>
                </label>
                <input
                  type="text"
                  id="drinkNameInput"
                  className="form-input"
                  placeholder="VD: Trà Sữa Oolong Hạt Sen"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-row-2">
                <div className="form-group">
                  <label htmlFor="drinkCategoryInput" className="form-label">
                    Loại nước <span className="req">*</span>
                  </label>
                  <select
                    id="drinkCategoryInput"
                    className="form-input"
                    value={categoryId}
                    onChange={(e) => setCategoryId(e.target.value)}
                    required
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.icon || ''} {cat.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="drinkBadgeInput" className="form-label">
                    Nhãn nổi bật
                  </label>
                  <select
                    id="drinkBadgeInput"
                    className="form-input"
                    value={badge}
                    onChange={(e) => setBadge(e.target.value)}
                  >
                    <option value="">Không có nhãn</option>
                    <option value="Best Seller">Best Seller</option>
                    <option value="Mới">Mới</option>
                    <option value="Signature">Signature</option>
                    <option value="Yêu thích">Yêu thích</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="drinkPriceInput" className="form-label">
                  {isDiscountOn ? 'Giá gốc (VNĐ)' : 'Giá bán (VNĐ)'} <span className="req">*</span>
                </label>
                <div className="input-with-unit">
                  <input
                    type="number"
                    id="drinkPriceInput"
                    className="form-input"
                    placeholder="45000"
                    min="1000"
                    step="1000"
                    value={priceInput}
                    onChange={(e) => setPriceInput(e.target.value)}
                    required
                  />
                  <span className="unit-tag">₫</span>
                </div>
                <div className="quick-price-chips" aria-label="Chọn nhanh giá">
                  {[35000, 42000, 49000, 55000, 62000].map((val) => (
                    <button
                      key={val}
                      type="button"
                      className="price-chip"
                      onClick={() => setPriceInput(String(val))}
                    >
                      {val / 1000}k
                    </button>
                  ))}
                </div>
              </div>

              <div className="discount-panel">
                <div className="discount-panel-head">
                  <div>
                    <span className="discount-panel-title">Áp dụng giảm giá</span>
                    <span className="discount-panel-sub">
                      Bật để thiết lập giá gốc và giá sau khi giảm
                    </span>
                  </div>
                  <label className="switch" aria-label="Bật giảm giá cho sản phẩm">
                    <input
                      type="checkbox"
                      checked={isDiscountOn}
                      onChange={(e) => setIsDiscountOn(e.target.checked)}
                    />
                    <span className="slider" />
                  </label>
                </div>

                {isDiscountOn && (
                  <div className="discount-details">
                    <div className="form-row-2">
                      <div className="form-group mb-0">
                        <label htmlFor="drinkSalePriceInput" className="form-label">
                          Giá sau giảm (VNĐ) <span className="req">*</span>
                        </label>
                        <div className="input-with-unit">
                          <input
                            type="number"
                            id="drinkSalePriceInput"
                            className="form-input"
                            placeholder="39000"
                            min="1000"
                            step="100"
                            value={salePriceInput}
                            onChange={(e) => handleSalePriceChange(e.target.value)}
                          />
                          <span className="unit-tag">₫</span>
                        </div>
                      </div>
                      <div className="form-group mb-0">
                        <label htmlFor="drinkDiscountPercentInput" className="form-label">
                          Mức giảm (%)
                        </label>
                        <div className="input-with-unit">
                          <input
                            type="number"
                            id="drinkDiscountPercentInput"
                            className="form-input"
                            placeholder="15"
                            min="1"
                            max="90"
                            step="1"
                            value={discountPercentInput}
                            onChange={(e) => applyDiscountPercent(e.target.value)}
                          />
                          <span className="unit-tag">%</span>
                        </div>
                      </div>
                    </div>

                    <div className="quick-price-chips" aria-label="Chọn nhanh phần trăm giảm">
                      {[10, 15, 20, 25, 30].map((pct) => (
                        <button
                          key={pct}
                          type="button"
                          className="price-chip"
                          onClick={() => applyDiscountPercent(pct)}
                        >
                          -{pct}%
                        </button>
                      ))}
                    </div>

                    <div className={`discount-summary-bar ${validDiscount ? '' : 'is-invalid'}`}>
                      {validDiscount
                        ? `Giá gốc ${formatVND(originalPrice)} → Giảm ${formatVND(originalPrice - salePrice)} (-${discountPct}%) • Còn ${formatVND(salePrice)}`
                        : originalPrice >= 1000 && salePrice >= originalPrice
                          ? 'Giá sau giảm phải thấp hơn giá gốc.'
                          : 'Nhập đầy đủ giá gốc và giá sau giảm để xem mức giảm.'}
                    </div>
                  </div>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="drinkDescInput" className="form-label">
                  Mô tả hương vị
                </label>
                <textarea
                  id="drinkDescInput"
                  className="form-input form-textarea"
                  rows="3"
                  placeholder="VD: Trà ô long rang thơm kết hợp sữa tươi thanh béo và trân châu hoàng kim dai mềm..."
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                />
              </div>
            </div>

            <div className="form-col form-col-media">
              <label className="form-label">Hình ảnh nước uống</label>
              <div className="image-preview-box">
                <img
                  src={selectedImage || PRESET_IMAGES[0].src}
                  alt="Xem trước đồ uống"
                  onError={(e) => {
                    e.currentTarget.src = PRESET_IMAGES[0].src;
                  }}
                />
                <div className="preview-price-pill">
                  {validDiscount ? (
                    <>
                      <span className="preview-old-price">{formatVND(originalPrice)}</span>
                      <span>{formatVND(salePrice)}</span>
                      <span className="preview-discount-chip">-{discountPct}%</span>
                    </>
                  ) : (
                    <span>{originalPrice > 0 ? formatVND(originalPrice) : '0₫'}</span>
                  )}
                </div>
              </div>

              <div className="media-tabs" role="tablist">
                {[
                  { id: 'preset', label: 'Ảnh có sẵn' },
                  { id: 'upload', label: 'Tải ảnh lên' },
                  { id: 'url', label: 'Dán URL' }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    className={`media-tab ${mediaTab === tab.id ? 'active' : ''}`}
                    onClick={() => setMediaTab(tab.id)}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>

              {mediaTab === 'preset' && (
                <div className="media-pane">
                  <div className="preset-gallery">
                    {PRESET_IMAGES.map((img) => (
                      <button
                        key={img.src}
                        type="button"
                        className={`preset-thumb ${selectedImage === img.src ? 'selected' : ''}`}
                        title={img.label}
                        onClick={() => setSelectedImage(img.src)}
                      >
                        <img src={img.src} alt={img.label} />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {mediaTab === 'upload' && (
                <div className="media-pane">
                  <label className="upload-dropzone" htmlFor="drinkImageFileInput">
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                      <polyline points="17 8 12 3 7 8" />
                      <line x1="12" y1="3" x2="12" y2="15" />
                    </svg>
                    <span>Chọn ảnh từ máy tính (PNG, JPG, WEBP)</span>
                    <input
                      type="file"
                      id="drinkImageFileInput"
                      accept="image/*"
                      className="sr-only"
                      onChange={handleFileChange}
                    />
                  </label>
                </div>
              )}

              {mediaTab === 'url' && (
                <div className="media-pane">
                  <input
                    type="url"
                    className="form-input"
                    placeholder="https://example.com/drink.jpg"
                    value={imageUrlInput}
                    onChange={(e) => {
                      const val = e.target.value;
                      setImageUrlInput(val);
                      if (val.trim()) setSelectedImage(val.trim());
                    }}
                  />
                  <span className="field-hint">Dán đường dẫn trực tiếp đến ảnh đồ uống.</span>
                </div>
              )}
            </div>
          </div>

          <div className="modal-footer">
            {editingDrink ? (
              <button
                type="button"
                className="btn btn-danger-ghost"
                onClick={() => onDelete(editingDrink.id)}
              >
                {t('deleteDrinkBtn')}
              </button>
            ) : (
              <span />
            )}
            <div className="modal-footer-right">
              <button type="button" className="btn btn-outline" onClick={onClose}>
                {t('cancelBtn')}
              </button>
              <button type="submit" className="btn btn-primary" disabled={saving}>
                {saving
                  ? t('savingBtn')
                  : editingDrink
                    ? t('updateDrinkSubmit')
                    : t('addDrinkSubmit')}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
