/**
 * HỆ THỐNG SONG NGỮ TIẾNG VIỆT / TIẾNG ANH (VI | EN)
 * - Chứa toàn bộ từ điển chữ hiển thị trên website cho cả Tiếng Việt (vi) và Tiếng Anh (en)
 * - Cung cấp LanguageProvider & hook useLanguage() để mọi trang/component tự đổi ngôn ngữ tức thì
 * - Lưu ngôn ngữ người dùng đã chọn vào localStorage để mở lại web vẫn nhớ
 */
import React, { createContext, useContext, useEffect, useState } from 'react';

// Khóa lưu ngôn ngữ đang chọn trong trình duyệt
const LANG_STORAGE_KEY = 'ha_phuong_tea_lang_v1';

// Bản dịch Tiếng Anh cho các loại nước mặc định
const DEFAULT_CATEGORY_EN = {
  'tra-sua': {
    name: 'Milk Tea',
    desc: 'Rich roasted tea with creamy milk and handcrafted chewy boba pearls'
  },
  'tra-trai-cay': {
    name: 'Fruit Tea',
    desc: 'Refreshing cold-brewed tea infused with fresh seasonal sliced fruits'
  },
  'matcha-kem-muoi': {
    name: 'Matcha & Cheese Foam',
    desc: 'Japanese Uji Matcha topped with velvety salted cream cheese foam'
  },
  'ca-phe': {
    name: 'Specialty Coffee',
    desc: 'Artisan-roasted Robusta & Arabica beans with bold, smooth finish'
  },
  'sua-tuoi': {
    name: 'Fresh Milk & Ice Blended',
    desc: 'Pasteurized fresh milk paired with mashed taro and soft toppings'
  }
};

// Bản dịch Tiếng Anh cho 8 món nước mặc định ban đầu
const DEFAULT_DRINK_EN = {
  'drink-1': {
    name: 'Brown Sugar Boba Milk Tea',
    desc: 'Creamy fresh milk swirled with slow-cooked caramel brown sugar and chewy boba pearls.'
  },
  'drink-2': {
    name: 'Roasted Oolong Golden Boba',
    desc: 'Aromatic lightly roasted Oolong tea topped with silky milk foam and crispy golden boba.'
  },
  'drink-3': {
    name: 'Fresh Peach Orange Lemongrass Tea',
    desc: 'Chilled black tea with sweet crispy peach slices, fresh orange, and fragrant lemongrass.'
  },
  'drink-4': {
    name: 'Mulberry Crystal Jasmine Tea',
    desc: 'Sweet-tart Dalat mulberry jam over refreshing jasmine tea with crunchy crystal jelly.'
  },
  'drink-5': {
    name: 'Rose Lychee White Tea',
    desc: 'Delicate rose aroma blended with juicy lychees and light, refreshing white tea.'
  },
  'drink-6': {
    name: 'Uji Matcha Salted Cheese Foam',
    desc: 'Rich umami Japanese Uji Matcha, chilled fresh milk, and whipped salted cheese foam.'
  },
  'drink-7': {
    name: 'Salted Cream Phin Coffee',
    desc: 'Bold Vietnamese phin coffee crowned with savory sea-salt cream and dusted cocoa.'
  },
  'drink-8': {
    name: 'Mashed Taro Fresh Milk',
    desc: 'Creamy freshly mashed taro swirled into cold fresh milk with chewy taro mochi.'
  }
};

// Bản dịch Tiếng Anh cho các nhãn nổi bật, mức đường, mức đá và topping
const BADGE_EN = {
  'Best Seller': 'Best Seller',
  'Mới': 'New',
  Signature: 'Signature',
  'Yêu thích': 'Favorite'
};

const SUGAR_EN = {
  '0% đường': '0% sugar',
  '30% đường': '30% sugar',
  '50% đường': '50% sugar',
  '70% đường': '70% sugar',
  '100% đường': '100% sugar'
};

const ICE_EN = {
  'Không đá': 'No ice',
  'Ít đá': 'Less ice',
  'Đá vừa': 'Regular ice',
  'Nhiều đá': 'Extra ice'
};

const TOPPING_EN = {
  'Trân châu đường đen': 'Brown sugar boba',
  'Kem phô mai muối': 'Salted cheese foam',
  'Thạch pha lê giòn': 'Crystal jelly',
  'Pudding trứng mềm': 'Silky egg pudding'
};

