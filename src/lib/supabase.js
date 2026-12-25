/**
 * FILE KẾT NỐI CƠ SỞ DỮ LIỆU & XÁC THỰC SUPABASE
 * - Khởi tạo client kết nối tới dự án Supabase (ha-phuong-tea)
 * - Dùng Publishable Key công khai an toàn (đã bảo vệ dữ liệu bằng phân quyền RLS trên Postgres)
 * - Tự động lưu phiên đăng nhập và làm mới token cho người dùng
 */
import { createClient } from '@supabase/supabase-js';

// Địa chỉ API và khóa công khai của dự án Supabase
const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL || 'https://tlvsdozqmfeupzevrmrf.supabase.co';
const SUPABASE_PUBLISHABLE_KEY =
  import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ||
  'sb_publishable_ToJmfxTI6YpDZI07JUiLbw_fBJGZFFa';

// Tạo đối tượng supabase để các file khác gọi đọc/ghi database và đăng nhập
export const supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
  auth: {
    persistSession: true,       // Giữ trạng thái đăng nhập khi tải lại trang
    autoRefreshToken: true,     // Tự động gia hạn phiên đăng nhập
    detectSessionInUrl: true    // Tự nhận diện link xác thực / đặt lại mật khẩu từ email
  }
});
