/**
 * DỮ LIỆU MẶC ĐỊNH & CÁC HÀM TIỆN ÍCH DÙNG CHUNG
 * - Danh sách ảnh có sẵn, biểu tượng danh mục, tùy chọn Size / Đường / Đá / Topping
 * - Danh mục & đồ uống mặc định hiển thị ngay khi web vừa tải
 * - Các hàm định dạng tiền VNĐ, định dạng ngày giờ, nén ảnh tải lên, chuyển đổi dữ liệu từ Supabase
 */

// Khóa lưu giỏ hàng vào bộ nhớ trình duyệt (localStorage) & thời gian tự trượt banner (3 giây)
export const CART_STORAGE_KEY = 'ha_phuong_tea_cart_v1';
export const PROMO_INTERVAL_MS = 3000;

// Danh sách ảnh đồ uống có sẵn trong thư mục assets/ để Admin chọn nhanh khi thêm món
export const PRESET_IMAGES = [
  { label: 'Trà Sữa Đường Đen', src: 'assets/brown-sugar-boba.jpg' },
  { label: 'Trà Sữa Ô Long', src: 'assets/oolong-milk-tea.jpg' },
  { label: 'Trà Đào Cam Sả', src: 'assets/peach-orange-tea.jpg' },
  { label: 'Trà Dâu Tằm', src: 'assets/mulberry-crystal-tea.jpg' },
  { label: 'Matcha Kem Muối', src: 'assets/matcha-cheese-foam.jpg' },
  { label: 'Cà Phê Muối', src: 'assets/salted-cream-coffee.jpg' },
  { label: 'Khoai Môn Sữa Tươi', src: 'assets/taro-fresh-milk.jpg' },
  { label: 'Trà Vải Hoa Hồng', src: 'assets/rose-lychee-tea.jpg' }
];

// Bộ icon mặc định khi Admin tạo loại nước mới
export const CATEGORY_ICONS = ['🧋', '🍑', '🍵', '☕', '🥛', '🍓', '🍋', '🥭', '🧊', '🍯', '🌸', '✨'];

// Tùy chọn kích cỡ ly (M tiêu chuẩn, L cộng thêm 7.000₫)
export const SIZE_OPTIONS = [
  { value: 'M', label: 'Size M', sub: 'Tiêu chuẩn', extra: 0 },
  { value: 'L', label: 'Size L', sub: '+7.000₫', extra: 7000 }
];

// Tùy chọn mức đường
export const SUGAR_OPTIONS = [
  { value: '0% đường', label: '0%' },
  { value: '30% đường', label: '30%' },
  { value: '50% đường', label: '50%' },
  { value: '70% đường', label: '70%' },
  { value: '100% đường', label: '100%' }
];

// Tùy chọn mức đá
export const ICE_OPTIONS = [
  { value: 'Không đá', label: '0%' },
  { value: 'Ít đá', label: '50%' },
  { value: 'Đá vừa', label: '70%' },
  { value: 'Nhiều đá', label: '100%' }
];

// Tùy chọn các loại topping đi kèm và phụ thu
export const TOPPING_OPTIONS = [
  { name: 'Trân châu đường đen', extra: 8000 },
  { name: 'Kem phô mai muối', extra: 10000 },
  { name: 'Thạch pha lê giòn', extra: 7000 },
  { name: 'Pudding trứng mềm', extra: 9000 }
];

// Danh sách loại nước mặc định ban đầu (dự phòng trước khi tải xong từ Supabase)
export const DEFAULT_CATEGORIES = [
  { id: 'tra-sua', name: 'Trà Sữa', icon: '🧋', desc: 'Đậm vị trà rang, béo mịn tự nhiên cùng trân châu thủ công' },
  { id: 'tra-trai-cay', name: 'Trà Trái Cây', icon: '🍑', desc: 'Thanh mát từ trái cây tươi cắt lát và nền trà ủ lạnh' },
  { id: 'matcha-kem-muoi', name: 'Matcha & Kem Muối', icon: '🍵', desc: 'Bột Uji Matcha Nhật Bản kết hợp lớp kem phô mai mặn béo' },
  { id: 'ca-phe', name: 'Cà Phê Đặc Sản', icon: '☕', desc: 'Hạt Robusta & Arabica rang mộc, hậu vị sâu và thơm nồng' },
  { id: 'sua-tuoi', name: 'Sữa Tươi & Đá Xay', icon: '🥛', desc: 'Sữa tươi thanh trùng kết hợp khoai môn nghiền & topping mềm' }
];