// Bộ từ điển toàn bộ câu chữ trên giao diện (vi: Tiếng Việt, en: Tiếng Anh)
export const TRANSLATIONS = {
  vi: {
    pageTitle: 'Hà Phương Tea — Trà Sữa & Đồ Uống Thủ Công',
    navHome: 'Trang chủ',
    navMenu: 'Thức uống',
    navOrders: 'Đơn hàng',
    orderNowShort: 'Đặt nước ngay',
    login: 'Đăng nhập',
    register: 'Đăng ký',
    memberFallback: 'Thành viên',
    orderListMenu: 'Danh sách đơn hàng',
    accountInfoMenu: 'Thông tin tài khoản',
    logout: 'Đăng xuất',
    cartAria: 'Mở giỏ hàng',

    // HomeView
    heroEyebrow: 'Hà Phương Tea • Trà sữa & Đồ uống thủ công',
    heroTitleLine1: 'Đậm vị trà nguyên bản,',
    heroTitleEm: 'ngọt dịu tinh tế',
    heroTitleLine2: 'từng ngụm',
    heroSubtitle:
      'Thưởng thức hương trà Ô Long rang mộc, trân châu đường đen nấu chậm dẻo thơm, trà trái cây tươi và matcha kem muối chuẩn vị mỗi ngày.',
    heroOrderBtn: 'Chọn món nước ngay',
    heroFeaturedBtn: 'Xem món nổi bật',
    perk1Title: '100% Lá trà tuyển chọn',
    perk1Sub: 'Ủ tươi mới mỗi ngày',
    perk2Title: 'Trân châu nấu thủ công',
    perk2Sub: 'Mềm dẻo đậm vị đường đen',
    perk3Title: 'Giao nhanh 20 phút',
    perk3Sub: 'Giữ trọn hương vị mát lạnh',
    bobaHintIdle: 'Bấm vào ly để lắc trân châu',
    bobaHintShake: 'Đang lắc trân châu trong ly... 🧋',
    featuredKicker: 'Best Seller & Món Mới',
    featuredHeading: 'Hương vị được yêu thích nhất',
    viewAllMenu: 'Xem toàn bộ thực đơn',
    chooseDrink: 'Chọn mua',
    catKicker: 'Bộ sưu tập đồ uống',
    catHeading: 'Khám phá theo từng loại nước',
    itemsCountUnit: 'món',
    footerSub: 'Trà sữa & Đồ uống thủ công • Mở cửa 08:00 – 22:30 mỗi ngày',
    footerAddressLabel: 'Địa chỉ quán:',
    footerHotlineLabel: 'Hotline đặt nước:',

    // MenuView & Promo
    sidebarLabel: 'Phân loại nước uống',
    addCategoryBtn: 'Thêm loại',
    allDrinks: 'Tất cả đồ uống',
    allDrinksSubtitle: 'Hiển thị toàn bộ thực đơn hiện có tại Hà Phương Tea',
    searchResultPrefix: 'Kết quả tìm kiếm cho',
    categoryDefaultDesc: 'Danh mục nước uống chọn lọc',
    drinkDefaultDesc: 'Hương vị thơm ngon, pha chế tươi mới theo yêu cầu.',
    addDrinkBtn: 'Thêm nước uống',
    searchMenuPlaceholder: 'Tìm trà sữa, trà trái cây, matcha, cà phê...',
    sortDefault: 'Sắp xếp: Nổi bật',
    sortPriceAsc: 'Giá: Thấp → Cao',
    sortPriceDesc: 'Giá: Cao → Thấp',
    sortNameAsc: 'Tên: A → Z',
    editPriceBtn: 'Sửa giá',
    bulkBadge: 'Chế độ chỉnh sửa giá',
    bulkHint:
      'Bấm trực tiếp vào giá của từng món để sửa ngay, hoặc tăng/giảm nhanh toàn bộ danh mục đang xem:',
    doneBtn: 'Xong',
    savePriceBtn: 'Lưu giá',
    cancelBtn: 'Hủy',
    emptyMenuTitle: 'Không tìm thấy nước uống phù hợp',
    emptyMenuSub: 'Thử đổi từ khóa tìm kiếm, chọn loại nước khác hoặc thêm món mới vào thực đơn.',
    viewAllDrinksBtn: 'Xem tất cả món',
    promoOrderNow: 'Đặt ngay',
    promoDiscount: 'Giảm',
    promoNew: '✨ Món Mới Ra Mắt',
    promoNewChip: '✨ Mới ra mắt',
    promoBest: '🔥 Món Hot • Best Seller',
    promoBestChip: '🔥 Bán chạy nhất',
    promoSig: '⭐ Signature Đặc Biệt',
    promoSigChip: '⭐ Độc quyền tại Hà Phương Tea',
    promoFav: '💛 Khách Hàng Yêu Thích',
    promoFavChip: '💛 Đánh giá 4.9★',
    promoDefault: '🍹 Đề Xuất Hôm Nay',
    promoDefaultChip: '🍹 Pha chế tươi mới',

    // OrderModal
    orderModalTitle: 'Tùy chọn đồ uống',
    chooseSize: 'Chọn kích cỡ',
    sizeStandard: 'Tiêu chuẩn',
    sugarLevel: 'Mức đường',
    iceLevel: 'Mức đá',
    addToppings: 'Thêm Topping',
    addToCart: 'Thêm vào giỏ',
    discountSavePrefix: 'Giảm',

    // CartDrawer
    cartTitle: 'Giỏ hàng của bạn',
    deliveryTitle: 'Thông tin giao hàng',
    productsUnit: 'sản phẩm',
    cupsUnit: 'ly',
    cartEmptyLine1: 'Giỏ hàng đang trống.',
    cartEmptyLine2: 'Hãy chọn món nước yêu thích để thưởng thức nhé!',
    subtotal: 'Tạm tính',
    shippingFee: 'Phí giao hàng',
    freeShip: 'Miễn phí',
    total: 'Tổng cộng',
    totalPay: 'Tổng thanh toán',
    proceedCheckout: 'Tiếp tục đặt hàng',
    sendingOrder: 'Đang gửi đơn...',
    confirmOrder: 'Xác nhận đặt hàng',
    recipientName: 'Tên người nhận',
    recipientNamePh: 'VD: Nguyễn Minh Anh',
    recipientPhone: 'Số điện thoại nhận hàng',
    recipientPhonePh: 'VD: 0901 234 567',
    deliveryAddress: 'Địa chỉ giao hàng',
    deliveryAddressPh: 'Số nhà, tên đường, phường/xã, quận/huyện...',
    paymentMethod: 'Phương thức thanh toán',
    payCod: 'Tiền mặt (COD)',
    payCodSub: 'Thanh toán khi nhận nước',
    payBank: 'Chuyển khoản',
    payBankSub: 'Quét mã QR / Chuyển ngân hàng',
    orderNote: 'Ghi chú cho quán / shipper',
    orderNotePh: 'VD: Giao trước 15h, gọi trước khi đến, để riêng đá...',
    errName: 'Vui lòng nhập họ tên người nhận.',
    errPhone: 'Vui lòng nhập số điện thoại hợp lệ để shipper liên hệ.',
    errAddress: 'Vui lòng nhập địa chỉ giao hàng chi tiết (số nhà, tên đường, phường/quận).',

    // OrdersView
    ordersAdminKicker: 'Bảng quản trị chủ quán',
    ordersUserKicker: 'Theo dõi & Chi tiết giao hàng',
    ordersAdminTitle: 'Quản lý tất cả đơn hàng',
    ordersUserTitle: 'Danh sách đơn hàng',
    ordersAdminSub:
      'Xem tất cả đơn đặt nước từ khách hàng, duyệt xác nhận pha chế, hoàn thành đơn và theo dõi doanh thu.',
    ordersUserSub:
      'Xem địa chỉ giao hàng, số điện thoại, trạng thái và chi tiết từng ly nước bạn đã đặt.',
    refreshBtn: 'Làm mới',
    loadingText: 'Đang tải...',
    addMoreDrinksBtn: '+ Đặt thêm nước',
    ordersGuestTitle: 'Đăng nhập để xem danh sách đơn hàng của bạn',
    ordersGuestSub:
      'Toàn bộ đơn hàng, địa chỉ giao hàng và trạng thái pha chế sẽ được đồng bộ tự động trên mọi điện thoại và máy tính.',
    loginNowBtn: 'Đăng nhập ngay',
    createAccountBtn: 'Tạo tài khoản mới',
    statTotalOrders: 'Tổng đơn hàng',
    statOrdersRange: 'Đơn hàng',
    statPending: 'Chờ xác nhận',
    statPreparing: 'Đang pha chế',
    statRevenue: 'Doanh thu (không tính hủy)',
    statRevenueRange: 'Doanh thu',
    ordersSearchPh: 'Tìm mã đơn (#0001), tên khách, SĐT, địa chỉ, tên món...',
    allYears: 'Tất cả năm',
    yearPrefix: 'Năm',
    allMonths: 'Tất cả tháng',
    monthPrefix: 'Tháng',
    allDays: 'Tất cả ngày',
    dayPrefix: 'Ngày',
    quickFilterLabel: '📅 Lọc nhanh:',
    quickAll: 'Tất cả thời gian',
    quickToday: 'Hôm nay',
    quickYesterday: 'Hôm qua',
    quickMonth: 'Tháng này',
    quickYear: 'Năm nay',
    statusAll: 'Tất cả',
    statusPending: 'Chờ xác nhận',
    statusPreparing: 'Đang pha chế',
    statusCompleted: 'Hoàn thành',
    statusCancelled: 'Đã hủy',
    showingText: 'Hiển thị',
    ordersUnit: 'đơn',
    clearFiltersBtn: 'Xóa bộ lọc',
    loadingOrdersMsg: 'Đang tải danh sách đơn hàng từ hệ thống...',
    emptyOrdersTitle: 'Bạn chưa có đơn hàng nào',
    emptyOrdersFilterTitle: 'Không tìm thấy đơn hàng phù hợp',
    emptyOrdersSub: 'Hãy chọn món nước yêu thích từ thực đơn để đặt đơn đầu tiên nhé!',
    emptyOrdersFilterSub: 'Thử đổi ngày/tháng/năm, trạng thái hoặc từ khóa tìm kiếm.',
    viewMenuNowBtn: 'Xem thực đơn ngay',
    showAllOrdersBtn: 'Hiện tất cả đơn hàng',
    orderPrefix: 'Đơn #',
    deliveryInfoTitle: 'Thông tin giao hàng',
    recipientLabel: 'Người nhận',
    guestCustomer: 'Khách lẻ',
    phoneLabel: 'Số điện thoại',
    notUpdated: 'Chưa cập nhật',
    addressLabel: 'Địa chỉ giao hàng',
    pickupOrEmpty: 'Nhận tại quán / Chưa nhập địa chỉ',
    paymentLabel: 'Thanh toán',
    payCodFull: 'Tiền mặt khi nhận hàng (COD)',
    payBankFull: 'Chuyển khoản ngân hàng',
    noteLabel: 'Ghi chú',
    orderItemsTitle: 'Chi tiết món nước',
    shipFromLabel: '🏪 Giao từ: Hà Phương Tea • Biên Hòa, Đồng Nai',
    approvePrepareBtn: '✓ Xác nhận & Pha chế',
    completeOrderBtn: '✓ Hoàn thành đơn',
    cancelOrderBtn: 'Hủy đơn',
    cancellingBtn: 'Đang hủy...',
    reorderBtn: 'Đặt lại đơn này',
    confirmCancelOrder: 'Bạn có chắc muốn hủy Đơn #{code} không?',
    statusMsgPending: 'Đơn hàng của bạn đang chờ quán xác nhận. Quán sẽ tiếp nhận trong ít phút nhé!',
    statusMsgPreparing: 'Quán đã xác nhận và đang pha chế thức uống thơm ngon cho bạn!',
    statusMsgCompleted: 'Đơn hàng đã hoàn thành. Cảm ơn bạn đã ủng hộ Hà Phương Tea!',
    statusMsgCancelled: 'Đơn hàng này đã bị hủy.',
    cancelledByAdmin: 'Quán đã hủy',
    cancelledByCustomer: 'Khách đã hủy',
    cancelReasonLabel: 'Lý do hủy:',
    cancelReasonNone: 'Chưa có lý do cụ thể',
    editCancelReasonBtn: 'Sửa lý do',
    cancelModalTitle: 'Lý do hủy Đơn #{code}',
    cancelModalEditTitle: 'Cập nhật lý do hủy Đơn #{code}',
    cancelModalSub: 'Vui lòng chọn hoặc nhập rõ lý do hủy để thông báo đến đơn hàng.',
    cancelQuickSelectLabel: 'Chọn nhanh lý do phổ biến',
    cancelReasonFieldLabel: 'Chi tiết lý do hủy',
    cancelReasonPh: 'Nhập lý do cụ thể tại sao hủy đơn này...',
    cancelReasonRequired: 'Vui lòng nhập lý do hủy đơn (tối thiểu 3 ký tự).',
    confirmCancelBtn: 'Xác nhận hủy đơn',
    saveReasonBtn: 'Lưu lý do hủy',
    keepOrderBtn: 'Quay lại',
    viewingRange: 'Đang xem',
    ofTotal: 'trong',
    perPageLabel: 'Mỗi trang:',
    prevPage: '‹ Trước',
    nextPage: 'Sau ›',

    // AuthModal
    authLoginTitle: 'Đăng nhập',
    authLoginSub: 'Đăng nhập để quản lý đơn hàng và thực đơn Hà Phương Tea',
    authRegisterTitle: 'Đăng ký tài khoản',
    authRegisterSub: 'Tạo tài khoản đồng bộ trên mọi thiết bị với Supabase',
    authForgotTitle: 'Quên mật khẩu',
    authForgotSub: 'Nhập email đã đăng ký để nhận link đặt lại mật khẩu',
    authResetTitle: 'Đặt mật khẩu mới',
    authResetSub: 'Nhập mật khẩu mới cho tài khoản Hà Phương Tea của bạn',
    authOtpTitle: 'Nhập mã xác thực OTP',
    authOtpSub: 'Nhập mã số OTP vừa gửi về email để kích hoạt tài khoản',
    emailLabel: 'Email',
    passwordLabel: 'Mật khẩu',
    passwordPh: 'Nhập mật khẩu',
    passwordMinPh: 'Tối thiểu 6 ký tự',
    confirmPasswordLabel: 'Nhập lại mật khẩu',
    confirmPasswordPh: 'Nhập lại mật khẩu',
    newPasswordLabel: 'Mật khẩu mới',
    confirmNewPasswordLabel: 'Nhập lại mật khẩu mới',
    fullNameLabel: 'Họ và tên',
    phoneOptionalLabel: 'Số điện thoại (tùy chọn)',
    showPw: 'Hiện',
    hidePw: 'Ẩn',
    forgotPwLink: 'Quên mật khẩu?',
    loggingIn: 'Đang đăng nhập...',
    creatingAccount: 'Đang tạo tài khoản...',
    createAccountSubmit: 'Tạo tài khoản',
    noAccountYet: 'Chưa có tài khoản?',
    registerNowLink: 'Đăng ký ngay',
    alreadyHaveAccount: 'Đã có tài khoản?',
    rememberedPw: 'Nhớ lại mật khẩu rồi?',
    backToLogin: 'Quay lại đăng nhập',
    sendResetLink: 'Gửi link đặt lại mật khẩu',
    sendingResetLink: 'Đang gửi link...',
    saveNewPw: 'Lưu mật khẩu mới',
    updatingBtn: 'Đang cập nhật...',
    otpSentTo: '📧 Mã gửi tới:',
    otpLabel: 'Mã xác thực OTP',
    otpPh: 'Nhập mã OTP từ Gmail',
    otpHint: 'Nhập đúng dãy 6–8 chữ số trong email xác thực của bạn.',
    verifyingOtp: 'Đang xác thực...',
    confirmOtpBtn: 'Xác nhận mã OTP',
    resendOtpBtn: 'Gửi lại mã OTP',
    resendingOtp: 'Đang gửi lại mã...',
    resendAfter: 'Gửi lại mã sau {s}s',
    changeEmailBtn: 'Đổi email khác',
    enterReceivedOtp: 'Nhập mã OTP đã nhận',

    // AccountModal
    accountModalTitle: 'Thông tin tài khoản',
    accountModalSub: 'Chỉnh sửa hồ sơ cá nhân & bảo mật',
    tabProfile: 'Thông tin',
    tabPassword: 'Đổi mật khẩu',
    tabAdmins: 'Quản lý Admin',
    memberCodeLabel: 'Mã thành viên',
    loginEmailLabel: 'Email đăng nhập',
    defaultAddressLabel: 'Địa chỉ giao hàng mặc định',
    saveInfoBtn: 'Lưu thông tin',
    savingBtn: 'Đang lưu...',
    updatePwBtn: 'Cập nhật mật khẩu',
    joinedPrefix: 'Tham gia:',
    memberTagline: 'Thành viên Hà Phương Tea',
    addAdminPh: 'Nhập email thành viên cần cấp Admin...',
    addAdminBtn: '+ Thêm Admin',
    loadingMembers: 'Đang tải danh sách thành viên...',
    noMembers: 'Chưa có thành viên nào.',
    youTag: 'Bạn',
    grantAdminBtn: 'Cấp Admin',
    revokeAdminBtn: 'Gỡ Admin',

    // DrinkModal & CategoryModal
    editDrinkTitle: 'Chỉnh sửa nước uống',
    addDrinkTitle: 'Thêm nước uống mới',
    drinkModalSub: 'Điền thông tin đồ uống và thiết lập giá bán ngay trên thực đơn.',
    drinkNameLabel: 'Tên nước uống',
    categoryLabel: 'Loại nước',
    badgeLabel: 'Nhãn nổi bật',
    noBadge: 'Không có nhãn',
    originalPriceLabel: 'Giá gốc (VNĐ)',
    saleBasePriceLabel: 'Giá bán (VNĐ)',
    applyDiscountTitle: 'Áp dụng giảm giá',
    applyDiscountSub: 'Bật để thiết lập giá gốc và giá sau khi giảm',
    salePriceLabel: 'Giá sau giảm (VNĐ)',
    discountPctLabel: 'Mức giảm (%)',
    flavorDescLabel: 'Mô tả hương vị',
    drinkImageLabel: 'Hình ảnh nước uống',
    mediaPresetTab: 'Ảnh có sẵn',
    mediaUploadTab: 'Tải ảnh lên',
    mediaUrlTab: 'Dán URL',
    uploadHint: 'Chọn ảnh từ máy tính (PNG, JPG, WEBP)',
    urlHint: 'Dán đường dẫn trực tiếp đến ảnh đồ uống.',
    deleteDrinkBtn: 'Xóa món này',
    updateDrinkSubmit: 'Cập nhật món',
    addDrinkSubmit: 'Thêm vào thực đơn',
    addCategoryTitle: 'Thêm loại nước mới',
    addCategorySub: 'Tạo nhóm phân loại đồ uống mới trên thực đơn',
    categoryNameLabel: 'Tên loại nước',
    iconLabel: 'Biểu tượng',
    creatingBtn: 'Đang tạo...',
    addCategorySubmit: 'Thêm loại nước',

    // PWA Install
    pwaTitle: 'Cài app Hà Phương Tea',
    pwaSub: 'Mở toàn màn hình, đặt nước cực nhanh',
    pwaInstallNow: 'Cài ngay',
    pwaGotIt: 'Đã hiểu'
  },

  en: {
    pageTitle: 'Ha Phuong Tea — Artisan Milk Tea & Drink Bar',
    navHome: 'Home',
    navMenu: 'Menu',
    navOrders: 'Orders',
    orderNowShort: 'Order Now',
    login: 'Sign In',
    register: 'Sign Up',
    memberFallback: 'Member',
    orderListMenu: 'Order History',
    accountInfoMenu: 'Account Settings',
    logout: 'Sign Out',
    cartAria: 'Open cart',

    // HomeView
    heroEyebrow: 'Ha Phuong Tea • Artisan Milk Tea & Drink Bar',
    heroTitleLine1: 'Authentic brewed tea,',
    heroTitleEm: 'delicately sweet',
    heroTitleLine2: 'in every sip',
    heroSubtitle:
      'Enjoy roasted Oolong tea, slow-cooked chewy brown sugar boba, fresh fruit teas, and Japanese Uji matcha cheese foam crafted fresh every day.',
    heroOrderBtn: 'Explore Menu Now',
    heroFeaturedBtn: 'Featured Drinks',
    perk1Title: '100% Selected Tea Leaves',
    perk1Sub: 'Freshly brewed daily',
    perk2Title: 'Handcrafted Boba',
    perk2Sub: 'Chewy & rich brown sugar',
    perk3Title: '20-Min Fast Delivery',
    perk3Sub: 'Always chilled & fresh',
    bobaHintIdle: 'Tap the cup to shake boba',
    bobaHintShake: 'Shaking boba pearls... 🧋',
    featuredKicker: 'Best Sellers & New Arrivals',
    featuredHeading: 'Most Loved Flavors',
    viewAllMenu: 'View Full Menu',
    chooseDrink: 'Order',
    catKicker: 'Drink Collections',
    catHeading: 'Explore by Category',
    itemsCountUnit: 'items',
    footerSub: 'Artisan Milk Tea & Drink Bar • Open 08:00 – 22:30 daily',
    footerAddressLabel: 'Store Address:',
    footerHotlineLabel: 'Order Hotline:',

    // MenuView & Promo
    sidebarLabel: 'Drink Categories',
    addCategoryBtn: 'Add Type',
    allDrinks: 'All Drinks',
    allDrinksSubtitle: 'Showing the complete menu available at Ha Phuong Tea',
    searchResultPrefix: 'Search results for',
    categoryDefaultDesc: 'Curated beverage category',
    drinkDefaultDesc: 'Delicious handcrafted drink, freshly made to order.',
    addDrinkBtn: 'Add Drink',
    searchMenuPlaceholder: 'Search milk tea, fruit tea, matcha, coffee...',
    sortDefault: 'Sort: Featured',
    sortPriceAsc: 'Price: Low → High',
    sortPriceDesc: 'Price: High → Low',
    sortNameAsc: 'Name: A → Z',
    editPriceBtn: 'Edit Price',
    bulkBadge: 'Quick Price Edit Mode',
    bulkHint:
      'Click any drink price to edit inline, or adjust all visible drinks at once:',
    doneBtn: 'Done',
    savePriceBtn: 'Save',
    cancelBtn: 'Cancel',
    emptyMenuTitle: 'No matching drinks found',
    emptyMenuSub: 'Try another keyword, select a different category, or add a new drink.',
    viewAllDrinksBtn: 'Show All Drinks',
    promoOrderNow: 'Order Now',
    promoDiscount: 'Off',
    promoNew: '✨ New Arrival',
    promoNewChip: '✨ Just Launched',
    promoBest: '🔥 Hot • Best Seller',
    promoBestChip: '🔥 Most Popular',
    promoSig: '⭐ Signature Special',
    promoSigChip: '⭐ Ha Phuong Tea Exclusive',
    promoFav: '💛 Customer Favorite',
    promoFavChip: '💛 Rated 4.9★',
    promoDefault: '🍹 Today’s Pick',
    promoDefaultChip: '🍹 Freshly Crafted',

    // OrderModal
    orderModalTitle: 'Customize Your Drink',
    chooseSize: 'Choose Size',
    sizeStandard: 'Standard',
    sugarLevel: 'Sugar Level',
    iceLevel: 'Ice Level',
    addToppings: 'Add Toppings',
    addToCart: 'Add to Cart',
    discountSavePrefix: 'Save',

    // CartDrawer
    cartTitle: 'Your Cart',
    deliveryTitle: 'Delivery Details',
    productsUnit: 'items',
    cupsUnit: 'cups',
    cartEmptyLine1: 'Your cart is empty.',
    cartEmptyLine2: 'Pick your favorite drinks from the menu to get started!',
    subtotal: 'Subtotal',
    shippingFee: 'Delivery Fee',
    freeShip: 'Free',
    total: 'Total',
    totalPay: 'Total Payment',
    proceedCheckout: 'Proceed to Checkout',
    sendingOrder: 'Placing order...',
    confirmOrder: 'Confirm Order',
    recipientName: 'Recipient Name',
    recipientNamePh: 'e.g. Minh Anh Nguyen',
    recipientPhone: 'Phone Number',
    recipientPhonePh: 'e.g. 0901 234 567',
    deliveryAddress: 'Delivery Address',
    deliveryAddressPh: 'House no., street, ward, district...',
    paymentMethod: 'Payment Method',
    payCod: 'Cash on Delivery (COD)',
    payCodSub: 'Pay when your drinks arrive',
    payBank: 'Bank Transfer',
    payBankSub: 'QR code / Bank transfer',
    orderNote: 'Note for store / driver',
    orderNotePh: 'e.g. Deliver before 3 PM, call on arrival, ice on side...',
    errName: 'Please enter the recipient name.',
    errPhone: 'Please enter a valid phone number for delivery.',
    errAddress: 'Please enter a detailed delivery address.',

    // OrdersView
    ordersAdminKicker: 'Store Owner Dashboard',
    ordersUserKicker: 'Order Tracking & Delivery',
    ordersAdminTitle: 'Manage All Orders',
    ordersUserTitle: 'My Orders',
    ordersAdminSub:
      'View all customer orders, approve preparation, mark completed, and track store revenue.',
    ordersUserSub:
      'View your delivery address, phone number, order status, and drink details.',
    refreshBtn: 'Refresh',
    loadingText: 'Loading...',
    addMoreDrinksBtn: '+ Order More',
    ordersGuestTitle: 'Sign in to view your order history',
    ordersGuestSub:
      'All your orders, delivery addresses, and live statuses sync automatically across your phone and computer.',
    loginNowBtn: 'Sign In Now',
    createAccountBtn: 'Create Account',
    statTotalOrders: 'Total Orders',
    statOrdersRange: 'Orders',
    statPending: 'Pending',
    statPreparing: 'Preparing',
    statRevenue: 'Revenue (excl. cancelled)',
    statRevenueRange: 'Revenue',
    ordersSearchPh: 'Search order #0001, customer, phone, address, drink...',
    allYears: 'All years',
    yearPrefix: 'Year',
    allMonths: 'All months',
    monthPrefix: 'Month',
    allDays: 'All days',
    dayPrefix: 'Day',
    quickFilterLabel: '📅 Quick filter:',
    quickAll: 'All time',
    quickToday: 'Today',
    quickYesterday: 'Yesterday',
    quickMonth: 'This month',
    quickYear: 'This year',
    statusAll: 'All',
    statusPending: 'Pending',
    statusPreparing: 'Preparing',
    statusCompleted: 'Completed',
    statusCancelled: 'Cancelled',
    showingText: 'Showing',
    ordersUnit: 'orders',
    clearFiltersBtn: 'Clear filters',
    loadingOrdersMsg: 'Loading orders from database...',
    emptyOrdersTitle: 'You have no orders yet',
    emptyOrdersFilterTitle: 'No matching orders found',
    emptyOrdersSub: 'Choose your favorite drink from our menu to place your first order!',
    emptyOrdersFilterSub: 'Try changing the date, status filter, or search keyword.',
    viewMenuNowBtn: 'Browse Menu Now',
    showAllOrdersBtn: 'Show All Orders',
    orderPrefix: 'Order #',
    deliveryInfoTitle: 'Delivery Information',
    recipientLabel: 'Recipient',
    guestCustomer: 'Guest',
    phoneLabel: 'Phone Number',
    notUpdated: 'Not provided',
    addressLabel: 'Delivery Address',
    pickupOrEmpty: 'Store pickup / No address',
    paymentLabel: 'Payment',
    payCodFull: 'Cash on Delivery (COD)',
    payBankFull: 'Bank Transfer',
    noteLabel: 'Note',
    orderItemsTitle: 'Drink Details',
    shipFromLabel: '🏪 From: Ha Phuong Tea • Bien Hoa, Dong Nai',
    approvePrepareBtn: '✓ Confirm & Prepare',
    completeOrderBtn: '✓ Mark Completed',
    cancelOrderBtn: 'Cancel Order',
    cancellingBtn: 'Cancelling...',
    reorderBtn: 'Reorder',
    confirmCancelOrder: 'Are you sure you want to cancel Order #{code}?',
    statusMsgPending: 'Your order is awaiting store confirmation. We will review and accept it shortly!',
    statusMsgPreparing: 'Your order is confirmed and our baristas are freshly crafting your drinks!',
    statusMsgCompleted: 'Order completed! Thank you for choosing Ha Phuong Tea.',
    statusMsgCancelled: 'This order has been cancelled.',
    cancelledByAdmin: 'Cancelled by store',
    cancelledByCustomer: 'Cancelled by customer',
    cancelReasonLabel: 'Cancellation reason:',
    cancelReasonNone: 'No reason provided',
    editCancelReasonBtn: 'Edit reason',
    cancelModalTitle: 'Cancel Order #{code}',
    cancelModalEditTitle: 'Update Cancellation Reason #{code}',
    cancelModalSub: 'Please select or enter a clear reason for cancelling this order.',
    cancelQuickSelectLabel: 'Quick-select common reasons',
    cancelReasonFieldLabel: 'Cancellation reason',
    cancelReasonPh: 'Enter the specific reason for cancelling this order...',
    cancelReasonRequired: 'Please enter a cancellation reason (at least 3 characters).',
    confirmCancelBtn: 'Confirm Cancellation',
    saveReasonBtn: 'Save Reason',
    keepOrderBtn: 'Back',
    viewingRange: 'Showing',
    ofTotal: 'of',
    perPageLabel: 'Per page:',
    prevPage: '‹ Prev',
    nextPage: 'Next ›',

    // AuthModal
    authLoginTitle: 'Sign In',
    authLoginSub: 'Sign in to manage your orders at Ha Phuong Tea',
    authRegisterTitle: 'Create Account',
    authRegisterSub: 'Create an account synced across all devices via Supabase',
    authForgotTitle: 'Forgot Password',
    authForgotSub: 'Enter your registered email to receive a password reset link',
    authResetTitle: 'Set New Password',
    authResetSub: 'Enter a new password for your Ha Phuong Tea account',
    authOtpTitle: 'Verify Email OTP',
    authOtpSub: 'Enter the OTP code sent to your email to activate your account',
    emailLabel: 'Email',
    passwordLabel: 'Password',
    passwordPh: 'Enter password',
    passwordMinPh: 'At least 6 characters',
    confirmPasswordLabel: 'Confirm Password',
    confirmPasswordPh: 'Re-enter password',
    newPasswordLabel: 'New Password',
    confirmNewPasswordLabel: 'Confirm New Password',
    fullNameLabel: 'Full Name',
    phoneOptionalLabel: 'Phone Number (optional)',
    showPw: 'Show',
    hidePw: 'Hide',
    forgotPwLink: 'Forgot password?',
    loggingIn: 'Signing in...',
    creatingAccount: 'Creating account...',
    createAccountSubmit: 'Create Account',
    noAccountYet: "Don't have an account?",
    registerNowLink: 'Sign up now',
    alreadyHaveAccount: 'Already have an account?',
    rememberedPw: 'Remembered your password?',
    backToLogin: 'Back to Sign In',
    sendResetLink: 'Send Reset Link',
    sendingResetLink: 'Sending link...',
    saveNewPw: 'Save New Password',
    updatingBtn: 'Updating...',
    otpSentTo: '📧 Sent to:',
    otpLabel: 'OTP Verification Code',
    otpPh: 'Enter OTP from email',
    otpHint: 'Enter the 6–8 digit code sent to your inbox.',
    verifyingOtp: 'Verifying...',
    confirmOtpBtn: 'Verify OTP Code',
    resendOtpBtn: 'Resend OTP',
    resendingOtp: 'Resending...',
    resendAfter: 'Resend in {s}s',
    changeEmailBtn: 'Use another email',
    enterReceivedOtp: 'Enter received OTP',

    // AccountModal
    accountModalTitle: 'Account Settings',
    accountModalSub: 'Edit personal profile & security',
    tabProfile: 'Profile',
    tabPassword: 'Password',
    tabAdmins: 'Manage Admins',
    memberCodeLabel: 'Member ID',
    loginEmailLabel: 'Email Address',
    defaultAddressLabel: 'Default Delivery Address',
    saveInfoBtn: 'Save Changes',
    savingBtn: 'Saving...',
    updatePwBtn: 'Update Password',
    joinedPrefix: 'Joined:',
    memberTagline: 'Ha Phuong Tea Member',
    addAdminPh: 'Enter member email to grant Admin...',
    addAdminBtn: '+ Add Admin',
    loadingMembers: 'Loading members...',
    noMembers: 'No members found.',
    youTag: 'You',
    grantAdminBtn: 'Make Admin',
    revokeAdminBtn: 'Remove Admin',

    // DrinkModal & CategoryModal
    editDrinkTitle: 'Edit Drink',
    addDrinkTitle: 'Add New Drink',
    drinkModalSub: 'Set drink details, pricing, and image on the menu.',
    drinkNameLabel: 'Drink Name',
    categoryLabel: 'Category',
    badgeLabel: 'Highlight Badge',
    noBadge: 'No badge',
    originalPriceLabel: 'Original Price (VND)',
    saleBasePriceLabel: 'Price (VND)',
    applyDiscountTitle: 'Apply Discount',
    applyDiscountSub: 'Enable to set original price and discounted sale price',
    salePriceLabel: 'Sale Price (VND)',
    discountPctLabel: 'Discount (%)',
    flavorDescLabel: 'Flavor Description',
    drinkImageLabel: 'Drink Image',
    mediaPresetTab: 'Presets',
    mediaUploadTab: 'Upload',
    mediaUrlTab: 'Image URL',
    uploadHint: 'Choose image from device (PNG, JPG, WEBP)',
    urlHint: 'Paste direct image URL for this drink.',
    deleteDrinkBtn: 'Delete Drink',
    updateDrinkSubmit: 'Update Drink',
    addDrinkSubmit: 'Add to Menu',
    addCategoryTitle: 'Add New Category',
    addCategorySub: 'Create a new beverage group on the menu',
    categoryNameLabel: 'Category Name',
    iconLabel: 'Icon',
    creatingBtn: 'Creating...',
    addCategorySubmit: 'Add Category',

    // PWA Install
    pwaTitle: 'Install Ha Phuong Tea App',
    pwaSub: 'Full-screen experience, order faster',
    pwaInstallNow: 'Install',
    pwaGotIt: 'Got it'
  }
};

