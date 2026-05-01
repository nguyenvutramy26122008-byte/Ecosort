export type WasteCategory = 'recyclable' | 'organic' | 'general' | 'hazardous' | 'electronic' | 'bulky' | 'medical';

export interface WasteType {
  id: WasteCategory;
  name: string;
  icon: string;
  color: string;
  shortDescription: string;
  examples: string[];
  identification: string[];
  handlingSteps: string[];
  benefits: string;
  commonMistakes: string[];
  specialNotes?: string;
  locations?: string;
  warningNote?: string;
}

export const WASTE_COLORS: Record<WasteCategory, string> = {
  recyclable: '#3B82F6',
  organic: '#22C55E',
  general: '#6B7280',
  hazardous: '#EF4444',
  electronic: '#F97316',
  bulky: '#8B5CF6',
  medical: '#BE185D',
};

export const CATEGORY_ICONS: Record<WasteCategory, string> = {
  recyclable: '\u267B\uFE0F',
  organic: '\uD83D\uDFE2',
  general: '\u26AB',
  hazardous: '\u2622\uFE0F',
  electronic: '\uD83D\uDCF1',
  bulky: '\uD83D\uDD35',
  medical: '\uD83C\uDFE5',
};

export const BIN_COLORS: Record<WasteCategory, string> = {
  recyclable: 'Xanh dương',
  organic: 'Xanh lá',
  general: 'Xám/Đen',
  hazardous: 'Đỏ',
  electronic: 'Cam',
  bulky: 'Tím',
  medical: 'Vàng y tế',
};

