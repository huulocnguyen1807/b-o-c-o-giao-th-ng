/**
 * Bộ lọc chỉ giữ tin tức tại Việt Nam và tự động nhận diện tỉnh/thành/khu vực.
 */

// Danh sách tỉnh/thành phố và địa danh lớn tại Việt Nam (canonical -> aliases)
const VN_LOCATIONS = [
  ['TP.HCM', ['tp.hcm', 'tp hcm', 'tphcm', 'tp. hcm', 'hồ chí minh', 'sài gòn', 'thủ đức', 'bình chánh', 'hóc môn', 'củ chi', 'nhà bè', 'cần giờ', 'tân bình', 'tân phú', 'bình thạnh', 'gò vấp', 'phú nhuận', 'tân sơn nhất', 'cát lái', 'an phú', 'ngã tư hàng xanh', 'cầu bình lợi', 'cầu sài gòn', 'hầm thủ thiêm', 'cầu phú mỹ', 'bến xe miền đông', 'bến xe miền tây', 'thanh đa', 'bình quới']],
  ['Hà Nội', ['hà nội', 'nội bài', 'cầu giấy', 'hà đông', 'hoàng mai', 'long biên', 'đông anh', 'gia lâm', 'thanh xuân', 'đống đa', 'ba đình', 'hoàn kiếm', 'hai bà trưng', 'tây hồ', 'nam từ liêm', 'bắc từ liêm', 'thanh trì', 'sóc sơn', 'hòa lạc', 'cầu chương dương', 'cầu vĩnh tuy', 'cầu nhật tân', 'cầu thăng long', 'cầu thanh trì', 'cầu tứ liên', 'nghi tàm', 'cổ linh', 'yên sở', 'yên nghĩa', 'ngã tư sở', 'pháp vân', 'vành đai 3', 'vành đai 4', 'bến xe mỹ đình', 'bến xe giáp bát']],
  ['Đà Nẵng', ['đà nẵng', 'đèo hải vân', 'hầm hải vân', 'cầu rồng', 'cầu sông hàn', 'sơn trà', 'liên chiểu', 'hải châu', 'ngũ hành sơn', 'hòa vang']],
  ['Hải Phòng', ['hải phòng', 'đồ sơn', 'cát bà', 'lạch huyện', 'cầu bính', 'cầu hoàng văn thụ', 'đình vũ']],
  ['Cần Thơ', ['cần thơ', 'cầu cần thơ', 'ninh kiều', 'cái răng', 'bình thủy', 'ô môn']],
  ['Huế', ['thừa thiên huế', 'tp huế', 'thành phố huế', 'tỉnh huế', 'huế', 'phú bài', 'lăng cô']],
  ['An Giang', ['an giang', 'long xuyên', 'châu đốc']],
  ['Bà Rịa - Vũng Tàu', ['bà rịa - vũng tàu', 'bà rịa', 'vũng tàu', 'phú mỹ', 'côn đảo']],
  ['Bắc Giang', ['bắc giang']],
  ['Bắc Kạn', ['bắc kạn']],
  ['Bạc Liêu', ['bạc liêu']],
  ['Bắc Ninh', ['bắc ninh', 'từ sơn']],
  ['Bến Tre', ['bến tre', 'cầu rạch miễu']],
  ['Bình Định', ['bình định', 'quy nhơn', 'đèo cù mông']],
  ['Bình Dương', ['bình dương', 'dĩ an', 'thuận an', 'thủ dầu một', 'bến cát', 'tân uyên', 'mỹ phước - tân vạn']],
  ['Bình Phước', ['bình phước', 'đồng xoài', 'chơn thành']],
  ['Bình Thuận', ['bình thuận', 'phan thiết', 'vĩnh hảo', 'dầu giây - phan thiết']],
  ['Cà Mau', ['cà mau', 'năm căn']],
  ['Cao Bằng', ['cao bằng']],
  ['Đắk Lắk', ['đắk lắk', 'đăk lăk', 'buôn ma thuột', 'đèo phượng hoàng']],
  ['Đắk Nông', ['đắk nông', 'đăk nông', 'gia nghĩa']],
  ['Điện Biên', ['điện biên', 'đèo pha đin']],
  ['Đồng Nai', ['đồng nai', 'biên hòa', 'long thành', 'nhơn trạch', 'trảng bom', 'dầu giây', 'xuân lộc', 'ngã tư vũng tàu', 'cầu đồng nai']],
  ['Đồng Tháp', ['đồng tháp', 'cao lãnh', 'sa đéc']],
  ['Gia Lai', ['gia lai', 'pleiku', 'đèo an khê', 'đèo mang yang']],
  ['Hà Giang', ['hà giang', 'đồng văn', 'mèo vạc', 'mã pí lèng']],
  ['Hà Nam', ['hà nam', 'phủ lý', 'cầu giẽ']],
  ['Hà Tĩnh', ['hà tĩnh', 'kỳ anh', 'đèo ngang']],
  ['Hải Dương', ['hải dương', 'chí linh']],
  ['Hậu Giang', ['hậu giang', 'vị thanh']],
  ['Hòa Bình', ['hòa bình', 'đèo đá trắng', 'mai châu']],
  ['Hưng Yên', ['hưng yên', 'văn giang', 'phố nối']],
  ['Khánh Hòa', ['khánh hòa', 'nha trang', 'cam ranh', 'cam lâm', 'vân phong', 'đèo cả', 'đèo khánh lê']],
  ['Kiên Giang', ['kiên giang', 'rạch giá', 'phú quốc', 'hà tiên']],
  ['Kon Tum', ['kon tum', 'đèo lò xo', 'măng đen']],
  ['Lai Châu', ['lai châu', 'đèo ô quy hồ']],
  ['Lâm Đồng', ['lâm đồng', 'đà lạt', 'bảo lộc', 'đèo bảo lộc', 'đèo prenn', 'đèo mimosa', "đèo d'ran", 'đèo d’ran', 'đèo dran', 'đức trọng', 'di linh']],
  ['Lạng Sơn', ['lạng sơn', 'hữu nghị', 'đồng đăng', 'chi lăng']],
  ['Lào Cai', ['lào cai', 'sa pa', 'sapa', 'nội bài - lào cai']],
  ['Long An', ['long an', 'tân an', 'bến lức', 'đức hòa', 'cần giuộc']],
  ['Nam Định', ['nam định']],
  ['Nghệ An', ['nghệ an', 'tp vinh', 'thành phố vinh', 'cửa lò', 'diễn châu', 'nghi sơn']],
  ['Ninh Bình', ['ninh bình', 'tam điệp', 'mai sơn']],
  ['Ninh Thuận', ['ninh thuận', 'phan rang', 'cà ná']],
  ['Phú Thọ', ['phú thọ', 'việt trì', 'cầu phong châu']],
  ['Phú Yên', ['phú yên', 'tuy hòa']],
  ['Quảng Bình', ['quảng bình', 'đồng hới']],
  ['Quảng Nam', ['quảng nam', 'tam kỳ', 'hội an', 'chu lai']],
  ['Quảng Ngãi', ['quảng ngãi', 'dung quất', 'lý sơn']],
  ['Quảng Ninh', ['quảng ninh', 'hạ long', 'móng cái', 'cẩm phả', 'uông bí', 'vân đồn', 'bãi cháy']],
  ['Quảng Trị', ['quảng trị', 'đông hà', 'cam lộ', 'la sơn']],
  ['Sóc Trăng', ['sóc trăng']],
  ['Sơn La', ['sơn la', 'mộc châu']],
  ['Tây Ninh', ['tây ninh', 'mộc bài', 'trảng bàng']],
  ['Thái Bình', ['thái bình']],
  ['Thái Nguyên', ['thái nguyên', 'phổ yên']],
  ['Thanh Hóa', ['thanh hóa', 'sầm sơn', 'bỉm sơn', 'nghi sơn']],
  ['Tiền Giang', ['tiền giang', 'mỹ tho', 'trung lương', 'cầu mỹ thuận', 'cai lậy']],
  ['Trà Vinh', ['trà vinh']],
  ['Tuyên Quang', ['tuyên quang']],
  ['Vĩnh Long', ['vĩnh long', 'mỹ thuận']],
  ['Vĩnh Phúc', ['vĩnh phúc', 'vĩnh yên', 'tam đảo']],
  ['Yên Bái', ['yên bái', 'mù cang chải']],
];

