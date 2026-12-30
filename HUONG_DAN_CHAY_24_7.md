# Hướng Dẫn Chạy Tool 24/24 (Không Cần Bật Máy) & Tự Động Đổ Lên Google Sheets

Thiết lập một lần duy nhất (~5 phút), sau đó **GitHub Actions** sẽ tự động chạy mỗi 15 phút 24/7 kể cả khi bạn tắt máy tính và tự cập nhật thẳng vào **Google Sheets** của bạn (đồng thời vẫn lưu file Excel trên GitHub).

---

## Bước 1: Tạo Google Sheet & gắn Apps Script (2 phút)
1. Truy cập [sheets.new](https://sheets.new) để tạo 1 bảng tính Google Sheets mới, đặt tên tùy ý (ví dụ: `Tin Giao Thông Việt Nam`).
2. Trên thanh menu Google Sheets, bấm **Tiện ích mở rộng (Extensions)** → **Apps Script**.
3. Xóa hết đoạn code mẫu mặc định `function myFunction() {}` trong trình soạn thảo.
4. Mở file `google-sheets/apps_script.gs` trong thư mục này, copy toàn bộ dán vào Apps Script.
5. Ở dòng 17, đổi `DOI_MAT_KHAU_CUA_BAN_TAI_DAY` thành 1 mật khẩu tự đặt của riêng bạn (ví dụ: `giaothongvn2026`). **Nhớ mật khẩu này để dùng ở Bước 3.**
6. Nhấn **Ctrl + S** để lưu.
7. Bấm nút **Triển khai (Deploy)** (góc trên bên phải) → chọn **Triển khai mới (New deployment)**:
   - Bấm biểu tượng bánh răng chọn loại: **Ứng dụng web (Web app)**
   - **Thực thi dưới dạng (Execute as):** `Tôi (Me)`
   - **Người có quyền truy cập (Who has access):** `Bất kỳ ai (Anyone)` *(bắt buộc chọn mục này để máy chủ GitHub gửi dữ liệu vào được; người lạ không có mật khẩu ở mục 5 vẫn không ghi được dữ liệu)*
   - Bấm **Triển khai (Deploy)** → chọn tài khoản Google của bạn → nếu hiện màn hình *"Google chưa xác minh ứng dụng này"*, bấm **Nâng cao (Advanced)** → **Đi tới ... (không an toàn)** → **Cho phép (Allow)**.
8. Copy đường link **URL ứng dụng web (Web app URL)** (có dạng `https://script.google.com/macros/s/.../exec`).

---

## Bước 2: Đưa thư mục tool lên GitHub (2 phút)
1. Đăng nhập [github.com](https://github.com) (tạo tài khoản miễn phí nếu chưa có).
2. Bấm dấu **`+`** góc trên bên phải → **New repository**:
   - **Repository name:** `tool-tin-tuc-giao-thong-vn`
   - Chọn **Private** (riêng tư, vẫn có 2.000 phút/tháng miễn phí — tool chạy mỗi 15 phút chỉ tốn ~250 phút/tháng) hoặc **Public** (miễn phí không giới hạn).
   - Bấm **Create repository**.
3. Mở PowerShell trong thư mục `c:\Users\admin\Favorites\tool_tin_tuc` và chạy lần lượt (thay `<URL_REPO_CUA_BAN>` bằng link repo GitHub vừa tạo, ví dụ `https://github.com/tenban/tool-tin-tuc-giao-thong-vn.git`):
   ```powershell
   git init
   git add .
   git commit -m "Khoi tao tool tin giao thong VN 24/7"
   git branch -M main
   git remote add origin <URL_REPO_CUA_BAN>
   git push -u origin main
   ```

---

## Bước 3: Điền 2 khóa bí mật vào GitHub & Chạy thử (1 phút)
1. Trên trang repository GitHub của bạn, vào tab **Settings** → menu bên trái chọn **Secrets and variables** → **Actions**.
2. Bấm **New repository secret** và thêm lần lượt **2 Secret** sau:
   - **Secret 1:**
     - Name: `GOOGLE_SHEETS_WEBHOOK_URL`
     - Secret: dán đường link `https://script.google.com/macros/s/.../exec` ở Bước 1.
   - **Secret 2:**
     - Name: `GOOGLE_SHEETS_SECRET`
     - Secret: dán đúng mật khẩu bạn đã đặt ở dòng 17 Bước 1 (ví dụ: `giaothongvn2026`).
3. Vào tab **Actions** trên GitHub → chọn workflow **Quet Tin Giao Thong VN 24/7** → bấm **Run workflow** để chạy thử ngay lập tức!
4. Sau khoảng 15–20 giây, mở lại file **Google Sheets** của bạn — toàn bộ tin tức giao thông Việt Nam (kèm nhãn `MỚI`, màu phân loại, ngày giờ đăng, phát hiện lúc, link bấm trực tiếp và 6 tab phân loại) sẽ tự động hiện lên!

---

## Xong! Từ giờ trở đi:
- Dù bạn **tắt máy tính**, GitHub Actions vẫn tự động quét mỗi **15 phút 24/24** và tự cập nhật lên Google Sheets.
- Bạn có thể mở Google Sheets trên **điện thoại** hoặc **máy tính** xem bất cứ lúc nào.
- Nếu muốn đổi tần suất quét (ví dụ 30 phút/lần thay vì 15 phút), chỉ cần sửa dòng `cron: '*/15 * * * *'` trong `.github/workflows/scan-traffic-news.yml` thành `'*/30 * * * *'`.
