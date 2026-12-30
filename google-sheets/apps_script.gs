/**
 * Google Apps Script nhận dữ liệu tin tức giao thông Việt Nam từ GitHub Actions (24/7)
 * và tự động cập nhật đẹp lên Google Sheets.
 *
 * HƯỚNG DẪN NHANH:
 * 1. Mở file Google Sheets của bạn -> chọn "Tiện ích mở rộng" (Extensions) -> "Apps Script".
 * 2. Xóa toàn bộ code mẫu mặc định, dán toàn bộ file này vào.
 * 3. Đổi giá trị SECRET_TOKEN bên dưới thành 1 mật khẩu tự đặt của riêng bạn (VD: "giao-thong-vn-2026").
 * 4. Nhấn Lưu (Ctrl+S) -> bấm "Triển khai" (Deploy) -> "Triển khai mới" (New deployment).
 * 5. Chọn loại: "Ứng dụng web" (Web app)
 *    - Thực thi dưới dạng (Execute as): Tôi (Me)
 *    - Người có quyền truy cập (Who has access): Bất kỳ ai (Anyone)
 * 6. Bấm "Triển khai" -> Cấp quyền -> Copy đường link "URL ứng dụng web" dán vào GitHub Secret.
 */

const SECRET_TOKEN = 'DOI_MAT_KHAU_CUA_BAN_TAI_DAY';

const HEADERS = [
  'STT',
  'Mới',
  'Loại tin',
  'Khu vực (VN)',
  'Ngày giờ đăng',
  'Phát hiện lúc',
  'Tin gì?',
  'Nguồn báo & link',
];

const COL_WIDTHS = [55, 65, 185, 155, 135, 135, 480, 195];

function doGet() {
  return ContentService.createTextOutput(
    JSON.stringify({
      ok: true,
      message: 'Webhook tin tức giao thông Việt Nam đang hoạt động!',
    }),
  ).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  try {
    const rawBody = e && e.postData && e.postData.contents ? e.postData.contents : '';
    if (!rawBody) {
      return jsonResponse({ ok: false, error: 'Không có dữ liệu gửi lên' });
    }

    const data = JSON.parse(rawBody);
    if (SECRET_TOKEN && data.secret !== SECRET_TOKEN) {
      return jsonResponse({ ok: false, error: 'Sai mã bảo mật (GOOGLE_SHEETS_SECRET)' });
    }

    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const articles = Array.isArray(data.articles) ? data.articles : [];
    const categories = Array.isArray(data.categories) ? data.categories : [];

    const catColorMap = {};
    categories.forEach(function (c) {
      catColorMap[c.id] = {
        bg: c.colorHex || '#F3F4F6',
        fg: c.fontHex || '#0F172A',
      };
    });

    // 1. Cập nhật sheet chính "Tất cả tin giao thông"
    writeArticleSheet(ss, 'Tất cả tin giao thông', articles, catColorMap);

    // 2. Cập nhật 6 sheet riêng theo từng loại tin
    categories.forEach(function (cat) {
      const filtered = articles.filter(function (a) {
        return a.categoryId === cat.id;
      });
      writeArticleSheet(ss, cat.sheetName, filtered, catColorMap);
    });

    // Xóa Sheet1 / Trang tính1 trống mặc định nếu còn tồn tại
    ['Sheet1', 'Trang tính1'].forEach(function (defaultName) {
      const defaultSheet = ss.getSheetByName(defaultName);
      if (defaultSheet && ss.getSheets().length > 1) {
        ss.deleteSheet(defaultSheet);
      }
    });

    return jsonResponse({
      ok: true,
      totalRows: articles.length,
      sheetsUpdated: 1 + categories.length,
      scanTime: data.scanTimeFormatted || '',
    });
  } catch (err) {
    return jsonResponse({
      ok: false,
      error: err && err.message ? err.message : String(err),
    });
  }
}

