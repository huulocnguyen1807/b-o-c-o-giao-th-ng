import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DIRECT_RSS_SOURCES, getGoogleNewsSources } from './sources.js';
import { fetchAllFeeds } from './fetcher.js';
import { evaluateVietnamLocation } from './vietnamFilter.js';
import { CATEGORIES, classifyTrafficArticle } from './classifier.js';
import { loadStore, saveStore, mergeArticles } from './store.js';
import { exportToExcel, formatVietnamDateTime } from './excelExporter.js';
import { syncToGoogleSheets } from './googleSheetsSync.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function loadLocalEnv() {
  const envPath = path.join(ROOT_DIR, '.env');
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, 'utf8').split(/\r?\n/);
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!(key in process.env)) {
      process.env[key] = val;
    }
  }
}

loadLocalEnv();

function parseArgs(argv) {
  const opts = {
    output: path.join(ROOT_DIR, 'output', 'tin_giao_thong_vn.xlsx'),
    store: path.join(ROOT_DIR, 'data', 'articles.json'),
    days: 7,
    watchMinutes: 0,
    fresh: false,
    includeGoogle: true,
    help: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--help' || arg === '-h') {
      opts.help = true;
    } else if (arg === '--fresh') {
      opts.fresh = true;
    } else if (arg === '--no-google') {
      opts.includeGoogle = false;
    } else if ((arg === '--output' || arg === '-o') && argv[i + 1]) {
      opts.output = path.resolve(argv[++i]);
    } else if ((arg === '--days' || arg === '-d') && argv[i + 1]) {
      opts.days = Math.max(1, Number(argv[++i]) || 7);
    } else if ((arg === '--watch' || arg === '-w') && argv[i + 1]) {
      opts.watchMinutes = Math.max(1, Number(argv[++i]) || 15);
    } else if (arg === '--watch' || arg === '-w') {
      opts.watchMinutes = 15;
    }
  }
  return opts;
}

function printHelp() {
  console.log(`
Tool thu thập & phân loại tin tức giao thông Việt Nam -> Excel

Cách dùng:
  node src/index.js [tùy chọn]

Tùy chọn:
  -o, --output <path>   Đường dẫn file Excel đầu ra (mặc định: output/tin_giao_thong_vn.xlsx)
  -d, --days <số_ngày>  Chỉ lấy tin đăng trong N ngày gần nhất (mặc định: 7)
  -w, --watch [phút]    Chạy tự động quét định kỳ mỗi X phút (mặc định: 15 phút)
  --fresh               Xóa lịch sử cũ, quét lại từ đầu
  --no-google           Chỉ quét RSS trực tiếp các báo VN, bỏ qua Google News VN
  -h, --help            Hiển thị hướng dẫn
`);
}

