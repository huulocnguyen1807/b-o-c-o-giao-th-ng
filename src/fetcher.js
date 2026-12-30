import { XMLParser } from 'fast-xml-parser';

const xmlParser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: '@_',
  trimValues: true,
  parseTagValue: false,
});

const HTML_ENTITIES = {
  '&amp;': '&',
  '&lt;': '<',
  '&gt;': '>',
  '&quot;': '"',
  '&#39;': "'",
  '&apos;': "'",
  '&nbsp;': ' ',
  '&ndash;': '–',
  '&mdash;': '—',
  '&hellip;': '...',
  '&lsquo;': '‘',
  '&rsquo;': '’',
  '&ldquo;': '“',
  '&rdquo;': '”',
  '&laquo;': '«',
  '&raquo;': '»',
  // Latin-1 named entities thường gặp trong RSS báo Thanh Niên
  '&agrave;': 'à', '&aacute;': 'á', '&acirc;': 'â', '&atilde;': 'ã',
  '&Agrave;': 'À', '&Aacute;': 'Á', '&Acirc;': 'Â', '&Atilde;': 'Ã',
  '&egrave;': 'è', '&eacute;': 'é', '&ecirc;': 'ê',
  '&Egrave;': 'È', '&Eacute;': 'É', '&Ecirc;': 'Ê',
  '&igrave;': 'ì', '&iacute;': 'í', '&icirc;': 'î',
  '&Igrave;': 'Ì', '&Iacute;': 'Í', '&Icirc;': 'Î',
  '&ograve;': 'ò', '&oacute;': 'ó', '&ocirc;': 'ô', '&otilde;': 'õ',
  '&Ograve;': 'Ò', '&Oacute;': 'Ó', '&Ocirc;': 'Ô', '&Otilde;': 'Õ',
  '&ugrave;': 'ù', '&uacute;': 'ú', '&ucirc;': 'û',
  '&Ugrave;': 'Ù', '&Uacute;': 'Ú', '&Ucirc;': 'Û',
  '&yacute;': 'ý', '&Yacute;': 'Ý',
  '&ccedil;': 'ç', '&Ccedil;': 'Ç',
};

/**
 * Làm sạch HTML tags và HTML entities trong tiêu đề / mô tả RSS.
 */
export function cleanText(raw) {
  if (!raw) return '';
  let text = String(raw);
  // Gỡ thẻ HTML (img, a, br, p...)
  text = text.replace(/<[^>]+>/g, ' ');
  // Giải mã numeric HTML entities (&#225;, &#x1EA3;...)
  text = text.replace(/&#x([0-9a-f]+);/gi, (_, hex) => {
    try {
      return String.fromCodePoint(parseInt(hex, 16));
    } catch {
      return ' ';
    }
  });
  text = text.replace(/&#(\d+);/g, (_, dec) => {
    try {
      return String.fromCodePoint(parseInt(dec, 10));
    } catch {
      return ' ';
    }
  });
  // Giải mã named entities (giữ phân biệt hoa/thường cho chữ có dấu như &Agrave; vs &agrave;)
  text = text.replace(/&[a-zA-Z0-9#]+;/g, (ent) => HTML_ENTITIES[ent] ?? HTML_ENTITIES[ent.toLowerCase()] ?? ent);
  // Gộp khoảng trắng
  text = text.replace(/\s+/g, ' ').trim();
  return text;
}

/**
 * Parse chuỗi pubDate từ các báo Việt Nam về ISO string (UTC).
 */
export function parsePublishedDate(rawDate) {
  if (!rawDate) return null;
  let str = String(rawDate).trim();

  // Một số RSS VN dùng "GMT+7" hoặc "ICT" hoặc năm 2 chữ số (VD: "Tue, 30 Dec 26 10:00:00 +0700")
  str = str.replace(/\bICT\b/i, '+0700');
  str = str.replace(/GMT\s*\+7\b/i, '+0700');
  str = str.replace(/GMT\s*\+07:?00\b/i, '+0700');

  // Xử lý định dạng DD/MM/YYYY HH:mm(:ss)?
  const vnMatch = str.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?)?/);
  if (vnMatch) {
    const [, dd, mm, yyyy, hh = '00', min = '00', ss = '00'] = vnMatch;
    const isoVn = `${yyyy}-${mm.padStart(2, '0')}-${dd.padStart(2, '0')}T${hh.padStart(2, '0')}:${min}:${ss}+07:00`;
    const d = new Date(isoVn);
    if (!Number.isNaN(d.getTime())) return d.toISOString();
  }

  // Xử lý năm 2 chữ số trong RFC 2822 (VD: "30 Dec 26")
  str = str.replace(/(\b\d{1,2}\s+[A-Za-z]{3}\s+)(\d{2})(\s+\d{2}:\d{2})/, '$120$2$3');

  const parsed = new Date(str);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString();
  }
  return null;
}