// Context lưu trạng thái ngôn ngữ chung toàn ứng dụng
const LanguageContext = createContext(null);

// Provider bọc ngoài <App />: quản lý ngôn ngữ hiện tại và cung cấp các hàm dịch t(), localizeDrink()...
export function LanguageProvider({ children }) {
  // Khôi phục ngôn ngữ đã lưu trước đó (mặc định là Tiếng Việt 'vi')
  const [lang, setLangState] = useState(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      return saved === 'en' ? 'en' : 'vi';
    } catch {
      return 'vi';
    }
  });

  // Cập nhật thuộc tính lang của trang web, tiêu đề tab trình duyệt và lưu lại vào localStorage
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = TRANSLATIONS[lang].pageTitle;
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang);
    } catch {
      // ignore
    }
  }, [lang]);

  // Hàm chuyển đổi giữa 'vi' và 'en'
  const setLang = (next) => {
    setLangState(next === 'en' ? 'en' : 'vi');
  };

  // Hàm tra từ điển theo khóa (hỗ trợ thay biến động như {count}, {code}...)
  const t = (key, vars = null) => {
    let text = TRANSLATIONS[lang]?.[key] ?? TRANSLATIONS.vi[key] ?? key;
    if (vars) {
      Object.entries(vars).forEach(([k, v]) => {
        text = text.split(`{${k}}`).join(String(v));
      });
    }
    return text;
  };

  // Dịch tên & mô tả danh mục nước nếu đang bật Tiếng Anh
  const localizeCategory = (cat) => {
    if (!cat || lang !== 'en') return cat;
    const en = DEFAULT_CATEGORY_EN[cat.id];
    return en ? { ...cat, name: en.name, desc: en.desc } : cat;
  };

  // Dịch tên, mô tả và badge của món nước nếu đang bật Tiếng Anh
  const localizeDrink = (drink) => {
    if (!drink || lang !== 'en') return drink;
    const en = DEFAULT_DRINK_EN[drink.id];
    return {
      ...drink,
      name: en ? en.name : drink.name,
      desc: en ? en.desc : drink.desc,
      displayBadge: drink.badge ? BADGE_EN[drink.badge] || drink.badge : ''
    };
  };

  // Dịch tùy chọn đường / đá / topping nếu đang bật Tiếng Anh
  const localizeOption = (val) => {
    if (lang !== 'en') return val;
    return SUGAR_EN[val] || ICE_EN[val] || TOPPING_EN[val] || val;
  };

  return React.createElement(
    LanguageContext.Provider,
    { value: { lang, setLang, t, localizeCategory, localizeDrink, localizeOption } },
    children
  );
}

// Hook để các component con gọi nhanh: const { lang, setLang, t } = useLanguage()
export function useLanguage() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error('useLanguage must be used within LanguageProvider');
  return ctx;
}
