# Tool Thu Thập & Phân Loại Tin Tức Giao Thông Việt Nam

Tool tự động thu thập tin tức giao thông **chỉ tại khu vực Việt Nam** từ các báo điện tử lớn (Báo Xây Dựng / Giao Thông, VnExpress, Tuổi Trẻ, Thanh Niên, VietNamNet, Người Lao Động, Dân Trí, Tiền Phong, VOV, SGGP, Znews và Google News VN), phân loại theo chủ đề và xuất ra file **Excel (.xlsx)** kèm **ngày giờ đăng** và **ngày giờ tool phát hiện** (giờ Việt Nam `UTC+7`).

## Các nhóm phân loại tự động
1. **Tai nạn giao thông** (tông xe, lật xe, va chạm liên hoàn, cháy xe trên đường, tàu hỏa tông...)
2. **Kẹt xe / Ùn tắc** (kẹt xe, ùn ứ kéo dài, tắc đường, giao thông tê liệt...)
3. **Cấm đường / Phân luồng** (cấm đường, cấm xe, phân luồng giao thông, tạm đóng cao tốc/cầu...)
4. **Thi công / Hạ tầng** (thi công, rào chắn, sửa chữa đường/cầu, nâng cấp quốc lộ, thông xe...)
5. **Lũ lụt / Ngập nước / Sạt lở** (ngập nước, ngập sâu, triều cường ngập, lũ lụt, sạt lở đất/đèo/đường...)
6. **Sự cố giao thông khác** (sập/hư hỏng cầu, cây đổ chắn đường, hố tử thần, hỏng đèn tín hiệu...)

## Cách sử dụng nhanh (Windows)
- **Quét 1 lần ngay lập tức:** Nháy đúp file `chay_quet_tin.bat`
- **Chạy tự động quét mỗi 15 phút:** Nháy đúp file `chay_tu_dong_15_phut.bat`

Hoặc chạy từ Terminal / PowerShell:
```powershell
# Quét 1 lần (mặc định lấy tin 7 ngày gần nhất, xuất ra output/tin_giao_thong_vn.xlsx)
node src/index.js

# Quét tự động mỗi 10 phút
node src/index.js --watch 10

# Chỉ lấy tin trong 3 ngày gần nhất
node src/index.js --days 3

# Xuất ra đường dẫn Excel tùy chọn
node src/index.js --output output/bao_cao_hom_nay.xlsx

# Xóa lịch sử cũ và quét lại từ đầu
node src/index.js --fresh
```

## Cấu trúc file Excel đầu ra (`output/tin_giao_thong_vn.xlsx`)
- **Sheet `Tất cả tin giao thông`** (mở lên thấy ngay danh sách bài báo, không có sheet số liệu thống kê):
  - `STT` | `Mới` (gắn nhãn `MỚI` màu đỏ + tô nền xanh nhạt cho bài vừa phát hiện) | `Loại tin` (Tai nạn giao thông, Kẹt xe / Ùn tắc, Cấm đường / Phân luồng, Thi công / Hạ tầng, Lũ lụt / Ngập nước / Sạt lở, Sự cố khác) | `Khu vực (VN)` | `Ngày giờ đăng` | `Phát hiện lúc` | `Tin gì?` | `Nguồn báo & link` (tên báo dạng link bấm trực tiếp mở bài)
- **6 Sheet riêng theo từng loại tin**: Tách sẵn để bạn chọn tab xem nhanh riêng từng loại sự cố.

> **Lưu ý về `Ngày giờ phát hiện`:** Tool lưu lịch sử tại `data/articles.json`. Khi chạy lại nhiều lần hoặc chạy chế độ `--watch`, các bài đã từng phát hiện sẽ giữ nguyên mốc **Ngày giờ phát hiện ban đầu**, chỉ các bài mới xuất hiện mới được ghi nhận thời điểm phát hiện mới.
