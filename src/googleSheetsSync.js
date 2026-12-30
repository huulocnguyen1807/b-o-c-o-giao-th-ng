import { CATEGORIES } from './classifier.js';
import { formatVietnamDateTime } from './excelExporter.js';

/**
 * Đẩy danh sách tin tức giao thông đã phân loại lên Google Sheets thông qua Google Apps Script Web App.
 */
export async function syncToGoogleSheets(articles, { webhookUrl, secret, scanTime }) {
  if (!webhookUrl) {
    return { synced: false, skipped: true };
  }

  const payload = {
    secret: secret || '',
    scanTime,
    scanTimeFormatted: formatVietnamDateTime(scanTime),
    categories: CATEGORIES.map((c) => ({
      id: c.id,
      name: c.name,
      sheetName: c.sheetName,
      colorHex: `#${c.colorHex.slice(2)}`,
      fontHex: `#${c.fontHex.slice(2)}`,
    })),
    articles: articles.map((a) => ({
      categoryId: a.categoryId,
      categoryName: a.categoryName,
      location: a.location || 'Việt Nam',
      publishedAt: formatVietnamDateTime(a.publishedAt),
      detectedAt: formatVietnamDateTime(a.detectedAt),
      isNew: Boolean(scanTime && a.detectedAt === scanTime),
      title: a.title,
      source: a.source || 'Xem bài báo',
      link: a.link,
    })),
  };

  const res = await fetch(webhookUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    redirect: 'follow',
    body: JSON.stringify(payload),
    signal: AbortSignal.timeout(45000),
  });

  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    // Google Apps Script trả HTML nếu sai quyền truy cập ("Who has access" != "Anyone") hoặc URL sai
    throw new Error(
      `Google Sheets Webhook không trả về JSON (HTTP ${res.status}). Hãy kiểm tra lại URL Web App và chắc chắn đã chọn quyền truy cập là "Bất kỳ ai (Anyone)".`,
    );
  }

  if (!res.ok || !json?.ok) {
    throw new Error(`Lỗi đồng bộ Google Sheets: ${json?.error || `HTTP ${res.status}`}`);
  }

  return {
    synced: true,
    skipped: false,
    rowsWritten: json.totalRows ?? articles.length,
    sheetsUpdated: json.sheetsUpdated ?? 0,
  };
}
