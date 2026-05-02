const ALLOWED_KEYWORDS = [
  'rác', 'tái chế', 'môi trường', 'xanh', 'ô nhiễm',
  'phân loại', 'thùng rác', 'nhựa', 'giấy', 'pin',
  'hữu cơ', 'nguy hại', 'điện tử', 'y tế', 'cồng kềnh',
  'compost', 'khí thải', 'carbon', 'co2', 'bền vững',
  'ecosort', 'thu gom', 'xử lý', 'chuyển đổi',
  'hải phòng', 'thói quen', 'tiết kiệm', 'năng lượng',
  'nước', 'không khí', 'đất', 'biển', 'rừng',
  'túi nilon', 'chai', 'lon', 'hộp', 'bìa',
  'rác thải', 'thải', 'bỏ', 'vứt', 'đổ rác',
  'recycle', 'waste', 'green', 'eco',
];

const BLOCKED_KEYWORDS = [
  'bóng đá', 'thể thao', 'phim', 'nhạc', 'tình yêu',
  'tiền', 'crypto', 'chứng khoán', 'hack', 'code',
  'lập trình', 'chính trị', 'bầu cử', 'quân sự',
  'sex', 'khiêu dâm', 'cá cược', 'cờ bạc',
];

export function isTopicAllowed(message: string): boolean {
  const lower = message.toLowerCase();

  // Blocked keywords → reject immediately
  if (BLOCKED_KEYWORDS.some(kw => lower.includes(kw))) {
    return false;
  }

  // Very short messages < 3 words → allow (greetings etc)
  if (lower.trim().split(/\s+/).length < 3) return true;

  // Has at least 1 relevant keyword → allow
  if (ALLOWED_KEYWORDS.some(kw => lower.includes(kw))) {
    return true;
  }

  // General app questions → allow
  const appQuestions = [
    'bạn là ai', 'bạn làm được gì', 'giúp tôi',
    'hướng dẫn', 'làm thế nào', 'cách sử dụng',
    'app này', 'ứng dụng',
  ];
  if (appQuestions.some(q => lower.includes(q))) return true;

  // Not clearly related → reject at client to save tokens
  return false;
}

export const FALLBACK_RESPONSE =
  'Mình chỉ có thể tư vấn về rác thải và môi trường. ' +
  'Bạn có câu hỏi nào về phân loại rác hoặc chuyển đổi xanh không? 🌿';

// Rate limiting helpers
const RATE_LIMIT_KEY = 'ecosort_chat_timestamps';
const MAX_MESSAGES_PER_HOUR = 20;

export function checkRateLimit(): boolean {
  try {
    const raw = localStorage.getItem(RATE_LIMIT_KEY);
    const timestamps: number[] = raw ? JSON.parse(raw) : [];
    const oneHourAgo = Date.now() - 60 * 60 * 1000;
    const recent = timestamps.filter(t => t > oneHourAgo);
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
    const recent = timestamps.filter(t => t > oneHourAgo);
    recent.push(Date.now());
    localStorage.setItem(RATE_LIMIT_KEY, JSON.stringify(recent));
  } catch {
    // ignore
  }
}

export const RATE_LIMIT_MESSAGE =
  'Bạn đã hỏi nhiều rồi! Thử lại sau 1 giờ nhé 😊';