// Danh sách món nước mặc định ban đầu (dự phòng trước khi tải xong từ Supabase)
export const DEFAULT_DRINKS = [
  {
    id: 'drink-1',
    name: 'Trà Sữa Trân Châu Đường Đen',
    categoryId: 'tra-sua',
    price: 49000,
    oldPrice: 55000,
    badge: 'Best Seller',
    desc: 'Sữa tươi thanh béo hòa quyện đường đen nấu chậm thơm mùi caramel và trân châu dẻo mềm.',
    image: 'assets/brown-sugar-boba.jpg'
  },
  {
    id: 'drink-2',
    name: 'Trà Sữa Ô Long Nướng Hoàng Kim',
    categoryId: 'tra-sua',
    price: 52000,
    oldPrice: null,
    badge: 'Signature',
    desc: 'Trà Ô Long rang khói nhẹ thơm sâu, phủ kem sữa mịn màng cùng trân châu hoàng kim giòn dai.',
    image: 'assets/oolong-milk-tea.jpg'
  },
  {
    id: 'drink-3',
    name: 'Trà Đào Cam Sả Tươi',
    categoryId: 'tra-trai-cay',
    price: 45000,
    oldPrice: null,
    badge: 'Best Seller',
    desc: 'Hồng trà ủ lạnh thanh dịu, đào miếng giòn ngọt tự nhiên, lát cam vàng và hương sả tươi thư giãn.',
    image: 'assets/peach-orange-tea.jpg'
  },
  {
    id: 'drink-4',
    name: 'Trà Dâu Tằm Pha Lê',
    categoryId: 'tra-trai-cay',
    price: 48000,
    oldPrice: 54000,
    badge: 'Mới',
    desc: 'Mứt dâu tằm Đà Lạt chua ngọt hài hòa trên nền trà nhài mát lạnh kèm thạch pha lê giòn rụm.',
    image: 'assets/mulberry-crystal-tea.jpg'
  },
  {
    id: 'drink-5',
    name: 'Trà Vải Hoa Hồng',
    categoryId: 'tra-trai-cay',
    price: 46000,
    oldPrice: null,
    badge: 'Yêu thích',
    desc: 'Hương hoa hồng dịu nhẹ hòa quyện cùng vải thiều mọng nước và trà trắng thanh tao.',
    image: 'assets/rose-lychee-tea.jpg'
  },
  {
    id: 'drink-6',
    name: 'Uji Matcha Kem Phô Mai Muối',
    categoryId: 'matcha-kem-muoi',
    price: 58000,
    oldPrice: 64000,
    badge: 'Signature',
    desc: 'Matcha Uji Nhật Bản đậm vị umami, sữa tươi lạnh và lớp kem phô mai muối đánh bông sánh mịn.',
    image: 'assets/matcha-cheese-foam.jpg'
  },
  {
    id: 'drink-7',
    name: 'Cà Phê Muối Kem Béo',
    categoryId: 'ca-phe',
    price: 39000,
    oldPrice: null,
    badge: 'Best Seller',
    desc: 'Cà phê phin đậm đà kết hợp lớp kem muối biển béo mặn nhẹ và bột cacao thơm nức.',
    image: 'assets/salted-cream-coffee.jpg'
  },
  {
    id: 'drink-8',
    name: 'Sữa Tươi Khoai Môn Nghiền',
    categoryId: 'sua-tuoi',
    price: 52000,
    oldPrice: null,
    badge: 'Mới',
    desc: 'Khoai môn tươi nghiền mịn bùi béo quyện cùng sữa tươi lạnh và viên mochi khoai môn dẻo thơm.',
    image: 'assets/taro-fresh-milk.jpg'
  }
];

