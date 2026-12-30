import fs from 'node:fs';
import path from 'node:path';

/**
 * Tạo khóa chuẩn hóa từ tiêu đề để khử trùng lặp giữa báo gốc và Google News.
 */
export function normalizeTitleKey(title) {
  return String(title || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Tính độ tương đồng Jaccard giữa 2 tiêu đề đã chuẩn hóa (để bắt bài giống nhau từ Google News & RSS gốc).
 */
function titleSimilarity(normA, normB) {
  if (!normA || !normB) return 0;
  if (normA === normB) return 1;
  const setA = new Set(normA.split(' ').filter((w) => w.length > 1));
  const setB = new Set(normB.split(' ').filter((w) => w.length > 1));
  if (setA.size === 0 || setB.size === 0) return 0;
  let intersection = 0;
  for (const w of setA) {
    if (setB.has(w)) intersection += 1;
  }
  const union = setA.size + setB.size - intersection;
  return union === 0 ? 0 : intersection / union;
}

export function loadStore(storePath) {
  try {
    if (!fs.existsSync(storePath)) {
      return { updatedAt: null, articles: [] };
    }
    const content = fs.readFileSync(storePath, 'utf8');
    const data = JSON.parse(content);
    if (!Array.isArray(data.articles)) {
      return { updatedAt: null, articles: [] };
    }
    return data;
  } catch {
    return { updatedAt: null, articles: [] };
  }
}

export function saveStore(storePath, articles) {
  const dir = path.dirname(storePath);
  fs.mkdirSync(dir, { recursive: true });
  const payload = {
    updatedAt: new Date().toISOString(),
    total: articles.length,
    articles,
  };
  fs.writeFileSync(storePath, JSON.stringify(payload, null, 2), 'utf8');
}

/**
 * Hợp nhất bài mới vào kho dữ liệu đã lưu:
 * - Bài đã từng thấy -> giữ nguyên `detectedAt` (ngày giờ phát hiện ban đầu).
 * - Nếu bản cũ là Google News còn bản mới là link báo gốc trực tiếp -> nâng cấp link & tóm tắt nhưng vẫn giữ `detectedAt` cũ!
 * - Bài mới hoàn toàn -> gắn `detectedAt = scanIsoTime`.
 */
export function mergeArticles(existingArticles, incomingArticles, scanIsoTime) {
  const merged = existingArticles.map((a) => ({ ...a }));
  const urlIndex = new Map();
  const titleIndex = new Map();

  merged.forEach((a, idx) => {
    if (a.link) urlIndex.set(a.link, idx);
    const tKey = normalizeTitleKey(a.title);
    if (tKey) titleIndex.set(tKey, idx);
  });

  let newCount = 0;
  let updatedCount = 0;

  // Ưu tiên xử lý bài từ RSS trực tiếp trước Google News để link gốc luôn được chọn
  const orderedIncoming = [...incomingArticles].sort((a, b) => Number(a.isGoogleNews) - Number(b.isGoogleNews));

  for (const item of orderedIncoming) {
    const tKey = normalizeTitleKey(item.title);
    let existingIdx = urlIndex.get(item.link);

    if (existingIdx === undefined && tKey) {
      existingIdx = titleIndex.get(tKey);
    }

    // Kiểm tra trùng lặp tiêu đề gần giống (>= 85% từ giống nhau, cùng nguồn hoặc link Google News)
    if (existingIdx === undefined && tKey) {
      for (let i = 0; i < merged.length; i += 1) {
        const candidateKey = normalizeTitleKey(merged[i].title);
        if (titleSimilarity(tKey, candidateKey) >= 0.88) {
          existingIdx = i;
          break;
        }
      }
    }

    if (existingIdx !== undefined) {
      const prev = merged[existingIdx];
      // Nâng cấp thông tin nếu bản mới từ RSS báo gốc (có link trực tiếp & mô tả tốt hơn Google News)
      if (prev.isGoogleNews && !item.isGoogleNews) {
        merged[existingIdx] = {
          ...prev,
          link: item.link,
          description: item.description || prev.description,
          source: item.source || prev.source,
          isGoogleNews: false,
          publishedAt: item.publishedAt || prev.publishedAt,
          // Giữ nguyên detectedAt ban đầu!
        };
        urlIndex.set(item.link, existingIdx);
        updatedCount += 1;
      }
      continue;
    }

    const record = {
      title: item.title,
      description: item.description || '',
      link: item.link,
      source: item.source,
      categoryId: item.categoryId,
      categoryName: item.categoryName,
      secondaryCategories: item.secondaryCategories || [],
      location: item.location,
      matchedKeywords: item.matchedKeywords || [],
      publishedAt: item.publishedAt || null,
      detectedAt: scanIsoTime,
      isGoogleNews: Boolean(item.isGoogleNews),
    };

    const newIdx = merged.length;
    merged.push(record);
    urlIndex.set(record.link, newIdx);
    if (tKey) titleIndex.set(tKey, newIdx);
    newCount += 1;
  }

  // Sắp xếp mới nhất lên đầu theo ngày đăng (nếu thiếu ngày đăng thì theo ngày phát hiện)
  merged.sort((a, b) => {
    const timeA = new Date(a.publishedAt || a.detectedAt).getTime();
    const timeB = new Date(b.publishedAt || b.detectedAt).getTime();
    return timeB - timeA;
  });

  return { articles: merged, newCount, updatedCount };
}
