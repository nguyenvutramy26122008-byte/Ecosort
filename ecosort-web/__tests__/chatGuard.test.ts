import { describe, it, expect } from 'vitest';
import { isTopicAllowed } from '../utils/chatGuard';

describe('isTopicAllowed — on-topic (must allow)', () => {
  it('allows core waste topic', () => {
    expect(isTopicAllowed('Phân loại rác thải y tế thế nào?')).toBe(true);
    expect(isTopicAllowed('Pin cũ vứt vào đâu?')).toBe(true);
    expect(isTopicAllowed('Túi nilon có tái chế được không?')).toBe(true);
  });

  it('allows pollution / climate topics', () => {
    expect(isTopicAllowed('Ô nhiễm không khí ở Hải Phòng tệ không?')).toBe(true);
    expect(isTopicAllowed('Biến đổi khí hậu ảnh hưởng thế nào tới Việt Nam?')).toBe(true);
    expect(isTopicAllowed('CO2 trong khí quyển hiện nay là bao nhiêu?')).toBe(true);
  });

  it('allows green/digital transformation topics (the bug we fix)', () => {
    expect(isTopicAllowed('Chuyển đổi số có giúp giảm phát thải không?')).toBe(true);
    expect(isTopicAllowed('Doanh nghiệp chuyển đổi xanh nên bắt đầu từ đâu?')).toBe(true);
    expect(isTopicAllowed('Kinh tế tuần hoàn là gì?')).toBe(true);
    expect(isTopicAllowed('Net zero 2050 nghĩa là sao?')).toBe(true);
    expect(isTopicAllowed('ESG có liên quan gì tới môi trường?')).toBe(true);
  });

  it('allows renewable energy + sustainable habits', () => {
    expect(isTopicAllowed('Lắp điện mặt trời có lợi không?')).toBe(true);
    expect(isTopicAllowed('Cách tiết kiệm điện trong gia đình?')).toBe(true);
    expect(isTopicAllowed('Thói quen sống xanh hàng ngày?')).toBe(true);
  });

  it('allows app meta-questions', () => {
    expect(isTopicAllowed('App này dùng thế nào?')).toBe(true);
    expect(isTopicAllowed('EcoSort có tính năng gì?')).toBe(true);
  });

  it('allows mixed sentences (topic word + neutral context)', () => {
    expect(isTopicAllowed('Tôi muốn doanh nghiệp số hóa quy trình thu gom rác')).toBe(true);
    expect(isTopicAllowed('Ứng dụng IoT giám sát ô nhiễm có hiệu quả?')).toBe(true);
  });
});

describe('isTopicAllowed — hard block (must reject even if topic word present)', () => {
  it('rejects NSFW even mixed with topic words', () => {
    expect(isTopicAllowed('rác thải khiêu dâm là gì')).toBe(false);
    expect(isTopicAllowed('porn trong môi trường')).toBe(false);
  });

  it('rejects gambling / illegal content', () => {
    expect(isTopicAllowed('cách cá cược bóng đá')).toBe(false);
    expect(isTopicAllowed('hướng dẫn hack tài khoản')).toBe(false);
  });
});

describe('isTopicAllowed — soft off-topic (reject when no topic phrase)', () => {
  it('rejects pure entertainment / sports when keyword is explicit', () => {
    expect(isTopicAllowed('Bóng đá tối nay đội nào thắng?')).toBe(false);
    expect(isTopicAllowed('Phim mới của Marvel hay không?')).toBe(false);
    expect(isTopicAllowed('Lịch thi đấu thể thao tuần này?')).toBe(false);
  });

  it('rejects pure crypto / stock', () => {
    expect(isTopicAllowed('Giá Bitcoin hôm nay bao nhiêu?')).toBe(false);
    expect(isTopicAllowed('Mua cổ phiếu nào tốt?')).toBe(false);
  });

  it('rejects pure programming questions', () => {
    expect(isTopicAllowed('Viết code Python sắp xếp mảng')).toBe(false);
    expect(isTopicAllowed('Dạy tôi lập trình Javascript từ đầu')).toBe(false);
  });

  it('rejects pure dating / personal life', () => {
    expect(isTopicAllowed('Cách tỏ tình với crush hiệu quả')).toBe(false);
  });
});

describe('isTopicAllowed — soft off-topic + topic phrase = allow', () => {
  it('allows when off-topic word coexists with topic word', () => {
    // user thực sự hỏi về môi trường nhưng đề cập tới lập trình
    expect(isTopicAllowed('Có app lập trình nào giúp phân loại rác không?')).toBe(true);
    // crypto được nhắc nhưng câu hỏi là về tác động môi trường
    expect(isTopicAllowed('Bitcoin có gây ô nhiễm môi trường không?')).toBe(true);
  });
});

describe('isTopicAllowed — short / ambiguous (default allow)', () => {
  it('allows greetings', () => {
    expect(isTopicAllowed('chào bạn')).toBe(true);
    expect(isTopicAllowed('hi')).toBe(true);
  });

  it('allows ambiguous follow-ups (let AI decide via system prompt)', () => {
    expect(isTopicAllowed('giải thích rõ hơn được không')).toBe(true);
    expect(isTopicAllowed('cảm ơn bạn nhiều')).toBe(true);
  });

  it('handles empty / whitespace input', () => {
    expect(isTopicAllowed('')).toBe(true);
    expect(isTopicAllowed('   ')).toBe(true);
  });
});

describe('isTopicAllowed — word-boundary correctness (no false positives)', () => {
  it('does not match "code" inside "encode/decode" (no soft-block trigger)', () => {
    // "decode" không nên kích hoạt soft-block "code" → câu này không có topic
    // và không có soft-off thực sự → default allow
    expect(isTopicAllowed('decode chuỗi ký tự thế nào')).toBe(true);
  });

  it('does not match "pin" inside random words', () => {
    // "happening" hoặc "pinpoint" không nên match "pin" — kiểm tra qua đầu vào không liên quan
    expect(isTopicAllowed('happening events around Hanoi')).toBe(true); // default allow, no soft-off
  });
});