function extractTextField(field) {
  if (field == null) return '';
  if (typeof field === 'string') return field;
  if (typeof field === 'object' && '#text' in field) return String(field['#text']);
  return String(field);
}

/**
 * Chuẩn hóa URL để khử trùng lặp tốt hơn.
 */
export function normalizeUrl(rawUrl) {
  if (!rawUrl) return '';
  try {
    const u = new URL(rawUrl.trim());
    // Xóa các tham số tracking phổ biến
    const removeParams = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'fbclid', 'gclid'];
    for (const p of removeParams) {
      u.searchParams.delete(p);
    }
    u.hash = '';
    return u.toString().replace(/\/+$/, '');
  } catch {
    return String(rawUrl).trim();
  }
}

/**
 * Tải và phân tích 1 nguồn RSS.
 */
export async function fetchSingleFeed(source, timeoutMs = 12000) {
  try {
    const res = await fetch(source.url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0.0.0 Safari/537.36',
        Accept: 'application/rss+xml, application/xml, text/xml;q=0.9, */*;q=0.8',
      },
      signal: AbortSignal.timeout(timeoutMs),
    });

    if (!res.ok) {
      return { source: source.name, ok: false, error: `HTTP ${res.status}`, items: [] };
    }

    const xmlText = await res.text();
    const parsed = xmlParser.parse(xmlText);
    const channel = parsed?.rss?.channel || parsed?.feed;
    if (!channel) {
      return { source: source.name, ok: false, error: 'Không tìm thấy cấu trúc RSS/Atom', items: [] };
    }

    let rawItems = channel.item || channel.entry || [];
    if (!Array.isArray(rawItems)) {
      rawItems = [rawItems];
    }

    const items = [];
    for (const raw of rawItems) {
      let title = cleanText(extractTextField(raw.title));
      const description = cleanText(extractTextField(raw.description || raw.summary));
      let link = extractTextField(raw.link);
      if (!link && raw.link && typeof raw.link === 'object' && raw.link['@_href']) {
        link = raw.link['@_href'];
      }
      link = normalizeUrl(link);

      if (!title || !link) continue;

      let publisher = source.name;
      if (source.isGoogleNews) {
        const gSource = cleanText(extractTextField(raw.source));
        if (gSource) {
          publisher = gSource;
          // Cắt đuôi " - Tên Báo" khỏi tiêu đề Google News
          const suffix = ` - ${gSource}`;
          if (title.endsWith(suffix)) {
            title = title.slice(0, -suffix.length).trim();
          }
        } else {
          const dashIdx = title.lastIndexOf(' - ');
          if (dashIdx > 20) {
            publisher = title.slice(dashIdx + 3).trim();
            title = title.slice(0, dashIdx).trim();
          }
        }
      }

      const publishedRaw = extractTextField(raw.pubDate || raw.published || raw.updated || raw['dc:date']);
      const publishedAt = parsePublishedDate(publishedRaw);

      items.push({
        title,
        description: source.isGoogleNews ? '' : description, // Mô tả Google News thường lặp lại tiêu đề + link
        link,
        source: publisher,
        feedName: source.name,
        publishedAt,
        publishedRaw,
        alwaysTrafficHint: Boolean(source.alwaysTrafficHint),
        isGoogleNews: Boolean(source.isGoogleNews),
      });
    }

    return { source: source.name, ok: true, error: null, items };
  } catch (err) {
    return {
      source: source.name,
      ok: false,
      error: err?.name === 'TimeoutError' ? 'Hết thời gian chờ' : (err?.message || String(err)),
      items: [],
    };
  }
}

/**
 * Tải đồng thời toàn bộ các nguồn RSS.
 */
export async function fetchAllFeeds(sources) {
  const results = await Promise.all(sources.map((src) => fetchSingleFeed(src)));
  return results;
}
