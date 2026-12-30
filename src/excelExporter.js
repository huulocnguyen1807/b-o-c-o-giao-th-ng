import fs from 'node:fs';
import path from 'node:path';
import ExcelJS from 'exceljs';
import { CATEGORIES } from './classifier.js';

const CATEGORY_MAP = new Map(CATEGORIES.map((c) => [c.id, c]));

export const NEW_ARTICLE_WINDOW_HOURS = 6;

/**
 * Kiểm tra bài viết có nằm trong khoảng N tiếng gần nhất (mặc định 6 tiếng) hay không.
 * Ưu tiên tính theo ngày giờ đăng (publishedAt); nếu thiếu thì tính theo ngày giờ phát hiện (detectedAt).
 */
export function isArticleNew(article, referenceIsoTime, hours = NEW_ARTICLE_WINDOW_HOURS) {
  const refMs = new Date(referenceIsoTime || Date.now()).getTime();
  const articleIso = article?.publishedAt || article?.detectedAt;
  if (!articleIso || Number.isNaN(refMs)) return false;

  const articleMs = new Date(articleIso).getTime();
  if (Number.isNaN(articleMs)) return false;

  const diffMs = refMs - articleMs;
  const maxMs = hours * 60 * 60 * 1000;
  // Cho phép lệch đồng hồ tối đa 30 phút về tương lai
  return diffMs <= maxMs && diffMs >= -30 * 60 * 1000;
}

/**
 * Định dạng ISO timestamp sang giờ Việt Nam (UTC+7): DD/MM/YYYY HH:mm
 */
export function formatVietnamDateTime(isoString, includeSeconds = false) {
  if (!isoString) return 'Chưa rõ';
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return 'Chưa rõ';

  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Ho_Chi_Minh',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(d);

  const map = Object.fromEntries(parts.map((p) => [p.type, p.value]));
  return includeSeconds
    ? `${map.day}/${map.month}/${map.year} ${map.hour}:${map.minute}:${map.second}`
    : `${map.day}/${map.month}/${map.year} ${map.hour}:${map.minute}`;
}

function applyHeaderStyle(row) {
  row.height = 28;
  row.eachCell((cell) => {
    cell.font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFFFFFFF' } };
    cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1F4E78' } };
    cell.alignment = { vertical: 'middle', horizontal: 'left', wrapText: false };
    cell.border = {
      top: { style: 'thin', color: { argb: 'FFCBD5E1' } },
      bottom: { style: 'medium', color: { argb: 'FF0F172A' } },
      left: { style: 'thin', color: { argb: 'FF334155' } },
      right: { style: 'thin', color: { argb: 'FF334155' } },
    };
  });
  row.getCell(1).alignment = { vertical: 'middle', horizontal: 'center' };
  row.getCell(2).alignment = { vertical: 'middle', horizontal: 'center' };
  row.getCell(3).alignment = { vertical: 'middle', horizontal: 'center' };
  row.getCell(5).alignment = { vertical: 'middle', horizontal: 'center' };
  row.getCell(6).alignment = { vertical: 'middle', horizontal: 'center' };
}

