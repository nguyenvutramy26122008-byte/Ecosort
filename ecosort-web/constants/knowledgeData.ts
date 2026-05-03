export interface Article {
  id: string;
  title: string;
  subtitle: string;
  gradientColors: string[];
  icon: string;
  content: string;
  readTime: string;
  category: 'moi-truong' | 'chuyen-doi-xanh' | 'cong-nghe' | 'chinh-sach';
}

export interface QuickTip {
  id: string;
  title: string;
  icon: string;
  color: string;
}

export const quickTips: QuickTip[] = [
  {
    id: 'recyclable',
    title: 'Rác tái chế',
    icon: '♻️',
    color: '#EAB308',
  },
  {
    id: 'organic',
    title: 'Rác hữu cơ',
    icon: '🌿',
    color: '#22C55E',
  },
  {
    id: 'general',
    title: 'Rác thông thường',
    icon: '🗑️',
    color: '#6B7280',
  },
  {
    id: 'hazardous',
    title: 'Rác nguy hại',
    icon: '⚠️',
    color: '#EF4444',
  },
  {
    id: 'electronic',
    title: 'Rác điện tử',
    icon: '📱',
    color: '#F97316',
  },
  {
    id: 'medical',
    title: 'Rác y tế',
    icon: '🏥',
    color: '#BE185D',
  },
];