// Các tín hiệu chung cho thấy bài báo thuộc Việt Nam (dù không ghi rõ tên tỉnh)
const VN_GENERAL_SIGNALS = [
  'việt nam',
  'quốc lộ ',
  'ql1',
  'ql2',
  'ql3',
  'ql5',
  'ql6',
  'ql13',
  'ql14',
  'ql18',
  'ql20',
  'ql22',
  'ql32',
  'ql51',
  'ql55',
  'ql60',
  'ql80',
  'cao tốc bắc - nam',
  'cao tốc bắc nam',
  'đường hồ chí minh',
  'csgt',
  'cảnh sát giao thông',
  'cục đường bộ',
  'bộ xây dựng',
  'bộ giao thông',
  'sở giao thông',
  'sở xây dựng',
  'ban an toàn giao thông',
  'ủy ban atgt',
  'miền bắc',
  'miền trung',
  'miền nam',
  'tây nguyên',
  'đồng bằng sông cửu long',
  'đbscl',
  'tây nam bộ',
  'đông nam bộ',
  'bắc bộ',
  'trung bộ',
  'nam bộ',
  'đường tỉnh ',
  'tỉnh lộ ',
  'dt741',
  'đt741',
  'xã ',
  'phường ',
  'huyện ',
  'thị xã ',
];