// Định dạng số tiền sang chuẩn tiền Việt Nam (VD: 49000 -> "49.000₫")
export function formatVND(amount) {
  const num = Math.max(0, Math.round(Number(amount) || 0));
  return `${num.toLocaleString('vi-VN')}₫`;
}

// Chuyển tên tiếng Việt có dấu thành mã ID không dấu dùng làm slug (VD: "Trà Sữa" -> "tra-sua")
export function slugify(str) {
  return (
    String(str || '')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || `loai-${Date.now()}`
  );
}

// Trả về class CSS màu sắc cho nhãn nổi bật (Best Seller / Mới)
export function getBadgeClass(badge) {
  if (badge === 'Best Seller') return 'badge-best';
  if (badge === 'Mới') return 'badge-new';
  return '';
}

// Lấy thông tin nhãn trang trí trên banner trượt tương ứng với từng loại badge
export function getPromoBadgeMeta(badge) {
  if (badge === 'Mới') {
    return { text: '✨ Món Mới Ra Mắt', cls: 'is-new', chip: '✨ Mới ra mắt' };
  }
  if (badge === 'Best Seller') {
    return { text: '🔥 Món Hot • Best Seller', cls: '', chip: '🔥 Bán chạy nhất' };
  }
  if (badge === 'Signature') {
    return { text: '⭐ Signature Đặc Biệt', cls: 'is-signature', chip: '⭐ Độc quyền tại Hà Phương Tea' };
  }
  if (badge === 'Yêu thích') {
    return { text: '💛 Khách Hàng Yêu Thích', cls: '', chip: '💛 Đánh giá 4.9★' };
  }
  return { text: '🍹 Đề Xuất Hôm Nay', cls: '', chip: '🍹 Pha chế tươi mới' };
}

// Chọn lọc tối đa 6 món nổi bật nhất để hiển thị trên banner quảng cáo đầu thực đơn
export function getPromoDrinks(drinks) {
  const priority = { 'Mới': 1, 'Best Seller': 2, Signature: 3, 'Yêu thích': 4 };
  const featured = drinks.filter((d) => Boolean(d.badge));
  const list = featured.length > 0 ? featured : drinks.slice(0, 5);
  return [...list]
    .sort((a, b) => (priority[a.badge] || 9) - (priority[b.badge] || 9))
    .slice(0, 6);
}

// Lấy chữ cái đầu của tên để hiển thị trong vòng tròn avatar người dùng
export function getUserInitial(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'U';
  return parts[parts.length - 1].charAt(0).toUpperCase();
}

// Định dạng mốc thời gian ISO sang ngày giờ Việt Nam (VD: "10:22 25/12/2026")
export function formatDateVi(isoString) {
  try {
    return new Date(isoString).toLocaleString('vi-VN', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return '';
  }
}

// Nén & thu nhỏ ảnh người dùng tải lên từ máy tính (tối đa 640px) để lưu nhẹ hơn
export function compressImageFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 640;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.84));
      };
      img.onerror = reject;
      img.src = reader.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

// Chuyển đổi dữ liệu 1 dòng bảng categories từ Supabase sang định dạng frontend
export function mapCategoryFromDb(row) {
  return {
    id: row.id,
    name: row.name,
    icon: row.icon || '🧋',
    desc: row.description || ''
  };
}

// Chuyển đổi dữ liệu 1 dòng bảng drinks từ Supabase sang định dạng frontend
export function mapDrinkFromDb(row) {
  return {
    id: row.id,
    name: row.name,
    categoryId: row.category_id,
    price: Number(row.price),
    oldPrice: row.old_price ? Number(row.old_price) : null,
    badge: row.badge || '',
    desc: row.description || '',
    image: row.image || PRESET_IMAGES[0].src
  };
}