export const wasteCategories: WasteType[] = [
  {
    id: 'recyclable',
    name: 'Rác tái chế',
    icon: '♻️',
    color: '#3B82F6',
    shortDescription: 'Giấy, nhựa, kim loại, thủy tinh có thể tái chế',
    examples: [
      'Chai nhựa (nước giải khát, dầu ăn)',
      'Lon nước ngọt, bia',
      'Hộp carton (hộp sữa, hộp bánh)',
      'Báo cũ, giấy vụn',
      'Chai thủy tinh',
      'Lon nhôm',
      'Hộp sắt',
    ],
    identification: [
      'Còn nguyên vẹn, không bị vỡ',
      'Sạch, không dính thức ăn',
      'Có ký hiệu tái chế (♻️) ở đáy chai',
      'Không bị biến dạng hoặc lẫn tạp chất',
    ],
    handlingSteps: [
      'Làm sạch và để khô trước khi bỏ (xả nước, lau khô)',
      'Bỏ vào thùng rác màu xanh dương',
      'Không bỏ chung với rác hữu cơ',
      'Có thể gom lại bán cho cơ sở thu mua phế liệu',
    ],
    benefits:
      'Tái chế giấy tiết kiệm 17 cây gỗ/tonn; tái chế nhựa giảm 66% năng lượng tiêu thụ; tái chế kim loại giảm 95% khí thải CO2',
    commonMistakes: [
      'Bỏ hộp nhựa dính thức ăn vào thùng tái chế',
      'Không tháo nắp chai nhựa trước khi bỏ',
      'Bỏ túi nilon vào thùng tái chế (túi nilon không tái chế được)',
      'Để lẫn giấy carbon hay giấy có mực in nhiều',
    ],
    locations: 'Liên hệ điểm thu mua phế liệu địa phương hoặc dùng tab Bản đồ để tìm điểm gần nhất.',
  },
  {
    id: 'organic',
    name: 'Rác hữu cơ',
    icon: '🟢',
    color: '#22C55E',
    shortDescription: 'Thức ăn thừa, rau củ, lá cây có thể ủ phân',
    examples: [
      'Cơm thừa, thức ăn thừa',
      'Vỏ rau củ (vỏ cà chua, vỏ khoai tây)',
      'Lá cây, cành cây nhỏ',
      'Xác trái cây (vỏ cam, vỏ chuối)',
      'Bã cà phê, trà túi',
      'Vỏ trứng',
    ],
    identification: [
      'Có nguồn gốc từ thực vật hoặc động vật',
      'Phân hủy tự nhiên trong vòng 2-4 tuần',
      'Không chứa nhựa, kim loại hay hóa chất',
      'Thường có mùi tự nhiên (không phải mùi hóa chất)',
    ],
    handlingSteps: [
      'Bỏ vào thùng rác màu xanh lá',
      'Có thể ủ thành phân compost tại nhà',
      'Không để lẫn túi nilon vào rác hữu cơ',
      'Thu gom hàng ngày để tránh phát sinh mùi hôi',
    ],
    benefits:
      'Ủ phân hữu cơ giảm 30% rác thải sinh hoạt; phân compost cải thiện độ phì nhiêu đất; giảm khí metan từ bãi rác',
    commonMistakes: [
      'Bỏ túi nilon vào thùng rác hữu cơ',
      'Để rác hữu cơ quá 3 ngày không thu gom',
      'Nghĩ rác hữu cơ không cần phân loại',
      'Bỏ xác động vật chết vào thùng hữu cơ',
    ],
    specialNotes:
      'Mẹo ủ phân tại nhà: Chuẩn bị thùng có lỗ thoát nước, cho rác hữu cơ vào xen kẽ đất, tưới nước ẩm đều, đậy nắp. Sau 2-3 tháng có phân compost dùng được.',
    locations: 'Có thể ủ phân compost tại nhà hoặc mang đến các điểm thu gom rác hữu cơ. Dùng tab Bản đồ để tìm điểm gần nhất.',
  },
  {
    id: 'general',
    name: 'Rác thông thường',
    icon: '⚫',
    color: '#6B7280',
    shortDescription: 'Rác không thể tái chế hoặc tái sử dụng',
    examples: [
      'Túi nilon bẩn, không sạch',
      'Bỉm, băng vệ sinh',
      'Tàn thuốc lá',
      'Hộp xốp bẩn dính thức ăn',
      'Giấy bẩn, khăn giấy đã sử dụng',
      'Khẩu trang đã dùng',
      'Tro tàn, than củi',
    ],
    identification: [
      'Không có giá trị tái chế',
      'Không phân hủy nhanh trong môi trường tự nhiên',
      'Không thuộc loại rác nguy hại hay điện tử',
      'Thường dính bẩn không thể làm sạch',
    ],
    handlingSteps: [
      'Bỏ vào thùng rác màu xám/đen',
      'Buộc kín túi rác trước khi bỏ',
      'Không đốt rác tại nhà (tạo khói độc)',
      'Đặt đúng nơi quy định để xe thu gom',
    ],
    benefits: 'Giảm thiểu rác thải bằng cách hạn chế dùng đồ dùng một lần như túi nilon, ống hút, cốc nhựa',
    commonMistakes: [
      'Bỏ pin, thuốc vào thùng rác thông thường (phải bỏ thùng nguy hại)',
      'Đốt rác tại nhà gây ô nhiễm không khí',
      'Bỏ thực phẩm có thể tái chế vào thùng này',
      'Không buộc kín túi rác gây mùi hôi',
    ],
    locations: 'Xe thu gom rác sinh hoạt hoạt động hàng ngày tại các điểm tập kết. Đặt rác đúng giờ và đúng nơi quy định.',
  },
  {
    id: 'hazardous',
    name: 'Rác nguy hại',
    icon: '☢️',
    color: '#EF4444',
    shortDescription: 'Rác chứa hóa chất độc hại cần xử lý đặc biệt',
    examples: [
      'Pin các loại (pinAA, pinAAA, pin sạc)',
      'Ắc quy cũ',
      'Thuốc hết hạn',
      'Hóa chất tẩy rửa (nước Javen, xăng)',
      'Sơn thừa, vecni',
      'Nhiệt kế thủy ngân',
      'Bóng đèn huỳnh quang',
      'Dầu nhớt thải',
    ],
    identification: [
      'Có ký hiệu độc hại (hộp có chữ DANGER, skull)',
      'Có tính ăn mòn, dễ cháy nổ',
      'Chứa thủy ngân, chì, cadmium',
      'Có mùi hóa chất mạnh',
    ],
    handlingSteps: [
      'TUYỆT ĐỐI không bỏ vào thùng rác thông thường',
      'Đựng trong hộp/túi kín, dán nhãn rõ ràng',
      'Mang đến điểm thu gom rác nguy hại',
      'Không đổ hóa chất xuống cống hoặc đất',
    ],
    benefits: 'Xử lý đúng cách ngăn ngừa ô nhiễm đất, nước ngầm; bảo vệ sức khỏe cộng đồng; ngăn chặn tai nạn cháy nổ',
    commonMistakes: [
      'Vứt pin vào thùng rác thông thường',
      'Đổ hóa chất xuống cống rãnh',
      'Đốt pin hay hóa chất gây khói độc',
      'Lưu trữ không đúng cách trong nhà có trẻ em',
    ],
    specialNotes: 'Nguy hiểm nếu xử lý sai: Thủy ngân gây tổn thương não, thận; pin gây ô nhiễm đất 500 năm; hóa chất có thể gây cháy nổ',
    locations: 'Mang đến nhà thuốc hoặc liên hệ Sở Tài nguyên & Môi trường thành phố. Dùng tab Bản đồ để tìm điểm thu gom gần nhất.',
  },
  {
    id: 'electronic',
    name: 'Rác điện tử',
    icon: '📱',
    color: '#F97316',
    shortDescription: 'Thiết bị điện tử hỏng cần tái chế đặc biệt',
    examples: [
      'Điện thoại cũ, smartphone hỏng',
      'Laptop, máy tính bảng',
      'TV màn hình phẳng hoặc CRT',
      'Tủ lạnh, máy giặt',
      'Cáp sạc, tai nghe',
      'Bàn phím, chuột máy tính',
      'Máy ảnh cũ',
    ],
    identification: [
      'Có mạch điện, bo mạch bên trong',
      'Có pin lithium hoặc ắc quy',
      'Có màn hình hiển thị',
      'Có động cơ điện',
    ],
    handlingSteps: [
      'Xóa dữ liệu cá nhân trước khi bỏ (reset factory)',
      'Tháo pin nếu có thể tháo rời',
      'Mang đến cửa hàng điện tử để đổi/tái chế',
      'Không đập vỡ hoặc đốt thiết bị điện tử',
    ],
    benefits: 'Chứa vàng, bạc, đồng có thể thu hồi; 1 tấn linh kiện điện tử chứa 280kg vàng, 640kg đồng; giảm khai thác tài nguyên hiếm',
    commonMistakes: [
      'Vứt điện thoại cũ vào thùng rác thông thường',
      'Không xóa dữ liệu cá nhân trước khi bỏ',
      'Tự ý tháo rời thiết bị không có kinh nghiệm',
      'Đốt dây cáp để lấy đồng (tạo khói độc)',
    ],
    specialNotes: 'Giá trị tái chế: 1 triệu điện thoại chứa 35kg vàng, 350kg bạc, 15kg palladium. Nhiều hãng có chương trình thu đổi máy cũ lấy giảm giá.',
    locations: 'Mang đến trung tâm bảo hành hoặc cửa hàng điện tử. Một số hãng (Apple, Samsung, Viettel) có chương trình thu đổi máy cũ.',
  },
  {
    id: 'bulky',
    name: 'Rác cồng kềnh',
    icon: '🔵',
    color: '#8B5CF6',
    shortDescription: 'Đồ nội thất và thiết bị kích thước lớn',
    examples: [
      'Bàn ghế cũ, bàn làm việc',
      'Giường ngủ, tủ quần áo',
      'Sofa, ghế salon',
      'Xe đạp hỏng không sửa được',
      'Bình gas rỗng',
      'Cửa gỗ, khung cửa',
      'Khung sắt lớn',
    ],
    identification: [
      'Kích thước lớn, không vừa thùng rác thông thường',
      'Cần 2 người hoặc phương tiện để vận chuyển',
      'Thường có trọng lượng trên 10kg',
      'Không thể phân rã hay nén được',
    ],
    handlingSteps: [
      'Liên hệ dịch vụ thu gom rác cồng kềnh của địa phương',
      'Đặt đúng nơi quy định, không chặn lối đi công cộng',
      'Đồ còn dùng được: đăng lên mạng cho/bán lại (Facebook, Chợ Tốt)',
      'Tháo rời nếu có thể để dễ vận chuyển',
    ],
    benefits: 'Tái sử dụng đồ còn tốt giảm rác thải; bán đồ cũ có thêm thu nhập; quyên góp từ thiện giúp người có hoàn cảnh khó khăn',
    commonMistakes: [
      'Đặt rác cồng kềnh bừa bãi trên vỉa hè',
      'Tự ý đốt hoặc chôn lấp đồ gỗ',
      'Không liên hệ dịch vụ mà để tồn trong nhà',
      'Vứt bình gas chưa rỗng vào thùng rác',
    ],
    specialNotes: 'Liên hệ UBND phường/xã nơi sinh sống để đặt lịch thu gom. Không tự ý đặt đồ cũ trước cửa nhà gây cản trở giao thông.',
    locations: 'Liên hệ UBND phường/xã nơi sinh sống để đặt lịch thu gom rác cồng kềnh. Đồ còn dùng được nên bán/cho lại qua mạng.',
  },
  {
    id: 'medical',
    name: 'Rác thải y tế',
    icon: '🏥',
    color: '#BE185D',
    shortDescription: 'Rác từ hoạt động y tế, chăm sóc sức khỏe cần xử lý đặc biệt',
    examples: [
      'Kim tiêm đã sử dụng',
      'Bông băng dính máu/dịch',
      'Găng tay y tế đã dùng',
      'Thuốc hết hạn, thuốc thừa',
      'Que test nhanh (COVID, thai, đường huyết)',
      'Ống nghiệm, lọ xét nghiệm',
      'Bỉm/tã dính máu hoặc dịch y tế',
    ],
    identification: [
      'Có nguồn gốc từ hoạt động y tế, khám chữa bệnh',
      'Có dính máu, dịch cơ thể hoặc hóa chất y tế',
      'Vật sắc nhọn (kim tiêm, lưỡi dao mổ)',
      'Có nguy cơ lây nhiễm bệnh nếu xử lý sai',
    ],
    handlingSteps: [
      'KHÔNG bỏ vào thùng rác sinh hoạt thông thường',
      'Kim tiêm phải đựng trong hộp cứng chống xuyên thủng (chai nhựa dày)',
      'Bông băng dính máu cho vào túi riêng, buộc kín',
      'Mang đến cơ sở y tế gần nhất hoặc điểm thu gom rác y tế',
    ],
    benefits: 'Xử lý đúng cách ngăn lây nhiễm HIV, viêm gan B/C; bảo vệ công nhân thu gom rác; ngăn ô nhiễm môi trường bởi hóa chất y tế',
    commonMistakes: [
      'Vứt kim tiêm vào thùng rác thông thường (gây thương tích cho người thu gom)',
      'Đổ thuốc hết hạn vào bồn cầu/cống rãnh',
      'Bỏ chung rác y tế với rác sinh hoạt',
      'Không đeo găng tay khi xử lý rác y tế',
    ],
    specialNotes: 'Cảnh báo: Kim tiêm dính máu có thể truyền HIV, viêm gan B/C. Luôn sử dụng hộp đựng vật sắc nhọn chuyên dụng. Liên hệ trạm y tế phường/xã nếu phát sinh nhiều rác y tế.',
    locations: 'Mang đến trạm y tế phường/xã, bệnh viện hoặc nhà thuốc gần nhất. Dùng tab Bản đồ để tìm cơ sở y tế gần bạn.',
    warningNote: '⚠️ Rác y tế có nguy cơ lây nhiễm cao. Luôn đeo găng tay khi xử lý và không để trẻ em tiếp xúc.',
  },
];

export const getWasteById = (id: WasteCategory): WasteType | undefined => {
  return wasteCategories.find((waste) => waste.id === id);
};
