/**
 * COMPONENT TRUNG TÂM ĐIỀU PHỐI TOÀN BỘ WEBSITE (APP.JSX)
 * - Quản lý chuyển trang giữa: Trang chủ (#trang-chu), Thức uống (#thuc-don), Đơn hàng (#don-hang)
 * - Quản lý dữ liệu thực đơn, giỏ hàng, tài khoản đăng nhập, phân quyền Admin và đơn hàng trên Supabase
 * - Điều khiển đóng/mở toàn bộ các hộp thoại (Đăng nhập, Tài khoản, Đặt món, Sửa món, Giỏ hàng...)
 */
import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from './lib/supabase.js';
import {
  CART_STORAGE_KEY,
  DEFAULT_CATEGORIES,
  DEFAULT_DRINKS,
  formatVND,
  mapCategoryFromDb,
  mapDrinkFromDb,
  slugify
} from './data/defaults.js';
import Header from './components/Header.jsx';
import HomeView from './components/HomeView.jsx';
import MenuView from './components/MenuView.jsx';
import OrdersView from './components/OrdersView.jsx';
import DrinkModal from './components/DrinkModal.jsx';
import CategoryModal from './components/CategoryModal.jsx';
import OrderModal from './components/OrderModal.jsx';
import CartDrawer from './components/CartDrawer.jsx';
import AuthModal from './components/AuthModal.jsx';
import AccountModal from './components/AccountModal.jsx';
import InstallAppBanner from './components/InstallAppBanner.jsx';
import { useLanguage } from './i18n/translations.js';

// Đọc đường dẫn #hash trên thanh địa chỉ trình duyệt để xác định trang đang mở
function getViewFromHash() {
  if (window.location.hash === '#thuc-don') return 'menu';
  if (window.location.hash === '#don-hang') return 'orders';
  return 'home';
}

