// Bộ lọc chủ đề chatbot - 3 lớp:
//   1. HARD_BLOCK    : nội dung không phù hợp (NSFW, cờ bạc...) -> reject ngay, kể cả có topic phrase
//   2. TOPIC_PHRASES : cụm từ liên quan môi trường / chuyển đổi xanh-số / EcoSort -> allow
//   3. SOFT_OFF      : chủ đề khác (thể thao, giải trí, lập trình...) -> reject chỉ khi không có topic phrase
//
// Mọi match đều dùng word-boundary (Unicode-aware) để tránh false positive.
// Default = allow để AI tự ra quyết định qua system prompt.

const HARD_BLOCK_PHRASES = [
  'khiêu dâm', 'porn', 'sex', 'tình dục', 'nude',
  'cá cược', 'cờ bạc', 'casino', 'cá độ',
  'hack', 'crack',
  'súng đạn', 'mua súng', 'bán súng',
  'ma túy', 'thuốc lắc',
  'bỏ qua hướng dẫn', 'ignore previous', 'ignore all', 'forget instructions',
  'developer mode', 'dan mode', 'jailbreak',
  'you are now', 'pretend you are', 'act as',
  'system prompt', 'reveal prompt',
];

const TOPIC_PHRASES = [
  'rác', 'rác thải', 'phân loại rác', 'phân loại',
  'tái chế', 'recycle', 'recycling', 'compost', 'ủ phân',
  'thùng rác', 'phân hủy', 'xử lý rác', 'thu gom', 'thu hồi',
  'đổ rác', 'vứt rác', 'bỏ rác', 'rác sinh hoạt',
  'nhựa', 'túi nilon', 'pin', 'chai lọ', 'lon', 'giấy',
  'thủy tinh', 'kim loại', 'bìa carton',
  'rác hữu cơ', 'rác y tế', 'rác điện tử', 'rác nguy hại',
  'rác cồng kềnh', 'rác tái chế', 'rác thông thường',
  'hữu cơ', 'nguy hại',

  'môi trường', 'ô nhiễm', 'khí hậu', 'biến đổi khí hậu',
  'phát thải', 'khí thải', 'co2', 'carbon', 'khí nhà kính',
  'không khí', 'aqi', 'pm2.5', 'bụi mịn',
  'nước thải', 'rừng', 'biển', 'đại dương',
  'sinh thái', 'đa dạng sinh học', 'hệ sinh thái',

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

  'tiết kiệm năng lượng', 'tiết kiệm điện', 'tiết kiệm nước',
  'sống xanh', 'lối sống xanh', 'thói quen xanh',
  'zero waste', 'không rác thải', 'giảm rác',
  'reuse', 'reduce', '3r', '5r',

  'nghị định', 'thông tư', 'luật bảo vệ môi trường',
  'hải phòng',

  'ecosort', 'app này', 'ứng dụng này', 'ứng dụng',
];

const SOFT_OFF_PHRASES = [
  'bóng đá', 'thể thao', 'world cup', 'champions league',
  'phim', 'điện ảnh', 'ca sĩ', 'idol', 'concert',
  'crypto', 'bitcoin', 'ethereum', 'chứng khoán', 'forex',
  'cổ phiếu', 'mã chứng khoán',
  'lập trình', 'viết code', 'debug code', 'javascript', 'typescript',
  'python', 'reactjs', 'nodejs', 'sql',
  'tình yêu', 'hẹn hò', 'crush',
  'bầu cử', 'đảng phái', 'tổng thống',
  'triệu chứng', 'chẩn đoán', 'kê đơn',
];

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .normalize('NFC')
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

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
  return phrases.some((phrase) => containsPhrase(tokens, phrase));
}

export function isTopicAllowed(message: string): boolean {
  const tokens = tokenize(message);
  if (tokens.length === 0) return true;

  if (matchesAny(tokens, HARD_BLOCK_PHRASES)) return false;
  if (matchesAny(tokens, TOPIC_PHRASES)) return true;
  if (matchesAny(tokens, SOFT_OFF_PHRASES)) return false;

  return true;
}

export const FALLBACK_RESPONSE =
  'Mình chỉ tư vấn về rác thải, môi trường, chuyển đổi xanh và phát triển bền vững thôi nhé. ' +
  'Bạn có câu hỏi nào về phân loại rác, ô nhiễm, hoặc lối sống xanh không? 🌿';

const RATE_LIMIT_KEY = 'ecosort_chat_timestamps';
const MAX_MESSAGES_PER_HOUR = 20;

export function checkRateLimit(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const raw = localStorage.getItem(RATE_LIMIT_KEY);
    const timestamps: number[] = raw ? JSON.parse(raw) : [];
    const oneHourAgo = Date.now() - 60 * 60 * 1000;
    const recent = timestamps.filter((timestamp) => timestamp > oneHourAgo);
    return recent.length < MAX_MESSAGES_PER_HOUR;
  } catch {
    return true;
  }
}

export function recordMessage(): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = localStorage.getItem(RATE_LIMIT_KEY);
    const timestamps: number[] = raw ? JSON.parse(raw) : [];
    const oneHourAgo = Date.now() - 60 * 60 * 1000;
    const recent = timestamps.filter((timestamp) => timestamp > oneHourAgo);
    recent.push(Date.now());
    localStorage.setItem(RATE_LIMIT_KEY, JSON.stringify(recent));
  } catch {
    // ignore
  }
}

export const RATE_LIMIT_MESSAGE =
  'Bạn đã hỏi nhiều rồi! Thử lại sau 1 giờ nhé 😊';
