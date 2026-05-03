export interface GreenTip {
  id: number;
  group:
    | 'Nhựa & rác'
    | 'Điện & năng lượng'
    | 'Nước'
    | 'Thực phẩm'
    | 'Mua sắm'
    | 'Di lại'
    | 'Trồng trọt'
    | 'Rác nguy hại'
    | 'Điện tử'
    | 'Cộng đồng';
  title: string;
  description: string;
  fact: string;
}

export const GROUP_ICONS: Record<GreenTip['group'], string> = {
  'Nhựa & rác': '♻️',
  'Điện & năng lượng': '⚡',
  'Nước': '💧',
  'Thực phẩm': '🍎',
  'Mua sắm': '🛒',
  'Di lại': '🚶',
  'Trồng trọt': '🌱',
  'Rác nguy hại': '☢️',
  'Điện tử': '📱',
  'Cộng đồng': '🤝',
};

export const GREEN_TIPS: GreenTip[] = [
  { id: 1, group: 'Nhựa & rác', title: 'Mang túi vải đi chợ', description: 'Luôn để sẵn 1-2 túi vải trong balo hoặc cốp xe để giảm túi nilon.', fact: '1 túi vải có thể thay thế hàng trăm túi nilon dùng 1 lần.' },
  { id: 2, group: 'Nhựa & rác', title: 'Dùng bình nước cá nhân', description: 'Nạp nước vào bình cá nhân khi đi học, đi làm thay vì mua chai nhựa mới.', fact: 'Thói quen này có thể giảm hàng trăm chai nhựa mỗi năm.' },
  { id: 3, group: 'Nhựa & rác', title: 'Mang hộp cơm riêng', description: 'Mang hộp cơm khi mua đồ ăn mang về để tránh hộp nhựa dùng 1 lần.', fact: 'Giảm rác nhựa mỗi bữa ăn là thay đổi dễ duy trì nhất.' },
  { id: 4, group: 'Nhựa & rác', title: 'Đổi ống hút dùng lại', description: 'Chọn ống hút inox, tre hoặc bỏ hẳn ống hút khi không cần thiết.', fact: 'Ống hút nhựa mất hàng trăm năm mới phân hủy.' },
  { id: 5, group: 'Nhựa & rác', title: 'Bọc thực ăn bằng màng sáp ong', description: 'Thay màng bọc nhựa bằng màng sáp ong hoặc hộp thủy tinh.', fact: 'Màng sáp ong có thể dùng lại trong nhiều tháng.' },
  { id: 6, group: 'Nhựa & rác', title: 'Thử dùng xà phòng thanh', description: 'Thử xà phòng thanh thay chai nhựa cho một số sản phẩm chăm sóc cá nhân.', fact: 'Ít chai nhựa hơn và dễ bảo quản lâu dài.' },
  { id: 7, group: 'Nhựa & rác', title: 'Ưu tiên chai thủy tinh', description: 'Nếu có lựa chọn, ưu tiên chai thủy tinh hoặc bao bì dễ tái sử dụng.', fact: 'Chai thủy tinh có thể dùng lại và tái chế nhiều lần.' },
  { id: 8, group: 'Nhựa & rác', title: 'Phân loại rác trước khi bỏ', description: 'Rửa sạch lon, chai, hộp giấy trước khi bỏ vào nhóm tái chế.', fact: 'Rác tái chế sạch có giá trị tái chế cao hơn nhiều.' },
  { id: 9, group: 'Điện & năng lượng', title: 'Tắt điện khi ra khỏi phòng', description: 'Tập tắt đèn, quạt, điều hòa khi rời phòng.', fact: 'Chỉ cần dùng kỷ luật nhỏ cũng có thể tiết kiệm rõ hóa đơn điện.' },
  { id: 10, group: 'Điện & năng lượng', title: 'Dùng đèn LED', description: 'Ưu tiên đèn LED cho các phòng sử dụng nhiều giờ.', fact: 'Đèn LED tiết kiệm điện hơn và có tuổi thọ cao hơn bóng thường.' },
  { id: 11, group: 'Điện & năng lượng', title: 'Rút phích cắm thiết bị chờ', description: 'Rút sạc, TV, lò vi sóng nếu không dùng trong thời gian dài.', fact: 'Chế độ chờ vẫn tiêu tốn một phần điện năng mỗi ngày.' },
  { id: 12, group: 'Điện & năng lượng', title: 'Tắt điều hòa sớm hơn', description: 'Tắt điều hòa trước khi rời phòng 20-30 phút khi thời tiết không quá nóng.', fact: 'Phòng vẫn giữ lạnh và giảm tiêu thụ điện.' },
  { id: 13, group: 'Điện & năng lượng', title: 'Phơi quần áo thay máy sấy', description: 'Tận dụng nắng và gió tự nhiên để phơi quần áo.', fact: 'Máy sấy là một trong những thiết bị tốn điện nhất trong nhà.' },
  { id: 14, group: 'Điện & năng lượng', title: 'Sạc đúng lúc', description: 'Không để thiết bị cắm sạc quá lâu sau khi đầy pin.', fact: 'Sạc hợp lý giúp bảo vệ pin và tiết kiệm điện.' },
  { id: 15, group: 'Điện & năng lượng', title: 'Tắt router khi ngủ', description: 'Nếu phù hợp, tắt modem/router ban đêm.', fact: 'Tiết kiệm thêm một chút điện mỗi ngày vẫn có ý nghĩa về lâu dài.' },
  { id: 16, group: 'Điện & năng lượng', title: 'Nấu vừa đủ', description: 'Canh lượng gạo, nước, thực phẩm vừa đủ khi nấu ăn.', fact: 'Nấu thừa không chỉ tốn điện mà còn dễ gây lãng phí thực phẩm.' },
  { id: 17, group: 'Nước', title: 'Tắt vòi khi đánh răng', description: 'Mở nước khi cần thay vì để chảy liên tục.', fact: 'Thói quen này có thể tiết kiệm hàng nghìn lít nước mỗi năm.' },
  { id: 18, group: 'Nước', title: 'Sửa vòi nước nhỏ giọt', description: 'Xử lý ngay vòi nước rò rỉ trong bếp và nhà tắm.', fact: 'Rỏ nước nhỏ có thể lãng phí rất nhiều nước mỗi ngày.' },
  { id: 19, group: 'Nước', title: 'Dùng lại nước rửa rau', description: 'Hứng nước rửa rau để tưới cây hoặc rửa sàn.', fact: 'Nước đã dùng một lần vẫn có thể phục vụ mục đích phù hợp.' },
  { id: 20, group: 'Nước', title: 'Tắm vòi hoa sen', description: 'Ưu tiên tắm vòi thay vì ngâm bồn lâu.', fact: 'Tắm vòi tiết kiệm nước hơn rõ rệt nếu bạn tắm nhanh và hợp lý.' },
  { id: 21, group: 'Thực phẩm', title: 'Ăn rau củ theo mùa', description: 'Mua rau củ đang vào mùa tại địa phương.', fact: 'Giá hợp lý hơn, ít bao bì và ít phát thải vận chuyển hơn.' },
  { id: 22, group: 'Thực phẩm', title: 'Nấu lượng vừa đủ', description: 'Lên thực đơn và khẩu phần hợp lý để giảm đồ ăn thừa.', fact: 'Thực phẩm bỏ đi có thể tạo khí nhà kính khi xử lý trong bãi rác.' },
  { id: 23, group: 'Thực phẩm', title: 'Uống tại chỗ bằng ly dùng lại', description: 'Khi có thể, chọn ly thủy tinh, ly sứ thay ly nhựa dùng 1 lần.', fact: 'Mỗi lần từ chối ly nhựa là một lần giảm rác thực tế.' },
  { id: 24, group: 'Thực phẩm', title: 'Mua ở chợ địa phương', description: 'Mua nông sản ở chợ, cửa hàng gần nhà nếu phù hợp.', fact: 'Thường có ít lớp bao bì trung gian hơn hệ thống đóng gói lớn.' },
  { id: 25, group: 'Thực phẩm', title: 'Giảm 1 bữa thịt đỏ mỗi tuần', description: 'Thử thay bằng đậu, nấm, cá hoặc món chay để cân bằng khẩu phần.', fact: 'Giảm thịt đỏ là một thay đổi có tác động lớn đến dấu chân carbon.' },
  { id: 26, group: 'Thực phẩm', title: 'Mang hộp khi mua đồ ăn', description: 'Nếu quán cho phép, mang hộp hoặc ly riêng khi mua mang về.', fact: 'Rất hữu ích nếu bạn hay mua đồ ăn ngoài.' },
  { id: 27, group: 'Mua sắm', title: 'Sửa đồ trước khi mua mới', description: 'Kiểm tra xem có thể sửa, thay linh kiện hay bảo dưỡng không.', fact: 'Kéo dài tuổi thọ sản phẩm là cách giảm rác hiệu quả.' },
  { id: 28, group: 'Mua sắm', title: 'Thử hàng secondhand', description: 'Cân nhắc đồ cũ còn tốt cho quần áo, sách, đồ gia dụng.', fact: 'Mua lại giúp giảm nhu cầu sản xuất mới.' },
  { id: 29, group: 'Mua sắm', title: 'Tặng đồ cũ còn dùng được', description: 'Bán, tặng, hoặc đăng nhóm địa phương cho người cần.', fact: 'Đồ vật tiếp tục được sử dụng thay vì trở thành rác.' },
  { id: 30, group: 'Mua sắm', title: 'Ưu tiên bao bì tối giản', description: 'Chọn sản phẩm ít lớp đóng gói và dễ phân loại.', fact: 'Mỗi lớp bao bì dư thừa đều làm tăng lượng rác sau mua sắm.' },
  { id: 31, group: 'Mua sắm', title: 'Hạn chế in tài liệu', description: 'Đọc file trên máy, chỉ in khi thật sự cần thiết.', fact: 'Tiết kiệm giấy, mực in và cả năng lượng vận hành thiết bị.' },
  { id: 32, group: 'Mua sắm', title: 'Dùng khăn vải', description: 'Thử thay khăn giấy bằng khăn vải cho việc lau tay, lau bàn.', fact: 'Khăn vải dùng lại được rất nhiều lần nếu giặt sạch đều.' },
  { id: 33, group: 'Di lại', title: 'Đi bộ cự ly ngắn', description: 'Nếu đường gần và an toàn, đi bộ thay xe máy.', fact: 'Không phát thải và tốt cho sức khỏe mỗi ngày.' },
  { id: 34, group: 'Di lại', title: 'Đi xe đạp trong khu vực gần', description: 'Tận dụng đường bằng, quãng đường ngắn để đi xe đạp.', fact: 'Rất phù hợp với các lộ trình 1-5 km.' },
  { id: 35, group: 'Di lại', title: 'Tắt máy khi dừng lâu', description: 'Tắt động cơ nếu dừng đèn đỏ quá lâu hoặc chờ ai đó trong thời gian dài.', fact: 'Giảm tốn xăng và khói thải tại chỗ.' },
  { id: 36, group: 'Trồng trọt', title: 'Trồng rau nhỏ tại nhà', description: 'Bắt đầu từ rau thơm, hành lá, húng quế trồng chậu nhỏ.', fact: 'Dễ chăm và tạo động lực sống xanh mỗi ngày.' },
  { id: 37, group: 'Trồng trọt', title: 'Làm vườn mini ở ban công', description: 'Tận dụng chậu cũ, khay cũ để gieo trồng.', fact: 'Không cần diện tích lớn để bắt đầu trồng trọt.' },
  { id: 38, group: 'Trồng trọt', title: 'Thử ủ phân compost', description: 'Vỏ trứng, vỏ trái cây, bã cà phê đều có thể dùng cho compost.', fact: 'Giảm lượng rác hữu cơ phải bỏ đi mỗi ngày.' },
  { id: 39, group: 'Trồng trọt', title: 'Thêm cây trong nhà', description: 'Đặt vài chậu cây phù hợp ánh sáng và thông gió trong không gian sống.', fact: 'Không gian xanh nhỏ giúp nhà dễ chịu và có cảm hứng hơn.' },
  { id: 40, group: 'Rác nguy hại', title: 'Thu gom pin riêng', description: 'Để pin cũ vào một hộp riêng, không bỏ chung với rác thường.', fact: 'Pin chứa chất có thể gây ô nhiễm đất và nước nếu xử lý sai.' },
  { id: 41, group: 'Rác nguy hại', title: 'Trả bình gas rỗng cho đại lý', description: 'Không tự tháo van, không đập bình, không bỏ cùng rác thường.', fact: 'Bình gas cần được xử lý bởi đơn vị chuyên trách.' },
  { id: 42, group: 'Rác nguy hại', title: 'Mang thuốc hết hạn đến điểm thu gom', description: 'Không bỏ thuốc vào bồn cầu hoặc thùng rác chung.', fact: 'Hóa chất từ dược phẩm có thể ảnh hưởng đến nguồn nước.' },
  { id: 43, group: 'Rác nguy hại', title: 'Sơn, dung môi cần xử lý riêng', description: 'Dùng điểm thu gom rác nguy hại nếu có.', fact: 'Đồ đây là nhóm vật liệu dễ gây ô nhiễm cao nếu đổ bỏ tùy tiện.' },
  { id: 44, group: 'Điện tử', title: 'Mang đồ điện tử cũ đến cửa hàng thu hồi', description: 'Hỏi các cửa hàng điện máy, điện thoại về chương trình thu hồi.', fact: 'Nhiều nơi đã có chương trình đổi cũ lấy mới hoặc thu hồi miễn phí.' },
  { id: 45, group: 'Điện tử', title: 'Xóa email rác định kỳ', description: 'Dọn dẹp hộp thư, hủy đăng ký không cần thiết.', fact: 'Hạ tầng số hóa cũng tiêu thụ điện năng, dù nhỏ nhưng có thật.' },
  { id: 46, group: 'Điện tử', title: 'Giảm độ sáng màn hình', description: 'Đặt độ sáng vừa đủ dùng khi làm việc, học tập.', fact: 'Tiết kiệm pin và giảm nóng máy trong ngày.' },
  { id: 47, group: 'Cộng đồng', title: 'Báo cáo điểm xả rác trái phép', description: 'Nếu thấy điểm ô nhiễm, chụp ảnh và gửi báo cáo qua EcoSort.', fact: 'Báo cáo sớm giúp cộng đồng xử lý nhanh và ngăn tái diễn.' },
  { id: 48, group: 'Cộng đồng', title: 'Tham gia nhóm dọn rác cuối tuần', description: 'Tham gia các nhóm xanh địa phương nếu có thời gian.', fact: 'Hoạt động cộng đồng giúp thay đổi nhận thức rất nhanh.' },
  { id: 49, group: 'Cộng đồng', title: 'Chia sẻ kiến thức phân loại rác', description: 'Hướng dẫn người thân, bạn bè những quy tắc đơn giản để làm theo.', fact: 'Thói quen tốt lan tỏa nhanh nhất qua người thân quanh bạn.' },
  { id: 50, group: 'Cộng đồng', title: 'Khuyến khích hàng xóm cùng làm', description: 'Bắt đầu từ tổ dân phố, lớp học, cơ quan của bạn.', fact: 'Một người đổi thay có thể lan ra cả nhóm nhỏ rất hiệu quả.' },
];

export function getTipOfTheDay(date = new Date()): GreenTip {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  const dayOfYear = Math.floor(diff / 86400000);
  return GREEN_TIPS[(dayOfYear - 1) % GREEN_TIPS.length];
}