export async function runOnce(opts) {
  const scanTime = new Date().toISOString();
  console.log('================================================================');
  console.log(`[${formatVietnamDateTime(scanTime)}] Bắt đầu quét tin tức giao thông Việt Nam...`);

  const sources = [
    ...DIRECT_RSS_SOURCES,
    ...(opts.includeGoogle ? getGoogleNewsSources(Math.min(opts.days, 7)) : []),
  ];

  const feedResults = await fetchAllFeeds(sources);
  const okFeeds = feedResults.filter((r) => r.ok);
  const failedFeeds = feedResults.filter((r) => !r.ok);

  let totalRawItems = 0;
  for (const r of okFeeds) {
    totalRawItems += r.items.length;
  }

  console.log(`- Đã tải thành công ${okFeeds.length}/${sources.length} nguồn RSS (tổng ${totalRawItems} bài thô).`);
  if (failedFeeds.length > 0) {
    console.log(
      `- Nguồn lỗi (${failedFeeds.length}): ${failedFeeds.map((f) => `${f.source} (${f.error})`).join('; ')}`,
    );
  }

  const cutoffMs = Date.now() - opts.days * 24 * 60 * 60 * 1000;
  let excludedForeign = 0;
  let excludedOld = 0;
  let excludedNonTraffic = 0;
  const matchedTrafficArticles = [];

  for (const feed of okFeeds) {
    for (const item of feed.items) {
      // 1. Lọc theo thời gian đăng (nếu có ngày đăng)
      if (item.publishedAt) {
        const pubMs = new Date(item.publishedAt).getTime();
        if (!Number.isNaN(pubMs) && pubMs < cutoffMs) {
          excludedOld += 1;
          continue;
        }
      }

      // 2. Phân loại tin giao thông
      const cls = classifyTrafficArticle(item);
      if (!cls.isTraffic) {
        excludedNonTraffic += 1;
        continue;
      }

      // 3. Lọc chỉ khu vực Việt Nam
      const vnCheck = evaluateVietnamLocation(item);
      if (!vnCheck.isVietnam) {
        excludedForeign += 1;
        continue;
      }

      matchedTrafficArticles.push({
        title: item.title,
        description: item.description,
        link: item.link,
        source: item.source,
        categoryId: cls.primaryCategory.id,
        categoryName: cls.primaryCategory.name,
        secondaryCategories: cls.secondaryCategories.map((c) => c.name),
        location: vnCheck.location,
        matchedKeywords: cls.matchedKeywords,
        publishedAt: item.publishedAt,
        isGoogleNews: item.isGoogleNews,
      });
    }
  }

  const existing = opts.fresh ? [] : loadStore(opts.store).articles;
  const { articles, newCount, updatedCount } = mergeArticles(existing, matchedTrafficArticles, scanTime);
  saveStore(opts.store, articles);

  const exportResult = await exportToExcel(articles, opts.output, {
    scanTime,
    newCount,
    okFeeds: okFeeds.length,
    totalFeeds: sources.length,
  });

  console.log(`- Kết quả lọc lần quét này:`);
  console.log(`  + Khớp tin giao thông VN: ${matchedTrafficArticles.length} bài (trước khử trùng lặp)`);
  console.log(`  + Loại bỏ tin ngoài VN: ${excludedForeign} | Tin không liên quan: ${excludedNonTraffic} | Tin cũ >${opts.days} ngày: ${excludedOld}`);
  console.log(`  + Phát hiện mới: +${newCount} bài | Nâng cấp link gốc: ${updatedCount} bài | Tổng lưu trữ: ${articles.length} bài`);

  console.log(`- Phân loại hiện có trong file Excel:`);
  for (const cat of CATEGORIES) {
    const count = articles.filter((a) => a.categoryId === cat.id).length;
    console.log(`  • ${cat.name}: ${count} bài`);
  }

  if (exportResult.usedFallback) {
    console.log(`! Lưu ý: File đích đang được mở bởi Excel nên đã lưu sang file mới: ${exportResult.outputPath}`);
  } else {
    console.log(`✔ Đã xuất file Excel thành công: ${exportResult.outputPath}`);
  }

  // Đồng bộ tự động lên Google Sheets nếu đã cấu hình Webhook URL
  const webhookUrl = process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim();
  const webhookSecret = process.env.GOOGLE_SHEETS_SECRET?.trim() || '';
  if (webhookUrl) {
    try {
      const syncRes = await syncToGoogleSheets(articles, {
        webhookUrl,
        secret: webhookSecret,
        scanTime,
      });
      console.log(
        `✔ Đã đồng bộ Google Sheets thành công (${syncRes.rowsWritten} bài trên ${syncRes.sheetsUpdated} sheet).`,
      );
    } catch (syncErr) {
      console.error(`✖ Lỗi đồng bộ Google Sheets: ${syncErr.message}`);
      if (process.env.GITHUB_ACTIONS === 'true') {
        throw syncErr;
      }
    }
  }
  console.log('================================================================');
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.help) {
    printHelp();
    return;
  }

  await runOnce(opts);

  if (opts.watchMinutes > 0) {
    console.log(`Chế độ theo dõi tự động đang bật: sẽ quét lại sau mỗi ${opts.watchMinutes} phút. Nhấn Ctrl+C để dừng.`);
    const intervalMs = opts.watchMinutes * 60 * 1000;
    setInterval(async () => {
      try {
        await runOnce({ ...opts, fresh: false });
      } catch (err) {
        console.error('Lỗi trong lần quét định kỳ:', err);
      }
    }, intervalMs);
  }
}

main().catch((err) => {
  console.error('Lỗi khi chạy tool:', err);
  process.exit(1);
});
