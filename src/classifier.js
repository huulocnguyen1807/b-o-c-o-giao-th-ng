/**
 * Bộ phân loại tin tức giao thông Việt Nam theo danh mục.
 */

export const CATEGORIES = [
  {
    id: 'tai_nan',
    name: 'Tai nạn giao thông',
    sheetName: 'Tai nạn giao thông',
    colorHex: 'FFFDE2E2', // Đỏ nhạt
    fontHex: 'FF991B1B',
  },
  {
    id: 'ket_xe',
    name: 'Kẹt xe / Ùn tắc',
    sheetName: 'Kẹt xe - Ùn tắc',
    colorHex: 'FFFEF3C7', // Vàng cam nhạt
    fontHex: 'FF92400E',
  },
  {
    id: 'cam_duong',
    name: 'Cấm đường / Phân luồng',
    sheetName: 'Cấm đường - Phân luồng',
    colorHex: 'FFEDE9FE', // Tím nhạt
    fontHex: 'FF5B21B6',
  },
  {
    id: 'thi_cong',
    name: 'Thi công / Hạ tầng',
    sheetName: 'Thi công - Hạ tầng',
    colorHex: 'FFDBEAFE', // Xanh dương nhạt
    fontHex: 'FF1E40AF',
  },
  {
    id: 'ngap_lut',
    name: 'Lũ lụt / Ngập nước / Sạt lở',
    sheetName: 'Lũ lụt - Ngập - Sạt lở',
    colorHex: 'FFD1FAE5', // Xanh ngọc nhạt
    fontHex: 'FF065F46',
  },
  {
    id: 'su_co_khac',
    name: 'Sự cố giao thông khác',
    sheetName: 'Sự cố giao thông khác',
    colorHex: 'FFF3F4F6', // Xám nhạt
    fontHex: 'FF374151',
  },
];

// Từ khóa ngữ cảnh giao thông / hạ tầng đường bộ (dùng để kiểm chứng các từ khóa dễ bị nhiễu như "thi công", "rào chắn", "cháy")
const TRAFFIC_CONTEXT_TERMS = [
  'giao thông', 'tuyến đường', 'mặt đường', 'lòng đường', 'vỉa hè', 'đường bộ', 'đường sắt',
  'quốc lộ', 'tỉnh lộ', 'cao tốc', 'vành đai', 'đại lộ', 'hầm chui', 'cầu vượt', 'nút giao',
  'ngã tư', 'ngã ba', 'vòng xoay', 'bùng binh', 'trạm thu phí', 'dải phân cách', 'làn đường',
  'xe máy', 'ô tô', 'xe tải', 'xe khách', 'xe buýt', 'xe đầu kéo', 'container', 'xe ben',
  'xe bồn', 'rơ moóc', 'tàu hỏa', 'đường ray', 'metro', 'bến xe', 'phà ', 'cầu ', 'đèo ',
  'hầm ', 'sân bay', 'cảng hàng không', 'csgt', 'lưu thông', 'phương tiện', 'tài xế', 'lái xe',
  'biển báo', 'đèn tín hiệu', 'đèn đỏ', 'ql1', 'ql2', 'ql3', 'ql5', 'ql6', 'ql13', 'ql14',
  'ql18', 'ql20', 'ql22', 'ql32', 'ql51', 'ql55', 'ql60', 'ql80', 'đt', 'dt',
];

// Cụm từ loại trừ (tin không liên quan giao thông đường bộ)
const GLOBAL_NEGATIVE_PATTERNS = [
  /\btai nạn lao động\b/i,
  /\btai nạn nghề nghiệp\b/i,
  /\bngập tràn\b/i,
  /\bngập sắc\b/i,
  /\bngập trong\s+(hạnh phúc|niềm vui|nợ|rác|lỗ)\b/i,
  /\bcấm vận\b/i,
  /\bcấm thi đấu\b/i,
  /\bcấm sóng\b/i,
  /\bcấm xuất khẩu\b/i,
  /\bcấm nhập khẩu\b/i,
  /\bcấm xuất cảnh\b/i,
  /\bmở rộng đường bay\b/i,
  /\bsự cố thang máy\b/i,
  /\ban ninh hàng hải\b/i,
  /\blưu thông máu\b/i,
  /\blưu thông khí huyết\b/i,
  /\blưu thông tiền tệ\b/i,
  /\blưu thông hàng hóa\b/i,
  /\b(mbappe|messi|ronaldo|soccer awards|quả bóng vàng|ngoại hạng anh|champions league)\b/i,
];