export const articles: Article[] = [
  {
    id: 'rac-cong-kenh',
    title: 'Rac cong kenh - Goi ai va bo o dau?',
    subtitle: 'Huong dan xu ly do cu, thiet bi lon va vat dung kho bo',
    gradientColors: ['#16A34A', '#166534'],
    icon: '🛋️',
    readTime: '4 phut',
    category: 'moi-truong',
    content: `Rac cong kenh la nhung vat dung lon nhu tu, ban ghe, sofa, TV, tu lanh, may giat, xe dap hong hoac binh gas rong. Day la nhom rac ma nhieu nguoi thuong bo sai cho vi khong ro quy trinh.

**Khong nen lam**

- Khong de tren via he hoac long duong
- Khong bo vao thung rac thong thuong
- Khong do xuong kenh, song, bai dat trong

**Cach xu ly dung tai Hai Phong**

1. Goi don vi moi truong do thi de duoc huong dan thu gom
2. Dang len nhom cho do cu de nguoi can co the den lay
3. Lien he cac co so thu mua phe lieu lon
4. Mang den diem tap ket rac cong kenh neu dia phuong co to chuc

**Do dien tu lon**

TV, tu lanh, may giat va do dien tu lon nen duoc mang den cua hang dien may co chuong trinh thu hoi hoac doi cu lay moi. Nhiều noi nhan thu hoi mien phi.

**Luu y dac biet**

Binh gas rong phai tra lai dai ly gas. Tuyet doi khong tu thao van, khong dap binh va khong dot. Day la nhom vat dung can don vi chuyen trach xu ly.`,
  },
  {
    id: 'chuyen-doi-xanh',
    title: 'Chuyển đổi xanh là gì?',
    subtitle: 'Hiểu đúng về lối sống bền vững',
    gradientColors: ['#22C55E', '#16A34A'],
    icon: '🌿',
    readTime: '3 phút',
    category: 'chuyen-doi-xanh',
    content: `Chuyển đổi xanh (Green Transition) là quá trình thay đổi từ lối sống tiêu dùng không bền vững sang lối sống thân thiện với môi trường. Đây không chỉ là xu hướng mà là yêu cầu cấp thiết để bảo vệ hành tinh của chúng ta.

**Tại sao cần chuyển đổi xanh?**

Mỗi năm, nhân loại sản xuất khoảng <<RED:2 tỷ tấn rác thải>>, trong đó <<RED:Việt Nam phát sinh khoảng 25,3 triệu tấn rác thải sinh hoạt>> mỗi năm. Khai thác tài nguyên quá mức, ô nhiễm <<RED:nhựa>> và <<RED:khí thải>> đang đe dọa nghiêm trọng hệ sinh thái.

**Chuyển đổi xanh bắt đầu từ đâu?**

Không cần thay đổi cuộc sống hoàn toàn. Bạn có thể bắt đầu bằng những hành động nhỏ: mang túi vải khi đi chợ, phân loại rác tại nhà, tiết kiệm nước và điện, hoặc đơn giản là trồng một cây xanh.

**Lợi ích của lối sống xanh**

- <<GREEN:Giảm chi phí>> sinh hoạt hàng tháng
- <<GREEN:Cải thiện sức khỏe>> với không khí và thực phẩm sạch hơn
- Truyền lại môi trường trong lành cho thế hệ sau
- Thúc đẩy <<GREEN:kinh tế tuần hoàn>> và tạo <<GREEN:việc làm xanh>>

Hải Phòng đang trên con đường chuyển đổi xanh với nhiều chính sách hỗ trợ. Mỗi người dân đóng góp một phần sẽ tạo nên sự thay đổi lớn cho thành phố cảng.`,
  },
  {
    id: 'hai-phong-xanh-2030',
    title: 'Hải Phòng hướng tới thành phố xanh 2030',
    subtitle: 'Những mục tiêu và hành động cụ thể',
    gradientColors: ['#3B82F6', '#1D4ED8'],
    icon: '🏙️',
    readTime: '4 phút',
    category: 'chinh-sach',
    content: `**Hải Phòng sau sáp nhập — một thành phố lớn hơn**

Từ ngày **1/7/2025**, Hải Phòng chính thức hợp nhất với tỉnh Hải Dương, tạo thành thành phố trực thuộc Trung ương với diện tích **3.194,72 km²** và **gần 4,7 triệu dân** — một trong những thành phố lớn nhất miền Bắc. Điều này đồng nghĩa với thách thức quản lý rác thải và chuyển đổi xanh cũng tăng lên tương ứng, đòi hỏi sự chung tay của toàn bộ người dân trên địa bàn mở rộng.

Thành phố Hải Phòng đang đẩy mạnh chương trình xây dựng thành phố xanh với tầm nhìn đến năm 2030. Đây là cam kết mạnh mẽ của lãnh đạo thành phố và người dân trong việc bảo vệ môi trường.

**Mục tiêu đến năm 2030**

- Tỷ lệ phân loại rác tại nguồn đạt <<GREEN:80%>>
- <<GREEN:100%>> khu công nghiệp có hệ thống xử lý nước thải
- Diện tích cây xanh tăng <<GREEN:20%>> so với hiện tại
- Giảm <<GREEN:30%>> rác thải nhựa trong sinh hoạt
- Hoàn thiện hệ thống thu gom và xử lý rác thải

**Những dự án đang triển khai**

Thành phố đã đầu tư hàng nghìn tỷ đồng cho hạ tầng môi trường: **Khu xử lý chất thải Tràng Cát**, hệ thống thu gom rác phân loại tại các quận trung tâm, và chương trình trồng cây xanh ven đường.

**Vai trò của người dân**

Không thể có thành phố xanh nếu chỉ có chính quyền hành động. Người dân cần:
- <<GREEN:Phân loại rác>> tại gia đình từ nay
- Sử dụng sản phẩm thân thiện môi trường
- Tham gia các hoạt động tình nguyện xanh
- Giám sát và phản ánh vi phạm môi trường

**Thành phố xanh không phải là giấc mơ xa vời**

Với sự chung tay của chính quyền và **gần 4,7 triệu người dân Hải Phòng**, mục tiêu thành phố xanh 2030 hoàn toàn có thể đạt được. Hãy bắt đầu từ hành động nhỏ nhất - phân loại rác ngay hôm nay.`,
  },
  {
    id: '5-thoi-quen-xanh',
    title: '5 thói quen xanh bạn có thể làm ngay hôm nay',
    subtitle: 'Hành động nhỏ, thay đổi lớn',
    gradientColors: ['#F97316', '#EA580C'],
    icon: '✨',
    readTime: '3 phút',
    category: 'chuyen-doi-xanh',
    content: `Bạn không cần trở thành nhà hoạt động môi trường để có lối sống xanh. Chỉ cần 5 thói quen đơn giản sau đây, bạn đã đang góp phần bảo vệ trái đất mỗi ngày.

**1. Mang theo túi vải và bình nước**

Mỗi năm, Việt Nam sử dụng khoảng <<RED:30 tỷ túi nilon>>. Chỉ cần mang 1-2 túi vải trong balo và 1 bình nước reusable, bạn đã giảm <<RED:hàng trăm sản phẩm nhựa>> mỗi năm.

**2. Phân loại rác tại nhà**

Chuẩn bị 2-3 thùng rác nhỏ tại góc bếp: một cho rác hữu cơ, một cho tái chế, một cho rác thông thường. Ban đầu có thể hơi phiền, nhưng sau 2-3 tuần sẽ thành thói quen tự động.

**3. Mua thực phẩm theo nhu cầu**

Việt Nam lãng phí <<RED:hàng triệu tấn thực phẩm>> mỗi năm. Trước khi đi chợ, hãy liệt kê thực đơn tuần và mua đủ dùng. Để thực phẩm gần hạn sử dụng ở vị trí dễ thấy trong tủ lạnh.

**4. Tắt đèn và rút phích cắm khi không sử dụng**

Thiết bị ở chế độ chờ tiêu thụ <<RED:10-15% điện năng>>. Rút phích cắm TV, quạt, sạc điện thoại khi không dùng có thể tiết kiệm đáng kể hóa đơn tiền điện hàng tháng.

**5. Chọn sản phẩm có bao bì thân thiện**

Ưu tiên mua sữa đóng hộp thay vì hộp giấy có lớp nhựa bên trong, chọn xà phòng thanh thay vì nước rửa chén đóng chai nhựa, mua thực phẩm tại chợ truyền thống thay vì siêu thị để giảm bao bì.

**Bắt đầu từ hôm nay**

Không cần thay đổi tất cả cùng lúc. Hãy chọn 1-2 thói quen phù hợp với bạn, duy trì trong 21 ngày cho đến khi nó trở thành bản năng. Trái đất sẽ biết ơn bạn!`,
  },
  {
    id: 'tai-sao-phan-loai-rac',
    title: 'Tại sao phân loại rác quan trọng?',
    subtitle: 'Hiểu để hành động đúng',
    gradientColors: ['#8B5CF6', '#7C3AED'],
    icon: '🔍',
    readTime: '4 phút',
    category: 'moi-truong',
    content: `Phân loại rác không chỉ là việc của riêng ai - đây là hành động tập thể có sức ảnh hưởng to lớn đến môi trường sống của chúng ta. Hãy cùng tìm hiểu tại sao.

**Rác thải Việt Nam đang ở mức báo động**

Mỗi ngày chỉ riêng khu vực nội thành Hải Phòng đã phát sinh <<RED:hơn 2.000 tấn rác sinh hoạt>>. Nếu không phân loại, tất cả được chôn lấp hoặc đốt, gây ô nhiễm đất, nước và không khí. Bãi rác Tràng Cát đang chịu áp lực lớn từ lượng rác ngày càng tăng.

Việt Nam phát sinh khoảng <<RED:1,8 triệu tấn rác thải nhựa/năm>>, nhưng chỉ <<RED:27%>> được tái chế. Đây là con số đáng lo ngại đòi hỏi sự thay đổi từ cả hệ thống lẫn người dân.

**Phân loại rác giải quyết được gì?**

Khi rác được phân loại đúng cách ngay tại nguồn:
- <<GREEN:Rác hữu cơ>> ủ thành phân compost, giúp giảm đáng kể khối lượng rác cần chôn lấp
- <<GREEN:Rác tái chế>> quay lại nhà máy, giảm khai thác tài nguyên
- <<RED:Rác nguy hại>> được xử lý đặc biệt, ngăn ngừa ô nhiễm
- <<GREEN:Rác điện tử>> thu hồi kim loại quý hiếm

**Chi phí xử lý rác thấp hơn nhiều**

Theo nghiên cứu, xử lý rác đã phân loại tiết kiệm chi phí đáng kể so với rác hỗn hợp. Khi tách được nhựa, giấy, kim loại ra, nhà máy tiết kiệm được năng lượng phân loại và vận chuyển.

**Thực hành phân loại đúng cách**

Nhiều người muốn phân loại nhưng không biết cách. Đây là hướng dẫn cơ bản:
- Đọc kỹ nhãn trên bao bì sản phẩm
- <<GREEN:Rửa sạch>> lon, chai nhựa trước khi bỏ vào thùng tái chế
- Không bỏ túi nilon vào thùng tái chế (chúng không tái chế được)
- <<RED:Pin, thuốc, hóa chất>> tuyệt đối không bỏ vào thùng thường

**Trách nhiệm thế hệ sau**

Trẻ em học cách phân loại rác từ cha mẹ. Khi bạn làm đúng, con cháu sẽ tiếp tục. Mỗi hành động nhỏ hôm nay là món quà cho tương lai.

Hãy bắt đầu phân loại rác tại gia đình bạn từ hôm nay. Không cần hoàn hảo, chỉ cần bắt đầu!`,
  },
];

export const getArticleById = (id: string): Article | undefined => {
  return articles.find((article) => article.id === id);
};