export default function App() {
  const { lang } = useLanguage();
  const isEn = lang === 'en';

  // === TRẠNG THÁI DỮ LIỆU CHÍNH (TRANG HIỆN TẠI, THỰC ĐƠN, GIỎ HÀNG) ===
  const [currentView, setCurrentView] = useState(getViewFromHash);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [drinks, setDrinks] = useState(DEFAULT_DRINKS);
  const [cart, setCart] = useState(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      const parsed = saved ? JSON.parse(saved) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  // === TRẠNG THÁI BỘ LỌC & CHẾ ĐỘ SỬA GIÁ NHANH CỦA THỰC ĐƠN ===
  const [activeCategoryId, setActiveCategoryId] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('default');
  const [quickPriceMode, setQuickPriceMode] = useState(false);
  const [flashedDrinkId, setFlashedDrinkId] = useState(null);

  // === TRẠNG THÁI ĐÓNG / MỞ CÁC HỘP THOẠI & NGĂN KÉO GIỎ HÀNG ===
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkingOut, setCheckingOut] = useState(false);
  const [drinkModalState, setDrinkModalState] = useState({ open: false, drinkId: null });
  const [categoryModalOpen, setCategoryModalOpen] = useState(false);
  const [orderDrinkId, setOrderDrinkId] = useState(null);
  const [authModalState, setAuthModalState] = useState({ open: false, mode: 'login' });
  const [accountModalOpen, setAccountModalOpen] = useState(false);

  // === TRẠNG THÁI TÀI KHOẢN, QUYỀN ADMIN & DANH SÁCH ĐƠN HÀNG TỪ SUPABASE ===
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [orders, setOrders] = useState([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [highlightOrderId, setHighlightOrderId] = useState(null);

  // === DANH SÁCH THÔNG BÁO NỔI (TOAST) GÓC DƯỚI MÀN HÌNH ===
  const [toasts, setToasts] = useState([]);

  // Hiển thị thông báo nổi và tự ẩn sau 3.2 giây
  const showToast = useCallback((message, variant = 'success') => {
    const id = `${Date.now()}-${Math.random()}`;
    setToasts((prev) => [...prev, { id, message, variant }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  }, []);

  // Tạo hiệu ứng nhấp nháy nổi bật thẻ món vừa sửa xong
  const flashDrinkCard = useCallback((drinkId) => {
    setFlashedDrinkId(drinkId);
    setTimeout(() => setFlashedDrinkId(null), 900);
  }, []);

  // Đồng bộ class body khi bật/tắt chế độ sửa giá trực tiếp
  useEffect(() => {
    document.body.classList.toggle('quick-price-active', quickPriceMode);
    return () => document.body.classList.remove('quick-price-active');
  }, [quickPriceMode]);

  // Tự động lưu giỏ hàng vào bộ nhớ trình duyệt mỗi khi giỏ thay đổi
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage errors
    }
  }, [cart]);

  // Lắng nghe sự kiện đổi #hash trên thanh địa chỉ (bấm nút Back/Forward trình duyệt)
  useEffect(() => {
    const onHashChange = () => {
      setCurrentView(getViewFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Nhấn phím ESC để đóng nhanh các hộp thoại / ngăn kéo đang mở
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setDrinkModalState({ open: false, drinkId: null });
        setCategoryModalOpen(false);
        setOrderDrinkId(null);
        setAuthModalState((prev) => ({ ...prev, open: false }));
        setAccountModalOpen(false);
        setCartOpen(false);
        setMobileSidebarOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  // Tải danh mục và toàn bộ thực đơn món nước từ Supabase
  const fetchMenuFromSupabase = useCallback(async () => {
    const [catRes, drinkRes] = await Promise.all([
      supabase.from('categories').select('*').order('sort_order', { ascending: true }).order('created_at', { ascending: true }),
      supabase.from('drinks').select('*').order('created_at', { ascending: false })
    ]);

    if (!catRes.error && Array.isArray(catRes.data) && catRes.data.length > 0) {
      setCategories(catRes.data.map(mapCategoryFromDb));
    }
    if (!drinkRes.error && Array.isArray(drinkRes.data) && drinkRes.data.length > 0) {
      setDrinks(drinkRes.data.map(mapDrinkFromDb));
    }
  }, []);

  // Tải hồ sơ cá nhân, kiểm tra quyền Admin và tải danh sách đơn hàng từ Supabase
  const fetchUserData = useCallback(async (authUser) => {
    if (!authUser) {
      setProfile(null);
      setIsAdmin(false);
      setQuickPriceMode(false);
      setOrders([]);
      return;
    }

    const [{ data: prof }, { data: adminRow }] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', authUser.id).maybeSingle(),
      supabase.from('admin_users').select('user_id').eq('user_id', authUser.id).maybeSingle()
    ]);

    const adminFlag = Boolean(adminRow);
    setIsAdmin(adminFlag);
    if (!adminFlag) {
      setQuickPriceMode(false);
    }

    if (prof) {
      setProfile(prof);
    } else {
      const fallbackName =
        authUser.user_metadata?.full_name || authUser.email?.split('@')[0] || 'Thành viên';
      const newProfile = {
        id: authUser.id,
        full_name: fallbackName,
        phone: authUser.user_metadata?.phone || '',
        email: authUser.email || ''
      };
      await supabase.from('profiles').upsert(newProfile, { onConflict: 'id' });
      setProfile(newProfile);
    }

    setLoadingOrders(true);
    let ordersQuery = supabase
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(adminFlag ? 500 : 100);

    if (!adminFlag) {
      ordersQuery = ordersQuery.eq('user_id', authUser.id);
    }

    const { data: orderRows } = await ordersQuery;
    setOrders(Array.isArray(orderRows) ? orderRows : []);
    setLoadingOrders(false);
  }, []);

  // Chạy 1 lần khi mở web: tải thực đơn, kiểm tra phiên đăng nhập & xử lý link xác thực/đổi mật khẩu từ email
  useEffect(() => {
    fetchMenuFromSupabase();

    // Handle email confirmation redirect errors cleanly in Vietnamese
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ''));
    const hashErrorCode = hashParams.get('error_code');
    const hashErrorDesc = hashParams.get('error_description');
    if (hashErrorCode || hashParams.get('error')) {
      const msg =
        hashErrorCode === 'otp_expired'
          ? 'Link xác nhận email đã hết hạn hoặc đã được dùng trước đó. Bạn hãy thử đăng nhập hoặc bấm gửi lại email xác nhận nhé.'
          : `Không thể xác nhận email: ${hashErrorDesc || 'Vui lòng thử lại.'}`;
      showToast(msg, 'accent');
      window.history.replaceState(null, '', '#trang-chu');
    }

    const isEmailConfirmRedirect =
      hashParams.has('access_token') ||
      new URLSearchParams(window.location.search).has('code');

    supabase.auth.getSession().then(({ data }) => {
      const sessionUser = data.session?.user || null;
      setUser(sessionUser);
      fetchUserData(sessionUser);
      if (isEmailConfirmRedirect && sessionUser) {
        showToast('Xác nhận email thành công! Chào mừng bạn đến với Hà Phương Tea.');
        window.history.replaceState(null, '', `${window.location.pathname}#trang-chu`);
      }
    });

    const isRecoveryRedirect = hashParams.get('type') === 'recovery';

    const {
      data: { subscription }
    } = supabase.auth.onAuthStateChange((event, session) => {
      const sessionUser = session?.user || null;
      setUser(sessionUser);
      fetchUserData(sessionUser);
      if (event === 'PASSWORD_RECOVERY' || (event === 'SIGNED_IN' && isRecoveryRedirect)) {
        setAuthModalState({ open: true, mode: 'reset' });
        window.history.replaceState(null, '', `${window.location.pathname}#trang-chu`);
      } else if (event === 'SIGNED_IN' && isEmailConfirmRedirect && sessionUser) {
        window.history.replaceState(null, '', `${window.location.pathname}#trang-chu`);
      }
    });

    return () => subscription.unsubscribe();
  }, [fetchMenuFromSupabase, fetchUserData, showToast]);

  // Hàm chuyển giữa 3 màn hình: Trang chủ ('home'), Thực đơn ('menu'), Đơn hàng ('orders')
  const switchView = (viewName, categoryId = null) => {
    const target = viewName === 'menu' ? 'menu' : viewName === 'orders' ? 'orders' : 'home';
    setCurrentView(target);
    if (categoryId) setActiveCategoryId(categoryId);
    const nextHash =
      target === 'menu' ? '#thuc-don' : target === 'orders' ? '#don-hang' : '#trang-chu';
    if (window.location.hash !== nextHash) {
      window.history.replaceState(null, '', nextHash);
    }
    if (target === 'orders' && user) {
      fetchUserData(user);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Kiểm tra quyền Admin trước khi cho phép thêm/sửa/xóa món hoặc duyệt đơn hàng
  const requireAuthForAdmin = (actionLabel) => {
    if (user && isAdmin) return true;
    if (!user) {
      showToast(
        isEn
          ? 'Please sign in with an Admin account to perform this action.'
          : `Vui lòng đăng nhập bằng tài khoản Admin để ${actionLabel}.`,
        'accent'
      );
      setAuthModalState({ open: true, mode: 'login' });
      return false;
    }
    showToast(
      isEn
        ? 'Only Admin accounts have permission for this action.'
        : `Chỉ tài khoản Quản trị viên (Admin) mới có quyền ${actionLabel}.`,
      'accent'
    );
    return false;
  };

  // === QUẢN LÝ THỰC ĐƠN (CHỈ ADMIN - ĐỒNG BỘ LÊN SUPABASE) ===
  // Lưu món mới hoặc cập nhật thông tin món hiện có
  const handleSaveDrink = async (payload) => {
    if (!requireAuthForAdmin('lưu thay đổi thực đơn')) return;

    if (payload.id) {
      const { error } = await supabase
        .from('drinks')
        .update({
          name: payload.name,
          category_id: payload.categoryId,
          price: payload.price,
          old_price: payload.oldPrice,
          badge: payload.badge,
          description: payload.desc,
          image: payload.image
        })
        .eq('id', payload.id);

      if (error) {
        showToast(`Lỗi lưu món: ${error.message}`, 'accent');
        return;
      }

      setDrinks((prev) =>
        prev.map((d) => (d.id === payload.id ? { ...d, ...payload } : d))
      );
      setDrinkModalState({ open: false, drinkId: null });
      flashDrinkCard(payload.id);
      showToast(`Đã cập nhật "${payload.name}" (${formatVND(payload.price)})`);
    } else {
      const newId = `drink-${Date.now()}`;
      const { error } = await supabase.from('drinks').insert({
        id: newId,
        name: payload.name,
        category_id: payload.categoryId,
        price: payload.price,
        old_price: payload.oldPrice,
        badge: payload.badge,
        description: payload.desc,
        image: payload.image
      });

      if (error) {
        showToast(`Lỗi thêm món: ${error.message}`, 'accent');
        return;
      }

      const created = { ...payload, id: newId };
      setDrinks((prev) => [created, ...prev]);
      if (activeCategoryId !== 'all' && activeCategoryId !== payload.categoryId) {
        setActiveCategoryId(payload.categoryId);
      }
      setDrinkModalState({ open: false, drinkId: null });
      flashDrinkCard(newId);
      showToast(`Đã thêm "${payload.name}" vào thực đơn!`);
    }
  };

  // Xóa 1 món nước khỏi thực đơn Supabase
  const handleDeleteDrink = async (drinkId) => {
    if (!requireAuthForAdmin('xóa món')) return;
    const drink = drinks.find((d) => d.id === drinkId);
    if (!drink) return;
    if (!window.confirm(`Bạn có chắc muốn xóa "${drink.name}" khỏi thực đơn?`)) return;

    const { error } = await supabase.from('drinks').delete().eq('id', drinkId);
    if (error) {
      showToast(`Lỗi xóa món: ${error.message}`, 'accent');
      return;
    }

    setDrinks((prev) => prev.filter((d) => d.id !== drinkId));
    setDrinkModalState({ open: false, drinkId: null });
    showToast(`Đã xóa "${drink.name}" khỏi thực đơn.`, 'accent');
  };

  // Cập nhật nhanh giá 1 món trực tiếp trên thẻ món (chế độ Sửa giá nhanh)
  const handleSaveInlinePrice = async (drinkId, rawVal) => {
    if (!requireAuthForAdmin('cập nhật giá')) return false;
    if (!Number.isFinite(rawVal) || rawVal < 1000) {
      showToast('Vui lòng nhập giá hợp lệ (tối thiểu 1.000₫).', 'accent');
      return false;
    }
    const drink = drinks.find((d) => d.id === drinkId);
    if (!drink) return false;

    const newPrice = Math.round(rawVal);
    const newOldPrice = drink.oldPrice && drink.oldPrice > newPrice ? drink.oldPrice : null;

    const { error } = await supabase
      .from('drinks')
      .update({ price: newPrice, old_price: newOldPrice })
      .eq('id', drinkId);

    if (error) {
      showToast(`Lỗi cập nhật giá: ${error.message}`, 'accent');
      return false;
    }

    setDrinks((prev) =>
      prev.map((d) => (d.id === drinkId ? { ...d, price: newPrice, oldPrice: newOldPrice } : d))
    );
    flashDrinkCard(drinkId);
    showToast(`Đã cập nhật giá "${drink.name}" thành ${formatVND(newPrice)}`);
    return true;
  };

  // Tăng hoặc giảm giá hàng loạt cho tất cả món đang hiển thị
  const handleBulkPriceDelta = async (delta, targetDrinks) => {
    if (!requireAuthForAdmin('chỉnh giá hàng loạt')) return;
    if (!targetDrinks || targetDrinks.length === 0) return;

    const updates = targetDrinks.map((drink) => {
      const updatedPrice = Math.max(5000, drink.price + delta);
      const updatedOldPrice =
        drink.oldPrice && drink.oldPrice > updatedPrice ? drink.oldPrice : null;
      return { id: drink.id, price: updatedPrice, oldPrice: updatedOldPrice };
    });

    const results = await Promise.all(
      updates.map((u) =>
        supabase
          .from('drinks')
          .update({ price: u.price, old_price: u.oldPrice })
          .eq('id', u.id)
      )
    );

    if (results.some((r) => r.error)) {
      showToast('Một số món chưa cập nhật được giá. Vui lòng thử lại.', 'accent');
      return;
    }

    const updateMap = new Map(updates.map((u) => [u.id, u]));
    setDrinks((prev) =>
      prev.map((d) => {
        const hit = updateMap.get(d.id);
        return hit ? { ...d, price: hit.price, oldPrice: hit.oldPrice } : d;
      })
    );
    const label = delta > 0 ? `+${formatVND(delta)}` : `-${formatVND(Math.abs(delta))}`;
    showToast(`Đã điều chỉnh ${label} cho ${updates.length} đồ uống`);
  };

  // Tạo loại nước (danh mục) mới lên Supabase
  const handleSaveCategory = async ({ name, icon }) => {
    if (!requireAuthForAdmin('thêm loại nước mới')) return;
    const baseId = slugify(name);
    const id = categories.some((c) => c.id === baseId)
      ? `${baseId}-${Date.now().toString().slice(-3)}`
      : baseId;
    const desc = `Các món ${name.toLowerCase()} thơm ngon đặc biệt`;

    const { error } = await supabase.from('categories').insert({
      id,
      name,
      icon,
      description: desc,
      sort_order: categories.length + 1
    });

    if (error) {
      showToast(`Lỗi thêm loại nước: ${error.message}`, 'accent');
      return;
    }

    setCategories((prev) => [...prev, { id, name, icon, desc }]);
    setActiveCategoryId(id);
    setCategoryModalOpen(false);
    showToast(`Đã thêm loại nước "${name}"`);
  };

  // === QUẢN LÝ GIỎ HÀNG & ĐẶT ĐƠN HÀNG (LƯU LÊN SUPABASE) ===
  // Thêm ly nước đã chọn size/đường/đá/topping vào giỏ (tự gộp số lượng nếu trùng y hệt)
  const handleAddToCart = (cartItem) => {
    setCart((prev) => {
      const existingIdx = prev.findIndex(
        (item) =>
          item.drinkId === cartItem.drinkId &&
          item.size === cartItem.size &&
          item.sugar === cartItem.sugar &&
          item.ice === cartItem.ice &&
          JSON.stringify(item.toppings) === JSON.stringify(cartItem.toppings)
      );
      if (existingIdx !== -1) {
        return prev.map((item, idx) =>
          idx === existingIdx ? { ...item, qty: item.qty + cartItem.qty } : item
        );
      }
      return [...prev, cartItem];
    });
    setOrderDrinkId(null);
    showToast(
      isEn
        ? `Added ${cartItem.qty}x "${cartItem.name}" to cart`
        : `Đã thêm ${cartItem.qty} ly "${cartItem.name}" vào giỏ hàng`
    );
  };

  // Xóa 1 dòng khỏi giỏ hàng
  const handleRemoveCartItem = (index) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  };

  // Tăng/giảm số lượng ly trong giỏ hàng (nếu về 0 thì tự xóa)
  const handleChangeCartQty = (index, delta) => {
    setCart((prev) =>
      prev
        .map((item, i) => (i === index ? { ...item, qty: item.qty + delta } : item))
        .filter((item) => item.qty > 0)
    );
  };

  // Gửi đơn hàng lên bảng orders trên Supabase & lưu lại SĐT/địa chỉ vào hồ sơ khách
  const handleCheckout = async (deliveryInfo) => {
    if (cart.length === 0 || checkingOut) return false;
    const total = cart.reduce((sum, item) => sum + item.unitPrice * item.qty, 0);
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    const itemsSummary = cart
      .map((item) => `${item.qty}x ${item.name} (${item.size})`)
      .join(', ');
    const customerName =
      deliveryInfo?.customerName ||
      profile?.full_name ||
      user?.user_metadata?.full_name ||
      user?.email?.split('@')[0] ||
      'Khách lẻ';
    const customerPhone = deliveryInfo?.customerPhone || '';
    const deliveryAddress = deliveryInfo?.deliveryAddress || '';
    const paymentMethod = deliveryInfo?.paymentMethod || 'cod';
    const note = deliveryInfo?.note || '';

    setCheckingOut(true);
    try {
      const orderPayload = {
        user_id: user ? user.id : null,
        customer_name: customerName,
        customer_phone: customerPhone,
        delivery_address: deliveryAddress,
        payment_method: paymentMethod,
        note,
        total_items: count,
        total_price: total,
        items: cart,
        items_summary: itemsSummary,
        status: 'pending'
      };

      let createdCode = '';
      let createdId = null;
      if (user) {
        const { data, error } = await supabase
          .from('orders')
          .insert(orderPayload)
          .select('id, order_code')
          .single();
        if (error) {
          showToast(`Không thể lưu đơn hàng: ${error.message}`, 'accent');
          return false;
        }
        createdId = data?.id || null;
        createdCode = data?.order_code || '';

        // Remember delivery phone & address in user profile for faster future orders
        await supabase.from('profiles').upsert(
          {
            id: user.id,
            full_name: customerName,
            phone: customerPhone,
            address: deliveryAddress,
            email: user.email || profile?.email || ''
          },
          { onConflict: 'id' }
        );
      } else {
        const { error } = await supabase.from('orders').insert(orderPayload);
        if (error) {
          showToast(`Không thể lưu đơn hàng: ${error.message}`, 'accent');
          return false;
        }
      }

      setCart([]);
      setCartOpen(false);
      if (user) {
        await fetchUserData(user);
        setHighlightOrderId(createdId);
        switchView('orders');
        setTimeout(() => setHighlightOrderId(null), 2600);
      }
      const codeLabel = createdCode ? ` #${createdCode}` : '';
      const customerNote = user ? (isEn ? ` for ${customerName}` : ` cho ${customerName}`) : '';
      showToast(
        isEn
          ? `Order placed${codeLabel} (${count} cup${count > 1 ? 's' : ''} • ${formatVND(total)})${customerNote}! We are preparing your drinks.`
          : `Đặt hàng thành công${codeLabel} (${count} ly • ${formatVND(total)})${customerNote}! Quán đang chuẩn bị nước cho bạn.`
      );
      return true;
    } finally {
      setCheckingOut(false);
    }
  };

  // Hủy đơn hàng kèm lý do hủy (khách chỉ hủy được đơn đang chờ xác nhận)
  const handleCancelOrder = async (orderId, orderCode, cancelReason = '') => {
    if (!user) return;
    const cleanReason = String(cancelReason || '').trim();
    const cancelledBy = isAdmin ? 'admin' : 'customer';
    let query = supabase
      .from('orders')
      .update({
        status: 'cancelled',
        cancel_reason: cleanReason,
        cancelled_by: cancelledBy
      })
      .eq('id', orderId);
    if (!isAdmin) {
      query = query.eq('user_id', user.id);
    }
    const { error } = await query;

    if (error) {
      showToast(
        isEn ? `Could not cancel order: ${error.message}` : `Không thể hủy đơn: ${error.message}`,
        'accent'
      );
      return;
    }

    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, status: 'cancelled', cancel_reason: cleanReason, cancelled_by: cancelledBy }
          : o
      )
    );
    showToast(isEn ? `Cancelled Order #${orderCode}.` : `Đã hủy Đơn #${orderCode}.`, 'accent');
  };

  // Admin chuyển trạng thái đơn hàng (Chờ xác nhận / Đang pha chế / Hoàn thành / Đã hủy kèm lý do)
  const handleAdminUpdateOrderStatus = async (
    orderId,
    orderCode,
    nextStatus,
    statusLabel,
    cancelReason = ''
  ) => {
    if (!requireAuthForAdmin('duyệt trạng thái đơn hàng')) return;
    const updatePayload =
      nextStatus === 'cancelled'
        ? {
            status: 'cancelled',
            cancel_reason: String(cancelReason || '').trim(),
            cancelled_by: 'admin'
          }
        : {
            status: nextStatus,
            cancel_reason: '',
            cancelled_by: ''
          };

    const { error } = await supabase
      .from('orders')
      .update(updatePayload)
      .eq('id', orderId);

    if (error) {
      showToast(
        isEn ? `Could not update status: ${error.message}` : `Không thể cập nhật trạng thái: ${error.message}`,
        'accent'
      );
      return;
    }

    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, ...updatePayload } : o))
    );
    showToast(
      isEn
        ? `Order #${orderCode} updated to "${statusLabel}"!`
        : `Đơn #${orderCode} đã chuyển sang "${statusLabel}"!`
    );
  };

  // Đặt lại toàn bộ các ly nước từ 1 đơn hàng cũ vào giỏ hàng hiện tại
  const handleReorder = (items, orderCode) => {
    if (!Array.isArray(items) || items.length === 0) return;
    setCart((prev) => {
      const next = [...prev];
      items.forEach((raw) => {
        const normalized = {
          drinkId: raw.drinkId || `reorder-${Date.now()}`,
          name: raw.name,
          image: raw.image || 'assets/brown-sugar-boba.jpg',
          size: raw.size || 'M',
          sugar: raw.sugar || '70% đường',
          ice: raw.ice || 'Đá vừa',
          toppings: Array.isArray(raw.toppings) ? raw.toppings : [],
          unitPrice: Number(raw.unitPrice) || 0,
          qty: Number(raw.qty) || 1
        };
        const idx = next.findIndex(
          (it) =>
            it.drinkId === normalized.drinkId &&
            it.size === normalized.size &&
            it.sugar === normalized.sugar &&
            it.ice === normalized.ice &&
            JSON.stringify(it.toppings) === JSON.stringify(normalized.toppings)
        );
        if (idx !== -1) {
          next[idx] = { ...next[idx], qty: next[idx].qty + normalized.qty };
        } else {
          next.push(normalized);
        }
      });
      return next;
    });
    setCartOpen(true);
    showToast(
      isEn
        ? `Added items from Order #${orderCode} back to cart!`
        : `Đã thêm lại món từ Đơn #${orderCode} vào giỏ hàng!`
    );
  };

  // Đăng xuất khỏi tài khoản Supabase hiện tại
  const handleLogout = async () => {
    const name = profile?.full_name || user?.email || '';
    await supabase.auth.signOut();
    setAccountModalOpen(false);
    showToast(
      isEn
        ? name
          ? `Signed out from ${name}.`
          : 'Signed out.'
        : name
          ? `Đã đăng xuất khỏi tài khoản ${name}.`
          : 'Đã đăng xuất.'
    );
  };

  // Tính tổng số ly trong giỏ & tổng số đơn đang chờ xác nhận (hiển thị trên Header)
  const cartCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const pendingOrdersCount = orders.filter((o) => !o.status || o.status === 'pending').length;
  const editingDrink = drinkModalState.drinkId
    ? drinks.find((d) => d.id === drinkModalState.drinkId) || null
    : null;
  const orderDrink = orderDrinkId ? drinks.find((d) => d.id === orderDrinkId) || null : null;
  const orderDrinkCategory = orderDrink
    ? categories.find((c) => c.id === orderDrink.categoryId) || null
    : null;

  return (
    <>
      {/* Lớp nền tối mờ phía sau khi mở menu danh mục trên điện thoại */}
      <div
        id="sidebarBackdrop"
        className={`backdrop ${mobileSidebarOpen ? 'show' : ''}`}
        aria-hidden={!mobileSidebarOpen}
        onClick={() => setMobileSidebarOpen(false)}
      />

      {/* Thanh tiêu đề trên cùng (Logo, Tab điều hướng, Nút VI/EN, Tài khoản, Giỏ hàng) */}
      <Header
        currentView={currentView}
        onSwitchView={(v) => switchView(v)}
        cartCount={cartCount}
        ordersCount={pendingOrdersCount}
        onOpenCart={() => setCartOpen(true)}
        user={user}
        profile={profile}
        isAdmin={isAdmin}
        onOpenAuth={(mode) => setAuthModalState({ open: true, mode })}
        onOpenAccount={() => {
          if (user) fetchUserData(user);
          setAccountModalOpen(true);
        }}
        onLogout={handleLogout}
      />

      {/* Hiển thị trang tương ứng: Trang chủ / Đơn hàng / Thực đơn */}
      {currentView === 'home' ? (
        <HomeView
          isActive={currentView === 'home'}
          categories={categories}
          drinks={drinks}
          onGoMenu={() => switchView('menu')}
          onSelectCategory={(catId) => switchView('menu', catId)}
          onOrderDrink={(drinkId) => setOrderDrinkId(drinkId)}
        />
      ) : currentView === 'orders' ? (
        <OrdersView
          user={user}
          isAdmin={isAdmin}
          orders={orders}
          loadingOrders={loadingOrders}
          highlightOrderId={highlightOrderId}
          onOpenAuth={(mode) => setAuthModalState({ open: true, mode })}
          onGoMenu={() => switchView('menu')}
          onRefreshOrders={() => user && fetchUserData(user)}
          onReorder={handleReorder}
          onCancelOrder={handleCancelOrder}
          onAdminUpdateStatus={handleAdminUpdateOrderStatus}
        />
      ) : (
        <MenuView
          isActive={currentView === 'menu'}
          isAdmin={isAdmin}
          categories={categories}
          drinks={drinks}
          activeCategoryId={activeCategoryId}
          onSelectCategory={setActiveCategoryId}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          sortBy={sortBy}
          onSortChange={setSortBy}
          quickPriceMode={quickPriceMode}
          onToggleQuickPrice={(enabled) => {
            if (enabled && !requireAuthForAdmin('sửa giá trực tiếp')) return;
            setQuickPriceMode(enabled);
          }}
          flashedDrinkId={flashedDrinkId}
          mobileSidebarOpen={mobileSidebarOpen}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          onCloseMobileSidebar={() => setMobileSidebarOpen(false)}
          onOpenAddCategory={() => {
            if (requireAuthForAdmin('thêm loại nước mới')) setCategoryModalOpen(true);
          }}
          onOpenAddDrink={() => {
            if (requireAuthForAdmin('thêm món nước mới')) {
              setDrinkModalState({ open: true, drinkId: null });
            }
          }}
          onOpenEditDrink={(drinkId) => {
            if (requireAuthForAdmin('chỉnh sửa món nước')) {
              setDrinkModalState({ open: true, drinkId });
            }
          }}
          onDeleteDrink={handleDeleteDrink}
          onSaveInlinePrice={handleSaveInlinePrice}
          onBulkPriceDelta={handleBulkPriceDelta}
          onOrderDrink={(drinkId) => setOrderDrinkId(drinkId)}
        />
      )}

      {/* Các hộp thoại (Modal) và Ngăn kéo Giỏ hàng */}
      <DrinkModal
        isOpen={drinkModalState.open}
        editingDrink={editingDrink}
        categories={categories}
        defaultCategoryId={activeCategoryId !== 'all' ? activeCategoryId : categories[0]?.id || ''}
        onClose={() => setDrinkModalState({ open: false, drinkId: null })}
        onSave={handleSaveDrink}
        onDelete={handleDeleteDrink}
        onToast={showToast}
      />

      <CategoryModal
        isOpen={categoryModalOpen}
        onClose={() => setCategoryModalOpen(false)}
        onSave={handleSaveCategory}
      />

      <OrderModal
        drink={orderDrink}
        category={orderDrinkCategory}
        onClose={() => setOrderDrinkId(null)}
        onConfirm={handleAddToCart}
      />

      <CartDrawer
        isOpen={cartOpen}
        cart={cart}
        user={user}
        profile={profile}
        checkingOut={checkingOut}
        onClose={() => setCartOpen(false)}
        onRemoveItem={handleRemoveCartItem}
        onChangeQty={handleChangeCartQty}
        onCheckout={handleCheckout}
      />

      <AuthModal
        isOpen={authModalState.open}
        initialMode={authModalState.mode}
        onClose={() => setAuthModalState((prev) => ({ ...prev, open: false }))}
        onAuthSuccess={(msg) => showToast(msg)}
      />

      <AccountModal
        isOpen={accountModalOpen}
        user={user}
        profile={profile}
        isAdmin={isAdmin}
        onClose={() => setAccountModalOpen(false)}
        onProfileSaved={(updatedProfile) => setProfile(updatedProfile)}
        onToast={showToast}
        onLogout={handleLogout}
      />

      {/* Thanh gợi ý cài đặt ứng dụng PWA trên điện thoại */}
      <InstallAppBanner onToast={showToast} />

      {/* Khu vực hiển thị các thông báo nổi (Toast) */}
      <div id="toastContainer" className="toast-container" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`toast ${t.variant === 'accent' ? 'toast-accent' : ''}`}>
            <span className="toast-dot" />
            <span>{t.message}</span>
          </div>
        ))}
      </div>
    </>
  );
}
