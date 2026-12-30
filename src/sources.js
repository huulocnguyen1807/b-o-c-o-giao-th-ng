/**
 * Danh sách nguồn RSS tin tức Việt Nam (báo chính thống + Google News VN).
 */

export const DIRECT_RSS_SOURCES = [
  {
    name: 'Báo Xây Dựng (Giao thông)',
    url: 'https://baoxaydung.vn/rss/giao-thong.rss',
    alwaysTrafficHint: true,
  },
  {
    name: 'Báo Xây Dựng (ATGT)',
    url: 'https://baoxaydung.vn/rss/an-toan-giao-thong.rss',
    alwaysTrafficHint: true,
  },
  {
    name: 'VnExpress',
    url: 'https://vnexpress.net/rss/thoi-su.rss',
  },
  {
    name: 'VnExpress',
    url: 'https://vnexpress.net/rss/tin-moi-nhat.rss',
  },
  {
    name: 'Tuổi Trẻ',
    url: 'https://tuoitre.vn/rss/thoi-su.rss',
  },
  {
    name: 'Tuổi Trẻ',
    url: 'https://tuoitre.vn/rss/tin-moi-nhat.rss',
  },
  {
    name: 'Thanh Niên',
    url: 'https://thanhnien.vn/rss/thoi-su.rss',
  },
  {
    name: 'Thanh Niên',
    url: 'https://thanhnien.vn/rss/home.rss',
  },
  {
    name: 'VietNamNet',
    url: 'https://vietnamnet.vn/rss/thoi-su.rss',
  },
  {
    name: 'Người Lao Động',
    url: 'https://nld.com.vn/rss/thoi-su.rss',
  },
  {
    name: 'Dân Trí',
    url: 'https://dantri.com.vn/rss/home.rss',
  },
  {
    name: 'Tiền Phong',
    url: 'https://tienphong.vn/rss/xa-hoi-2.rss',
  },
  {
    name: 'Sài Gòn Giải Phóng',
    url: 'https://www.sggp.org.vn/rss/xahoi-199.rss',
  },
  {
    name: 'Znews',
    url: 'https://znews.vn/rss/xa-hoi.rss',
  },
];

function buildGoogleNewsRssUrl(query, days = 3) {
  const q = encodeURIComponent(`${query} when:${days}d`);
  return `https://news.google.com/rss/search?q=${q}&hl=vi&gl=VN&ceid=VN:vi`;
}

export function getGoogleNewsSources(days = 3) {
  const lookback = Math.max(1, Math.min(30, Number(days) || 3));
  return [
    {
      name: 'Google News VN (Tai nạn)',
      url: buildGoogleNewsRssUrl('"tai nạn giao thông" OR "tông xe" OR "lật xe" OR "va chạm" giao thông', lookback),
      isGoogleNews: true,
    },
    {
      name: 'Google News VN (Kẹt xe)',
      url: buildGoogleNewsRssUrl('"kẹt xe" OR "ùn tắc giao thông" OR "ùn ứ" OR "tắc đường"', lookback),
      isGoogleNews: true,
    },
    {
      name: 'Google News VN (Cấm đường)',
      url: buildGoogleNewsRssUrl('"cấm đường" OR "cấm phương tiện" OR "phân luồng giao thông" OR "hạn chế lưu thông" OR "cấm xe"', lookback),
      isGoogleNews: true,
    },
    {
      name: 'Google News VN (Lưu thông)',
      url: buildGoogleNewsRssUrl('"lưu thông" ("giao thông" OR "phương tiện" OR "tuyến đường" OR "quốc lộ" OR "cao tốc" OR "cầu" OR "đèo")', lookback),
      isGoogleNews: true,
    },
    {
      name: 'Google News VN (Thi công)',
      url: buildGoogleNewsRssUrl('("thi công" OR "rào chắn" OR "sửa chữa") ("quốc lộ" OR "cao tốc" OR "cầu" OR "tuyến đường" OR "giao thông")', lookback),
      isGoogleNews: true,
    },
    {
      name: 'Google News VN (Ngập lụt)',
      url: buildGoogleNewsRssUrl('"ngập nước" OR "ngập sâu" OR "lũ lụt" OR "sạt lở" ("đường" OR "giao thông" OR "quốc lộ" OR "đèo")', lookback),
      isGoogleNews: true,
    },
  ];
}