// Từ khóa chỉ quốc gia / thành phố nước ngoài để loại trừ tin quốc tế
const FOREIGN_LOCATIONS = [
  'trung quốc', 'bắc kinh', 'thượng hải', 'thâm quyến', 'quảng châu', 'tứ xuyên', 'vân nam', 'hồ nam', 'hà nam (trung quốc)', 'hồng kông', 'đài loan', 'đài bắc',
  'nhật bản', 'tokyo', 'osaka', 'kyoto', 'hokkaido',
  'hàn quốc', 'seoul', 'busan', 'incheon', 'jeju',
  'thái lan', 'bangkok', 'phuket', 'pattaya', 'chiang mai',
  'ấn độ', 'new delhi', 'mumbai', 'bangalore',
  'indonesia', 'jakarta', 'bali',
  'malaysia', 'kuala lumpur',
  'philippines', 'manila',
  'singapore',
  'campuchia', 'phnom penh',
  'myanmar', 'yangon',
  'pakistan', 'bangladesh', 'nepal', 'sri lanka', 'afghanistan',
  'mỹ', 'hoa kỳ', 'washington', 'new york', 'california', 'texas', 'florida', 'los angeles', 'chicago', 'hawaii', 'alaska',
  'canada', 'toronto', 'vancouver', 'montreal',
  'mexico', 'brazil', 'argentina', 'chile', 'peru', 'colombia',
  'nước anh', 'london', 'manchester',
  'nước pháp', 'paris', 'lyon', 'marseille',
  'nước đức', 'berlin', 'munich', 'frankfurt',
  'italy', 'nước ý', 'rome', 'milan', 'venice',
  'tây ban nha', 'madrid', 'barcelona',
  'bồ đào nha', 'hà lan', 'amsterdam', 'bỉ', 'thụy sĩ', 'thụy điển', 'na uy', 'phần lan', 'đan mạch', 'ba lan', 'séc', 'áo', 'hy lạp',
  'nước nga', 'moscow', 'matxcơva', 'ukraine', 'kiev', 'kyiv',
  'thổ nhĩ kỳ', 'istanbul', 'iran', 'iraq', 'israel', 'gaza', 'palestine', 'liban', 'syria', 'saudi arabia', 'ả rập xê út', 'dubai', 'uae',
  'úc', 'australia', 'sydney', 'melbourne', 'new zealand',
  'nam phi', 'ai cập', 'cairo', 'nigeria', 'kenya', 'ma-rốc', 'châu phi', 'châu âu', 'châu mỹ',
];

// Đường dẫn URL chắc chắn là mục Thế giới / Quốc tế / Thể thao / Giải trí
const FOREIGN_URL_PATTERNS = [
  /\/the-gioi(\/|-|\.)/i,
  /\/quoc-te(\/|-|\.)/i,
  /\/world(\/|-|\.)/i,
  /\/the-thao(\/|-|\.)/i,
  /\/giai-tri(\/|-|\.)/i,
];

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function containsWholePhrase(textLower, phrase) {
  // Dùng boundary unicode thân thiện tiếng Việt để tránh khớp nhầm (VD: "mỹ" trong "mỹ tho", "mỹ đình", "mỹ thuận")
  const escaped = escapeRegex(phrase.trim());
  const regex = new RegExp(`(?<![\\p{L}\\p{N}])${escaped}(?![\\p{L}\\p{N}])`, 'u');
  return regex.test(textLower);
}

/**
 * Kiểm tra bài viết có thuộc Việt Nam hay không và trích xuất địa điểm.
 * @param {object} item - { title, description, link }
 * @returns {{ isVietnam: boolean, location: string, reason: string }}
 */
