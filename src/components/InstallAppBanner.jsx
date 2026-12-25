/**
 * THANH GỢI Ý CÀI ĐẶT ỨNG DỤNG PWA LÊN ĐIỆN THOẠI (INSTALLAPPBANNER.JSX)
 * - Tự nhận diện trình duyệt Android/Chrome (bật popup cài trực tiếp) hoặc iPhone/Safari (hiện hướng dẫn 3 bước)
 * - Tự ẩn đi nếu người dùng đã mở web dưới dạng App toàn màn hình (standalone)
 */
import React, { useEffect, useState } from 'react';
import { useLanguage } from '../i18n/translations.js';

// Kiểm tra xem web có đang chạy như ứng dụng cài ngoài màn hình chính (PWA) hay không
function isRunningStandalone() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    window.navigator.standalone === true
  );
}

// Kiểm tra xem thiết bị có phải iPhone / iPad (iOS) không
function isIosDevice() {
  return /iphone|ipad|ipod/i.test(window.navigator.userAgent);
}

export default function InstallAppBanner({ onToast }) {
  const { t } = useLanguage();
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [installed, setInstalled] = useState(() => isRunningStandalone());
  const [dismissed, setDismissed] = useState(() => {
    try {
      return sessionStorage.getItem('hpt_pwa_dismissed') === '1';
    } catch {
      return false;
    }
  });
  const [showGuideModal, setShowGuideModal] = useState(false);

  const isIos = isIosDevice();

  // Lắng nghe sự kiện trình duyệt cho phép cài PWA và sự kiện cài hoàn tất
  useEffect(() => {
    const onBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const onInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
      setShowGuideModal(false);
      onToast?.('Đã cài ứng dụng Hà Phương Tea lên thiết bị thành công!');
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, [onToast]);

  if (installed) return null;

  const canShowBanner = !dismissed && (Boolean(deferredPrompt) || isIos);

  // Bấm nút "Cài ngay": gọi hộp thoại cài của Android/Chrome hoặc mở hướng dẫn cho iPhone
  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      if (outcome === 'accepted') {
        setDeferredPrompt(null);
      }
    } else {
      setShowGuideModal(true);
    }
  };

  const handleDismiss = () => {
    setDismissed(true);
    try {
      sessionStorage.setItem('hpt_pwa_dismissed', '1');
    } catch {
      // ignore
    }
  };

  return (
    <>
      {canShowBanner && (
        <div className="pwa-install-pill" role="region" aria-label="Cài ứng dụng Hà Phương Tea">
          <img src="./icons/icon-192.png" alt="Icon Hà Phương Tea" className="pwa-install-icon" />
          <div className="pwa-install-copy">
            <strong>{t('pwaTitle')}</strong>
            <span>{t('pwaSub')}</span>
          </div>
          <button
            type="button"
            className="btn btn-primary btn-sm pwa-install-btn"
            onClick={handleInstallClick}
          >
            {t('pwaInstallNow')}
          </button>
          <button
            type="button"
            className="pwa-dismiss-btn"
            aria-label="Ẩn gợi ý cài app"
            onClick={handleDismiss}
          >
            &times;
          </button>
        </div>
      )}

      {showGuideModal && (
        <div
          className="modal-overlay"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwaGuideTitle"
        >
          <div className="modal-dialog modal-sm">
            <div className="modal-header">
              <div>
                <h3 id="pwaGuideTitle" className="modal-title">
                  Cài app Hà Phương Tea
                </h3>
                <p className="modal-subtitle">
                  {isIos ? 'Hướng dẫn cài nhanh trên iPhone / iPad' : 'Hướng dẫn cài trên điện thoại'}
                </p>
              </div>
              <button
                className="icon-btn modal-close"
                aria-label="Đóng"
                onClick={() => setShowGuideModal(false)}
              >
                &times;
              </button>
            </div>
            <div className="modal-body">
              <div className="pwa-guide-steps">
                {isIos ? (
                  <>
                    <div className="pwa-guide-step">
                      <span className="pwa-step-num">1</span>
                      <div>
                        <strong>Mở bằng trình duyệt Safari</strong>
                        <p>Bấm nút <b>Chia sẻ (biểu tượng ô vuông có mũi tên lên ⬆️)</b> ở thanh dưới cùng.</p>
                      </div>
                    </div>
                    <div className="pwa-guide-step">
                      <span className="pwa-step-num">2</span>
                      <div>
                        <strong>Chọn &ldquo;Thêm vào MH chính&rdquo;</strong>
                        <p>Cuộn xuống bấm <b>Thêm vào màn hình chính (Add to Home Screen)</b>.</p>
                      </div>
                    </div>
                    <div className="pwa-guide-step">
                      <span className="pwa-step-num">3</span>
                      <div>
                        <strong>Bấm &ldquo;Thêm&rdquo; ở góc trên phải</strong>
                        <p>Icon <b>Hà Phương Tea</b> sẽ xuất hiện ngay ngoài màn hình chính và mở toàn màn hình như app thật!</p>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="pwa-guide-step">
                      <span className="pwa-step-num">1</span>
                      <div>
                        <strong>Mở menu trình duyệt (dấu ⋮ góc trên phải)</strong>
                        <p>Dùng trình duyệt Chrome hoặc Edge trên điện thoại Android.</p>
                      </div>
                    </div>
                    <div className="pwa-guide-step">
                      <span className="pwa-step-num">2</span>
                      <div>
                        <strong>Chọn &ldquo;Cài đặt ứng dụng&rdquo;</strong>
                        <p>Bấm <b>Cài đặt ứng dụng (Install app)</b> → xác nhận <b>Cài đặt</b>.</p>
                      </div>
                    </div>
                  </>
                )}
              </div>
              <button
                type="button"
                className="btn btn-primary btn-block"
                onClick={() => setShowGuideModal(false)}
              >
                Đã hiểu
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
