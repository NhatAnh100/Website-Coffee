/**
 * FILE KHỞI ĐỘNG ỨNG DỤNG REACT (ENTRY POINT)
 * - Gắn toàn bộ giao diện React (<App />) vào thẻ <div id="root"> trong index.html
 * - Bọc <LanguageProvider> ở ngoài cùng để toàn bộ web dùng chung chế độ song ngữ VI / EN
 * - Đăng ký Service Worker (PWA) để cài đặt web thành ứng dụng trên điện thoại
 */
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { LanguageProvider } from './i18n/translations.js';
import './styles.css';

// Khởi chạy ứng dụng React và hiển thị lên trình duyệt
ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <LanguageProvider>
      <App />
    </LanguageProvider>
  </React.StrictMode>
);

// Đăng ký Service Worker để hỗ trợ cài đặt ứng dụng (PWA) trên điện thoại / máy tính
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((err) => {
      console.warn('Service Worker registration skipped:', err);
    });
  });
}