export function evaluateVietnamLocation(item) {
  const title = (item.title || '').trim();
  const description = (item.description || '').trim();
  const link = (item.link || '').trim();

  // 1. Loại ngay nếu URL thuộc chuyên mục Thế giới / Quốc tế
  for (const pattern of FOREIGN_URL_PATTERNS) {
    if (pattern.test(link)) {
      return { isVietnam: false, location: '', reason: 'URL thuộc chuyên mục Thế giới/Quốc tế' };
    }
  }

  const titleLower = title.toLowerCase();
  const fullLower = `${title} ${description}`.toLowerCase();

  // 2. Phát hiện tỉnh/thành/địa danh Việt Nam (kiểm tra trong tiêu đề + mô tả trước, nếu chưa có thì thử từ tên báo địa phương)
  const matchedLocations = [];
  for (const [canonical, aliases] of VN_LOCATIONS) {
    for (const alias of aliases) {
      if (containsWholePhrase(fullLower, alias)) {
        matchedLocations.push(canonical);
        break;
      }
    }
  }
  if (matchedLocations.length === 0 && item.source) {
    const sourceLower = String(item.source).toLowerCase();
    for (const [canonical, aliases] of VN_LOCATIONS) {
      if (containsWholePhrase(sourceLower, canonical.toLowerCase())) {
        matchedLocations.push(canonical);
        break;
      }
      if (aliases.length > 0 && containsWholePhrase(sourceLower, aliases[0])) {
        matchedLocations.push(canonical);
        break;
      }
    }
  }

  // 3. Kiểm tra tín hiệu chung của Việt Nam
  const hasGeneralVnSignal = VN_GENERAL_SIGNALS.some((sig) => {
    if (sig.endsWith(' ')) {
      return fullLower.includes(sig);
    }
    return containsWholePhrase(fullLower, sig);
  });

  // 4. Kiểm tra địa danh nước ngoài (ưu tiên kiểm tra kỹ trong tiêu đề trước)
  // Tránh nhận nhầm "mỹ" trong các địa danh VN như Mỹ Tho, Mỹ Đình, Mỹ Thuận, Phú Mỹ, Mỹ Phước
  const sanitizedForForeignCheck = fullLower
    .replace(/mỹ tho|mỹ đình|mỹ thuận|phú mỹ|mỹ phước|mỹ hào|mỹ đức|mỹ lộc|mỹ xuyên|mỹ tú|trà mỹ|bắc trà mỹ|nam trà mỹ/g, ' ')
    .replace(/đức trọng|thủ đức|đức hòa|đức huệ|đức phổ|đức cơ|đức linh|đức thọ|tam đức|tân đức/g, ' ')
    .replace(/quốc anh|anh sơn|đông anh|hoàng anh|vân anh/g, ' ')
    .replace(/pháp vân|biện pháp|giải pháp|tư pháp/g, ' ')
    .replace(/nga sơn|hồng nga/g, ' ')
    .replace(/lào cai/g, ' ')
    .replace(/hà nam/g, ' ');

  const sanitizedTitle = titleLower
    .replace(/mỹ tho|mỹ đình|mỹ thuận|phú mỹ|mỹ phước|mỹ hào|mỹ đức|mỹ lộc/g, ' ')
    .replace(/đức trọng|thủ đức|đức hòa|đức huệ|đức phổ|đức cơ|đức linh|đức thọ/g, ' ')
    .replace(/pháp vân|biện pháp|giải pháp/g, ' ')
    .replace(/lào cai/g, ' ')
    .replace(/hà nam/g, ' ');

  const foreignInTitle = FOREIGN_LOCATIONS.find((loc) => containsWholePhrase(sanitizedTitle, loc));
  const foreignInFull = FOREIGN_LOCATIONS.find((loc) => containsWholePhrase(sanitizedForForeignCheck, loc));

  // Nếu tiêu đề nhắc trực tiếp địa danh nước ngoài mà không có địa danh VN rõ ràng -> loại
  if (foreignInTitle && matchedLocations.length === 0) {
    return {
      isVietnam: false,
      location: '',
      reason: `Tiêu đề đề cập khu vực nước ngoài (${foreignInTitle})`,
    };
  }

  // Nếu nội dung nhắc nước ngoài mà không có cả địa danh VN lẫn tín hiệu VN -> loại
  if (foreignInFull && matchedLocations.length === 0 && !hasGeneralVnSignal) {
    return {
      isVietnam: false,
      location: '',
      reason: `Nội dung đề cập khu vực nước ngoài (${foreignInFull})`,
    };
  }

  // Nếu có địa danh VN rõ ràng
  if (matchedLocations.length > 0) {
    const uniqueLocs = [...new Set(matchedLocations)];
    return {
      isVietnam: true,
      location: uniqueLocs.slice(0, 3).join(', '),
      reason: 'Khớp tỉnh/thành Việt Nam',
    };
  }

  // Nếu có tín hiệu giao thông/hành chính Việt Nam
  if (hasGeneralVnSignal) {
    return {
      isVietnam: true,
      location: 'Việt Nam (chưa rõ tỉnh/thành)',
      reason: 'Khớp tín hiệu hành chính/giao thông Việt Nam',
    };
  }

  // Báo trong nước nhưng không có bất kỳ tín hiệu nước ngoài nào -> kiểm tra xem nguồn có phải báo VN không
  // Mặc định cho qua nếu không nhắc nước ngoài (vì tất cả nguồn đều là báo Việt Nam mục Thời sự/Xã hội/Giao thông)
  return {
    isVietnam: true,
    location: 'Việt Nam (chưa rõ tỉnh/thành)',
    reason: 'Nguồn báo Việt Nam, không có dấu hiệu nước ngoài',
  };
}