/**
 * Luật nhận diện từng nhóm:
 * - strong: khớp trực tiếp là đủ tính điểm cao (không cần ngữ cảnh phụ)
 * - contextual: chỉ tính điểm nếu bài có ngữ cảnh giao thông (TRAFFIC_CONTEXT_TERMS)
 */
const CATEGORY_RULES = {
  tai_nan: {
    strong: [
      'tai nạn giao thông', 'tngt', 'tông xe', 'đâm xe', 'va chạm giao thông',
      'tai nạn liên hoàn', 'va chạm liên hoàn', 'đâm liên hoàn', 'tông liên hoàn',
      'xe tải tông', 'xe khách tông', 'ô tô tông', 'xe điên', 'xe tông', 'xe đâm',
      'lật xe', 'xe khách lật', 'xe tải lật', 'xe bồn lật', 'lật container',
      'cán tử vong', 'cán chết', 'tông tử vong', 'tông chết', 'tông hàng loạt',
      'tông dải phân cách', 'đâm dải phân cách', 'lao xuống vực', 'rơi xuống vực',
      'lao xuống sông', 'rơi xuống kênh', 'tông vào nhà dân', 'đâm vào đuôi xe',
      'tông đuôi', 'tàu hỏa tông', 'tàu hỏa đâm', 'va chạm với tàu hỏa',
      'cháy xe khách', 'cháy xe tải', 'cháy ô tô', 'cháy xe trên cao tốc',
      'bốc cháy trên đường', 'bốc cháy khi đang chạy',
    ],
    contextual: [
      'va chạm', 'gây tai nạn', 'vụ tai nạn', 'tai nạn nghiêm trọng', 'tai nạn thảm khốc',
      'bị tông', 'mất lái', 'nổ lốp', 'mất phanh', 'chạy ngược chiều', 'cán qua người',
      'tử vong tại chỗ', 'kẹt trong cabin', 'mắc kẹt trong cabin',
    ],
  },
  ket_xe: {
    strong: [
      'kẹt xe', 'ùn tắc giao thông', 'ùn tắc nghiêm trọng', 'ùn tắc kéo dài',
      'ùn ứ giao thông', 'ùn ứ kéo dài', 'tắc đường', 'tắc nghẽn giao thông',
      'kẹt cứng', 'giao thông ùn tắc', 'giao thông tê liệt', 'tê liệt giao thông',
      'xếp hàng dài trên cao tốc', 'nối đuôi nhau hàng km', 'nối đuôi nhau nhiều km',
      'nhích từng chút', 'chôn chân trên đường', 'quá tải giao thông', 'điểm đen ùn tắc',
      'lưu thông khó khăn', 'lưu thông chậm', 'cản trở lưu thông', 'gián đoạn lưu thông',
    ],
    contextual: [
      'ùn tắc', 'ùn ứ', 'tắc nghẽn', 'dòng xe kéo dài', 'dòng phương tiện', 'đông nghịt xe',
      'di chuyển chậm', 'xếp hàng dài', 'ách tắc',
    ],
  },
  cam_duong: {
    strong: [
      'cấm đường', 'cấm xe', 'cấm ô tô', 'cấm xe tải', 'cấm xe máy', 'cấm xe khách',
      'cấm lưu thông', 'phân luồng giao thông', 'tổ chức lại giao thông', 'điều chỉnh giao thông',
      'hạn chế lưu thông', 'hạn chế phương tiện', 'tạm đóng đường', 'đóng đường',
      'tạm đóng cao tốc', 'đóng cao tốc', 'đóng nút giao', 'phong tỏa tuyến đường',
      'cấm phương tiện', 'tạm cấm phương tiện', 'cấm phương tiện lưu thông',
      'điều tiết giao thông', 'lộ trình thay thế', 'cấm đi qua cầu',
      'cấm xe qua cầu', 'cấm đậu xe', 'cấm dừng đỗ', 'rào chắn cấm đường',
      'lưu thông một chiều', 'lưu thông 1 chiều', 'điều chỉnh lưu thông', 'tổ chức lưu thông',
      'lưu thông trở lại',
    ],
    contextual: [
      'phân luồng', 'tạm ngưng lưu thông', 'tạm dừng lưu thông', 'ngưng lưu thông',
      'điều chỉnh lộ trình', 'cấm đi ngược chiều', 'đóng làn', 'tạm đóng làn',
      'lưu thông',
    ],
  },
  thi_cong: {
    strong: [
      'thi công đường', 'thi công cầu', 'thi công cao tốc', 'thi công nút giao',
      'thi công hầm chui', 'thi công mở rộng', 'thi công nâng cấp quốc lộ',
      'sửa chữa đường', 'sửa chữa cầu', 'sửa chữa mặt đường', 'sửa chữa cao tốc',
      'sửa chữa quốc lộ', 'nâng cấp quốc lộ', 'mở rộng quốc lộ', 'mở rộng đường',
      'rào chắn thi công', 'lập rào chắn', 'đào đường', 'thảm nhựa mặt đường',
      'vá ổ gà', 'xử lý sụt lún mặt đường', 'khắc phục hư hỏng mặt đường',
      'thông xe kỹ thuật', 'chính thức thông xe', 'khởi công cao tốc', 'khởi công cầu',
      'dự án cao tốc', 'dự án vành đai', 'cầu vượt thép', 'hầm chui nút giao',
    ],
    contextual: [
      'thi công', 'rào chắn', 'sửa chữa', 'nâng cấp', 'khởi công',
      'thông xe', 'hợp long', 'giải phóng mặt bằng', 'trải thảm nhựa', 'bảo trì',
      'cải tạo mặt đường', 'dự án giao thông', 'hạ tầng giao thông',
    ],
  },
  ngap_lut: {
    strong: [
      'ngập nước', 'ngập sâu', 'ngập úng', 'ngập nặng', 'ngập cục bộ', 'ngập diện rộng',
      'lũ lụt', 'lũ quét', 'mưa lũ', 'ngập lụt', 'nước lũ', 'lũ dâng',
      'triều cường gây ngập', 'triều cường ngập', 'mưa lớn gây ngập', 'đường biến thành sông',
      'phố biến thành sông', 'biển nước', 'xe chết máy vì ngập', 'bì bõm lội nước',
      'sạt lở đất', 'sạt lở đèo', 'sạt lở đường', 'sạt lở quốc lộ', 'sạt lở taluy',
      'sạt lở núi', 'đất đá tràn xuống đường', 'chia cắt giao thông', 'cô lập giao thông',
      'nước tràn qua đường', 'ngập tràn qua cầu', 'cầu tràn bị ngập', 'cuốn trôi cầu',
    ],
    contextual: [
      'ngập', 'ngập kéo dài', 'sạt lở', 'sụt lún', 'xói lở', 'lũ ống',
      'mưa lớn', 'triều cường', 'nước dâng cao', 'ngập ngang bánh xe',
    ],
  },
  su_co_khac: {
    strong: [
      'sập cầu', 'gãy cầu', 'nứt cầu', 'hư hỏng cầu', 'cây xanh ngã đổ đè',
      'cây đổ chắn đường', 'cây đổ đè ô tô', 'cây đổ đè xe máy', 'hố tử thần trên đường',
      'sụt lún mặt đường', 'mặt đường nứt toác', 'rơi dầm cầu', 'sự cố giao thông',
      'đèn tín hiệu hư hỏng', 'đèn giao thông hỏng', 'cháy xe giữa đường',
      'đổ dầu loang trên đường', 'rơi hàng hóa ra đường', 'cáp điện sà xuống đường',
    ],
    contextual: [
      'cây đổ', 'cột điện đổ', 'hố tử thần', 'cháy xe',
      'đứt dây cáp', 'nguy hiểm cho người đi đường', 'tiềm ẩn nguy cơ tai nạn',
    ],
  },
};

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function hasTerm(textLower, term) {
  const trimmed = term.trim();
  if (!trimmed) return false;
  if (term.endsWith(' ')) {
    const regex = new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegex(trimmed)}\\s`, 'u');
    return regex.test(textLower);
  }
  const regex = new RegExp(`(?<![\\p{L}\\p{N}])${escapeRegex(trimmed)}(?![\\p{L}\\p{N}])`, 'u');
  return regex.test(textLower);
}

/**
 * Phân loại một bài viết thành các nhóm tin giao thông.
 * @param {object} item - { title, description, alwaysTrafficHint }
 * @returns {{
 *   isTraffic: boolean,
 *   primaryCategory: object | null,
 *   secondaryCategories: object[],
 *   matchedKeywords: string[],
 *   score: number
 * }}
 */
export function classifyTrafficArticle(item) {
  const title = (item.title || '').trim();
  const description = (item.description || '').trim();
  const titleLower = title.toLowerCase();
  const descLower = description.toLowerCase();
  const fullLower = `${titleLower} ${descLower}`;

  // Kiểm tra ngữ cảnh giao thông chung
  const hasTrafficContext =
    Boolean(item.alwaysTrafficHint) ||
    TRAFFIC_CONTEXT_TERMS.some((term) => hasTerm(fullLower, term));

  // Kiểm tra loại trừ toàn cục trên tiêu đề
  const hitGlobalNegative = GLOBAL_NEGATIVE_PATTERNS.some((rx) => rx.test(titleLower));
  if (hitGlobalNegative) {
    return {
      isTraffic: false,
      primaryCategory: null,
      secondaryCategories: [],
      matchedKeywords: [],
      score: 0,
    };
  }

  const scores = [];
  const allMatchedKeywords = new Set();

  for (const cat of CATEGORIES) {
    const rule = CATEGORY_RULES[cat.id];
    let score = 0;
    const catKeywords = [];

    for (const kw of rule.strong) {
      const inTitle = hasTerm(titleLower, kw);
      const inDesc = !inTitle && hasTerm(descLower, kw);
      if (inTitle) {
        score += 5;
        catKeywords.push(kw);
        allMatchedKeywords.add(kw);
      } else if (inDesc) {
        score += 2;
        catKeywords.push(kw);
        allMatchedKeywords.add(kw);
      }
    }

    if (hasTrafficContext) {
      for (const kw of rule.contextual) {
        const inTitle = hasTerm(titleLower, kw);
        const inDesc = !inTitle && hasTerm(descLower, kw);
        if (inTitle) {
          score += 3;
          catKeywords.push(kw);
          allMatchedKeywords.add(kw);
        } else if (inDesc) {
          score += 1;
          catKeywords.push(kw);
          allMatchedKeywords.add(kw);
        }
      }
    }

    // Yêu cầu tối thiểu để nhận diện một nhóm:
    // - Với tai nạn, kẹt xe, cấm đường, ngập lụt: >= 2 điểm (1 strong trong desc hoặc 1 strong/contextual trong title)
    // - Với thi công và sự cố khác: >= 3 điểm để giảm tin nhiễu không phải giao thông
    const minThreshold = cat.id === 'thi_cong' || cat.id === 'su_co_khac' ? 3 : 2;
    if (score >= minThreshold) {
      scores.push({ category: cat, score, keywords: catKeywords });
    }
  }

  if (scores.length === 0) {
    return {
      isTraffic: false,
      primaryCategory: null,
      secondaryCategories: [],
      matchedKeywords: [],
      score: 0,
    };
  }

  // Sắp xếp theo điểm giảm dần; ưu tiên tiêu đề mạnh nhất
  scores.sort((a, b) => b.score - a.score);

  const primary = scores[0];
  const secondary = scores.slice(1).map((s) => s.category);

  // Kiểm tra lần cuối cho nhóm ngập lụt nếu không có ngữ cảnh giao thông:
  // Chấp nhận nếu là tin lũ lụt/ngập nước/sạt lở thật sự tại VN (strong keyword),
  // nhưng loại nếu chỉ là từ "ngập" mơ hồ trong bài không liên quan thiên tai/giao thông.
  if (primary.category.id === 'ngap_lut' && !hasTrafficContext) {
    const hasStrongFlood = CATEGORY_RULES.ngap_lut.strong.some((kw) => hasTerm(fullLower, kw));
    if (!hasStrongFlood) {
      return {
        isTraffic: false,
        primaryCategory: null,
        secondaryCategories: [],
        matchedKeywords: [],
        score: 0,
      };
    }
  }

  return {
    isTraffic: true,
    primaryCategory: primary.category,
    secondaryCategories: secondary,
    matchedKeywords: [...allMatchedKeywords].slice(0, 8),
    score: primary.score,
  };
}
