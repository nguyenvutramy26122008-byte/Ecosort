// Bộ lọc chủ đề chatbot — 3 lớp:
//   1. HARD_BLOCK    : nội dung không phù hợp (NSFW, cờ bạc...) → reject ngay, kể cả có topic phrase
//   2. TOPIC_PHRASES : cụm từ liên quan môi trường / chuyển đổi xanh-số / EcoSort → allow
//   3. SOFT_OFF     : chủ đề khác (thể thao, giải trí, lập trình...) → reject CHỈ KHI không có topic phrase
//
// Mọi match đều dùng word-boundary (Unicode-aware) để tránh false positive
// (vd "code" không match "encode/decode", "pin" không match "happy ending").
// Default = allow để AI tự ra quyết định qua system prompt.

const HARD_BLOCK_PHRASES = [
  'khiêu dâm', 'porn', 'sex', 'tình dục', 'nude',
  'cá cược', 'cờ bạc', 'casino', 'cá độ',
  'hack', 'crack',
  'súng', 'ma túy', 'thuốc lắc',
];

const TOPIC_PHRASES = [
  // Rác và phân loại
  'rác', 'rác thải', 'phân loại rác', 'phân loại',
  'tái chế', 'recycle', 'recycling', 'compost', 'ủ phân',
  'thùng rác', 'phân hủy', 'xử lý rác', 'thu gom', 'thu hồi',
  'đổ rác', 'vứt rác', 'bỏ rác', 'rác sinh hoạt',
  'nhựa', 'túi nilon', 'pin', 'chai lọ', 'lon', 'giấy',
  'thủy tinh', 'kim loại', 'bìa carton',
  'rác hữu cơ', 'rác y tế', 'rác điện tử', 'rác nguy hại',
  'rác cồng kềnh', 'rác tái chế', 'rác thông thường',
  'hữu cơ', 'nguy hại',

  // Môi trường
  'môi trường', 'ô nhiễm', 'khí hậu', 'biến đổi khí hậu',
  'phát thải', 'khí thải', 'co2', 'carbon', 'khí nhà kính',
  'không khí', 'aqi', 'pm2.5', 'bụi mịn',
  'nước thải', 'rừng', 'biển', 'đại dương',
  'sinh thái', 'đa dạng sinh học', 'hệ sinh thái',

  // Chuyển đổi xanh / số / phát triển bền vững
  'xanh', 'green', 'eco', 'organic',
  'bền vững', 'sustainability', 'sustainable',
  'chuyển đổi xanh', 'chuyển đổi số', 'chuyển đổi',
  'kinh tế tuần hoàn', 'circular economy',
  'phát triển bền vững', 'net zero', 'phát thải ròng',
  'carbon neutral', 'trung hòa carbon',
  'năng lượng tái tạo', 'năng lượng sạch',
  'điện mặt trời', 'điện gió', 'pin mặt trời',
  'esg', 'sdg', 'mục tiêu phát triển bền vững',
  'cop26', 'cop27', 'cop28', 'cop29',

  // Thói quen + tiết kiệm
  'tiết kiệm năng lượng', 'tiết kiệm điện', 'tiết kiệm nước',
  'sống xanh', 'lối sống xanh', 'thói quen xanh',
  'zero waste', 'không rác thải', 'giảm rác',
  'reuse', 'reduce', '3r', '5r',

  // Quy định + địa phương
  'nghị định', 'thông tư', 'luật bảo vệ môi trường',
  'hải phòng',

  // App
  'ecosort', 'app này', 'ứng dụng này', 'ứng dụng',
];

const SOFT_OFF_PHRASES = [
  // Thể thao, giải trí
  'bóng đá', 'thể thao', 'world cup', 'champions league',
  'phim', 'điện ảnh', 'ca sĩ', 'idol', 'concert',
  // Tài chính cá nhân
  'crypto', 'bitcoin', 'ethereum', 'chứng khoán', 'forex',
  'cổ phiếu', 'mã chứng khoán',
  // Lập trình thuần
  'lập trình', 'viết code', 'debug code', 'javascript', 'typescript',
  'python', 'reactjs', 'nodejs', 'sql',
  // Chính trị & quan hệ cá nhân
  'tình yêu', 'hẹn hò', 'crush',
  'bầu cử', 'đảng phái', 'tổng thống',
  // Y tế cá nhân
  'triệu chứng', 'chẩn đoán', 'kê đơn',
];

// Tách câu thành tokens (giữ ký tự Unicode tiếng Việt + số)
function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .normalize('NFC')
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

// So khớp cụm từ với word boundary — phrase 1 từ vẫn phải khớp đúng token,
// phrase nhiều từ phải khớp dãy token liên tiếp
function containsPhrase(haystackTokens: string[], phrase: string): boolean {
  const needleTokens = tokenize(phrase);
  if (needleTokens.length === 0) return false;
  if (needleTokens.length === 1) {
    return haystackTokens.includes(needleTokens[0]);
  }
  for (let i = 0; i <= haystackTokens.length - needleTokens.length; i++) {
    let matched = true;
    for (let j = 0; j < needleTokens.length; j++) {
      if (haystackTokens[i + j] !== needleTokens[j]) {
        matched = false;
        break;
      }
    }
    if (matched) return true;
  }
  return false;
}

function matchesAny(tokens: string[], phrases: string[]): boolean {
  return phrases.some((p) => containsPhrase(tokens, p));
}

export function isTopicAllowed(message: string): boolean {
  const tokens = tokenize(message);
  if (tokens.length === 0) return true;

  // 1. Hard block luôn thắng
  if (matchesAny(tokens, HARD_BLOCK_PHRASES)) return false;

  // 2. Có cụm từ topic → allow (kể cả lẫn soft-off)
  if (matchesAny(tokens, TOPIC_PHRASES)) return true;

  // 3. Soft off-topic và không có topic phrase → reject
  if (matchesAny(tokens, SOFT_OFF_PHRASES)) return false;

  // 4. Default allow — câu hỏi mơ hồ / chào hỏi / follow-up
  //    để AI tự quyết qua system prompt thay vì chặn quá đà
  return true;
}

export const FALLBACK_RESPONSE =
  'Mình chỉ tư vấn về rác thải, môi trường, chuyển đổi xanh và phát triển bền vững thôi nhé. ' +
  'Bạn có câu hỏi nào về phân loại rác, ô nhiễm, hoặc lối sống xanh không? 🌿';

// Rate limiting helpers
const RATE_LIMIT_KEY = 'ecosort_chat_timestamps';
const MAX_MESSAGES_PER_HOUR = 20;

export function checkRateLimit(): boolean {
  try {
    const raw = localStorage.getItem(RATE_LIMIT_KEY);
    const timestamps: number[] = raw ? JSON.parse(raw) : [];
    const oneHourAgo = Date.now() - 60 * 60 * 1000;
    const recent = timestamps.filter((t) => t > oneHourAgo);
    return recent.length < MAX_MESSAGES_PER_HOUR;
  } catch {
    return true;
  }
}

export function recordMessage(): void {
  try {
    const raw = localStorage.getItem(RATE_LIMIT_KEY);
    const timestamps: number[] = raw ? JSON.parse(raw) : [];
    const oneHourAgo = Date.now() - 60 * 60 * 1000;
    const recent = timestamps.filter((t) => t > oneHourAgo);
    recent.push(Date.now());
    localStorage.setItem(RATE_LIMIT_KEY, JSON.stringify(recent));
  } catch {
    // ignore
  }
}

export const RATE_LIMIT_MESSAGE =
  'Bạn đã hỏi nhiều rồi! Thử lại sau 1 giờ nhé 😊';