function populateArticleSheet(workbook, sheetName, articles, latestScanTime) {
  const ws = workbook.addWorksheet(sheetName, {
    views: [{ state: 'frozen', ySplit: 1 }],
  });

  ws.columns = [
    { header: 'STT', key: 'stt', width: 9 },
    { header: 'Mới', key: 'isNew', width: 10 },
    { header: 'Loại tin', key: 'category', width: 26 },
    { header: 'Khu vực (VN)', key: 'location', width: 20 },
    { header: 'Ngày giờ đăng', key: 'publishedAt', width: 19 },
    { header: 'Phát hiện lúc', key: 'detectedAt', width: 19 },
    { header: 'Tin gì?', key: 'title', width: 68 },
    { header: 'Nguồn báo & link', key: 'sourceLink', width: 28 },
  ];

  applyHeaderStyle(ws.getRow(1));

  articles.forEach((article, idx) => {
    const isNew = isArticleNew(article, latestScanTime);
    const sourceLabel = article.source || 'Xem bài báo';

    const row = ws.addRow({
      stt: idx + 1,
      isNew: isNew ? 'MỚI' : '',
      category: article.categoryName,
      location: article.location || 'Việt Nam',
      publishedAt: formatVietnamDateTime(article.publishedAt),
      detectedAt: formatVietnamDateTime(article.detectedAt),
      title: article.title,
      sourceLink: {
        text: sourceLabel,
        hyperlink: article.link,
      },
    });

    const estimatedLines = Math.max(1, Math.ceil((article.title || '').length / 62));
    row.height = Math.max(24, estimatedLines * 18 + 6);

    const isEven = idx % 2 === 1;
    let baseFill;
    if (isNew) {
      // Nền xanh lá nhạt nổi bật cho tin mới phát hiện (giống mẫu)
      baseFill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFE2EFDA' } };
    } else if (isEven) {
      baseFill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF8FAFC' } };
    } else {
      baseFill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFFFFF' } };
    }

    row.eachCell({ includeEmpty: true }, (cell, colNumber) => {
      cell.font = { name: 'Calibri', size: 11, color: { argb: 'FF0F172A' } };
      cell.fill = baseFill;
      cell.alignment = {
        vertical: 'middle',
        horizontal: colNumber === 1 || colNumber === 2 || colNumber === 5 || colNumber === 6 ? 'center' : 'left',
        wrapText: colNumber === 7 || colNumber === 4,
      };
      cell.border = {
        top: { style: 'thin', color: { argb: 'FFD9E2EC' } },
        bottom: { style: 'thin', color: { argb: 'FFD9E2EC' } },
        left: { style: 'thin', color: { argb: 'FFD9E2EC' } },
        right: { style: 'thin', color: { argb: 'FFD9E2EC' } },
      };
    });

    // STT đậm
    row.getCell(1).font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FF0F172A' } };

    // Chữ "MỚI" đỏ đậm
    if (isNew) {
      row.getCell(2).font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FFC00000' } };
    }

    // Tô màu nhãn loại tin (Tai nạn / Kẹt xe / Cấm đường / Thi công / Lũ lụt...)
    const catMeta = CATEGORY_MAP.get(article.categoryId);
    if (catMeta) {
      const catCell = row.getCell(3);
      catCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: catMeta.colorHex } };
      catCell.font = { name: 'Calibri', size: 10.5, bold: true, color: { argb: catMeta.fontHex } };
      catCell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
    }

    // Ngày giờ đậm vừa dễ nhìn
    row.getCell(5).font = { name: 'Calibri', size: 10.5, bold: true, color: { argb: 'FF1E293B' } };
    row.getCell(6).font = { name: 'Calibri', size: 10.5, color: { argb: 'FF334155' } };

    // Tiêu đề bài báo đậm
    row.getCell(7).font = { name: 'Calibri', size: 11, bold: true, color: { argb: 'FF0F172A' } };

    // Nguồn báo kèm link bấm trực tiếp màu xanh gạch chân
    row.getCell(8).font = {
      name: 'Calibri',
      size: 11,
      bold: false,
      color: { argb: 'FF0563C1' },
      underline: true,
    };
  });

  // Bật AutoFilter trên toàn bộ bảng
  ws.autoFilter = {
    from: { row: 1, column: 1 },
    to: { row: Math.max(1, articles.length + 1), column: 8 },
  };
}

function buildFallbackPath(targetPath) {
  const dir = path.dirname(targetPath);
  const ext = path.extname(targetPath) || '.xlsx';
  const base = path.basename(targetPath, ext);
  const stamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, 19);
  return path.join(dir, `${base}_${stamp}${ext}`);
}

/**
 * Xuất danh sách bài báo giao thông ra file Excel gọn gàng (bỏ sheet thống kê số liệu).
 */
export async function exportToExcel(articles, outputPath, meta) {
  const workbook = new ExcelJS.Workbook();
  workbook.creator = 'Tool Tin Tức Giao Thông VN';
  workbook.created = new Date();
  workbook.modified = new Date();

  const latestScanTime = meta?.scanTime || null;

  // Sheet 1: Mở ra là thấy ngay toàn bộ bài báo kèm phân loại, ngày giờ và link
  populateArticleSheet(workbook, 'Tất cả tin giao thông', articles, latestScanTime);

  // Các sheet riêng theo từng nhóm phân loại (chỉ tạo sheet hoặc tạo đủ 6 nhóm)
  for (const cat of CATEGORIES) {
    const catArticles = articles.filter((a) => a.categoryId === cat.id);
    populateArticleSheet(workbook, cat.sheetName, catArticles, latestScanTime);
  }

  fs.mkdirSync(path.dirname(outputPath), { recursive: true });

  try {
    await workbook.xlsx.writeFile(outputPath);
    return { outputPath, usedFallback: false };
  } catch (err) {
    if (err && (err.code === 'EBUSY' || err.code === 'EPERM')) {
      const fallbackPath = buildFallbackPath(outputPath);
      await workbook.xlsx.writeFile(fallbackPath);
      return { outputPath: fallbackPath, usedFallback: true };
    }
    throw err;
  }
}