function writeArticleSheet(ss, sheetName, articles, catColorMap) {
  let sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    sheet = ss.insertSheet(sheetName);
  }

  // Xóa filter cũ nếu có trước khi ghi đè dữ liệu
  const existingFilter = sheet.getFilter();
  if (existingFilter) {
    existingFilter.remove();
  }
  sheet.clear();

  // Ghi dòng tiêu đề
  const headerRange = sheet.getRange(1, 1, 1, HEADERS.length);
  headerRange
    .setValues([HEADERS])
    .setBackground('#1F4E78')
    .setFontColor('#FFFFFF')
    .setFontWeight('bold')
    .setFontSize(11)
    .setVerticalAlignment('middle')
    .setHorizontalAlignment('center');

  // Căn trái riêng 2 cột chữ dài trên header
  sheet.getRange(1, 4).setHorizontalAlignment('left');
  sheet.getRange(1, 7).setHorizontalAlignment('left');
  sheet.getRange(1, 8).setHorizontalAlignment('left');

  sheet.setFrozenRows(1);
  sheet.setRowHeight(1, 32);

  // Đặt độ rộng từng cột
  COL_WIDTHS.forEach(function (width, i) {
    sheet.setColumnWidth(i + 1, width);
  });

  if (articles.length === 0) {
    headerRange.createFilter();
    return;
  }

  const numRows = articles.length;
  const rows = [];
  const bgGrid = [];
  const fontColorGrid = [];
  const fontWeightGrid = [];
  const richLinks = [];

  for (let i = 0; i < numRows; i += 1) {
    const a = articles[i];
    const isNew = Boolean(a.isNew);
    const rowBg = isNew ? '#E2EFDA' : i % 2 === 1 ? '#F8FAFC' : '#FFFFFF';
    const catStyle = catColorMap[a.categoryId] || { bg: '#F3F4F6', fg: '#0F172A' };

    rows.push([
      i + 1,
      isNew ? 'MỚI' : '',
      a.categoryName || '',
      a.location || 'Việt Nam',
      a.publishedAt || 'Chưa rõ',
      a.detectedAt || 'Chưa rõ',
      a.title || '',
      a.source || 'Xem bài báo',
    ]);

    bgGrid.push([rowBg, rowBg, catStyle.bg, rowBg, rowBg, rowBg, rowBg, rowBg]);

    fontColorGrid.push([
      '#0F172A',
      isNew ? '#C00000' : '#0F172A',
      catStyle.fg,
      '#0F172A',
      '#1E293B',
      '#334155',
      '#0F172A',
      '#0563C1',
    ]);

    fontWeightGrid.push([
      'bold',
      isNew ? 'bold' : 'normal',
      'bold',
      'normal',
      'bold',
      'normal',
      'bold',
      'normal',
    ]);

    // Tạo hyperlink không phụ thuộc ngôn ngữ (, hay ;) bằng RichTextValue
    const builder = SpreadsheetApp.newRichTextValue().setText(a.source || 'Xem bài báo');
    if (a.link && /^https?:\/\//i.test(a.link)) {
      builder.setLinkUrl(a.link);
    }
    richLinks.push([builder.build()]);
  }

  const dataRange = sheet.getRange(2, 1, numRows, HEADERS.length);
  dataRange
    .setValues(rows)
    .setBackgrounds(bgGrid)
    .setFontColors(fontColorGrid)
    .setFontWeights(fontWeightGrid)
    .setFontSize(10)
    .setVerticalAlignment('middle')
    .setBorder(true, true, true, true, true, true, '#D9E2EC', SpreadsheetApp.BorderStyle.SOLID);

  // Căn lề từng cột dữ liệu
  sheet.getRange(2, 1, numRows, 3).setHorizontalAlignment('center');
  sheet.getRange(2, 4, numRows, 1).setHorizontalAlignment('left').setWrap(true);
  sheet.getRange(2, 5, numRows, 2).setHorizontalAlignment('center');
  sheet.getRange(2, 7, numRows, 1).setHorizontalAlignment('left').setWrap(true);
  sheet.getRange(2, 8, numRows, 1).setHorizontalAlignment('left').setRichTextValues(richLinks);

  // Bật bộ lọc trên toàn bảng
  sheet.getRange(1, 1, numRows + 1, HEADERS.length).createFilter();
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
