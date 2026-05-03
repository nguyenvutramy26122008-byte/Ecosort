export interface GreenTip {
  id: number;
  group:
    | 'Nhua & rac'
    | 'Dien & nang luong'
    | 'Nuoc'
    | 'Thuc pham'
    | 'Mua sam'
    | 'Di lai'
    | 'Trong trot'
    | 'Rac nguy hai'
    | 'Dien tu'
    | 'Cong dong';
  title: string;
  description: string;
  fact: string;
}

export const GREEN_TIPS: GreenTip[] = [
  { id: 1, group: 'Nhua & rac', title: 'Mang tui vai di cho', description: 'Luon de san 1-2 tui vai trong balo hoac cop xe de giam tui nilon.', fact: '1 tui vai co the thay the hang tram tui nilon dung 1 lan.' },
  { id: 2, group: 'Nhua & rac', title: 'Dung binh nuoc ca nhan', description: 'Nap nuoc vao binh ca nhan khi di hoc, di lam thay vi mua chai nhua moi.', fact: 'Thoi quen nay co the giam hang tram chai nhua moi nam.' },
  { id: 3, group: 'Nhua & rac', title: 'Mang hop com rieng', description: 'Mang hop com khi mua do an mang ve de tranh hop nhua dung 1 lan.', fact: 'Giam rac nhua moi bua an la thay doi de duy tri nhat.' },
  { id: 4, group: 'Nhua & rac', title: 'Doi ong hut dung lai', description: 'Chon ong hut inox, tre hoac bo hẳn ong hut khi khong can thiet.', fact: 'Ong hut nhua mat hang tram nam moi phan huy.' },
  { id: 5, group: 'Nhua & rac', title: 'Boc thuc an bang mang sap ong', description: 'Thay mang boc nhua bang mang sap ong hoac hop thuy tinh.', fact: 'Mang sap ong co the dung lai trong nhieu thang.' },
  { id: 6, group: 'Nhua & rac', title: 'Thu dung xa phong thanh', description: 'Thu xa phong thanh thay chai nhua cho mot so san pham cham soc ca nhan.', fact: 'It chai nhua hon va de bao quan lau dai.' },
  { id: 7, group: 'Nhua & rac', title: 'Uu tien chai thuy tinh', description: 'Neu co lua chon, uu tien chai thuy tinh hoac bao bi de tai su dung.', fact: 'Chai thuy tinh co the dung lai va tai che nhieu lan.' },
  { id: 8, group: 'Nhua & rac', title: 'Phan loai rac truoc khi bo', description: 'Rua sach lon, chai, hop giay truoc khi bo vao nhom tai che.', fact: 'Rac tai che sach co gia tri tai che cao hon nhieu.' },
  { id: 9, group: 'Dien & nang luong', title: 'Tat dien khi ra khoi phong', description: 'Tap tat den, quat, dieu hoa khi roi phong.', fact: 'Chi can dung ky luat nho cung co the tiet kiem ro hoa don dien.' },
  { id: 10, group: 'Dien & nang luong', title: 'Dung den LED', description: 'Uu tien den LED cho cac phong su dung nhieu gio.', fact: 'Den LED tiet kiem dien hon va co tuoi tho cao hon bong thuong.' },
  { id: 11, group: 'Dien & nang luong', title: 'Rut phich cam thiet bi cho', description: 'Rut sac, TV, lo vi song neu khong dung trong thoi gian dai.', fact: 'Che do cho van tieu ton mot phan dien nang moi ngay.' },
  { id: 12, group: 'Dien & nang luong', title: 'Tat dieu hoa som hon', description: 'Tat dieu hoa truoc khi roi phong 20-30 phut khi thoi tiet khong qua nong.', fact: 'Phong van giu lanh va giam tieu thu dien.' },
  { id: 13, group: 'Dien & nang luong', title: 'Phoi quan ao thay may say', description: 'Tan dung nang va gio tu nhien de phoi quan ao.', fact: 'May say la mot trong nhung thiet bi ton dien nhat trong nha.' },
  { id: 14, group: 'Dien & nang luong', title: 'Sac dung luc', description: 'Khong de thiet bi cam sac qua lau sau khi day pin.', fact: 'Sac hop ly giup bao ve pin va tiet kiem dien.' },
  { id: 15, group: 'Dien & nang luong', title: 'Tat router khi ngu', description: 'Neu phu hop, tat modem/router ban dem.', fact: 'Tiet kiem them mot chut dien moi ngay van co y nghia ve lau dai.' },
  { id: 16, group: 'Dien & nang luong', title: 'Nau vua du', description: 'Canh luong gao, nuoc, thuc pham vua du khi nau an.', fact: 'Nau thua khong chi ton dien ma con de gay lang phi thuc pham.' },
  { id: 17, group: 'Nuoc', title: 'Tat voi khi danh rang', description: 'Mo nuoc khi can thay vi de chay lien tuc.', fact: 'Thoi quen nay co the tiet kiem hang nghin lit nuoc moi nam.' },
  { id: 18, group: 'Nuoc', title: 'Sua voi nuoc nho giot', description: 'Xu ly ngay voi nuoc ro ri trong bep va nha tam.', fact: 'Roi nuoc nho co the lang phi rat nhieu nuoc moi ngay.' },
  { id: 19, group: 'Nuoc', title: 'Dung lai nuoc rua rau', description: 'Hung nuoc rua rau de tuoi cay hoac rua san.', fact: 'Nuoc da dung mot lan van co the phuc vu muc dich phu hop.' },
  { id: 20, group: 'Nuoc', title: 'Tam voi hoa sen', description: 'Uu tien tam voi thay vi ngam bon lau.', fact: 'Tam voi tiet kiem nuoc hon ro ret neu ban tam nhanh va hop ly.' },
  { id: 21, group: 'Thuc pham', title: 'An rau cu theo mua', description: 'Mua rau cu dang vao mua tai dia phuong.', fact: 'Gia hop ly hon, it bao bi va it phat thai van chuyen hon.' },
  { id: 22, group: 'Thuc pham', title: 'Nau luong vua du', description: 'Len thuc don va khau phan hop ly de giam do an thua.', fact: 'Thuc pham bo di co the tao khi nha kinh khi xu ly trong bai rac.' },
  { id: 23, group: 'Thuc pham', title: 'Uong tai cho bang ly dung lai', description: 'Khi co the, chon ly thuy tinh, ly su thay ly nhua dung 1 lan.', fact: 'Moi lan tu choi ly nhua la mot lan giam rac thuc te.' },
  { id: 24, group: 'Thuc pham', title: 'Mua o cho dia phuong', description: 'Mua nong san o cho, cua hang gan nha neu phu hop.', fact: 'Thuong co it lop bao bi trung gian hon he thong dong goi lon.' },
  { id: 25, group: 'Thuc pham', title: 'Giam 1 bua thit do moi tuan', description: 'Thu thay bang dau, nam, ca hoac mon chay de can bang khau phan.', fact: 'Giam thit do la mot thay doi co tac dong lon den dau chan carbon.' },
  { id: 26, group: 'Thuc pham', title: 'Mang hop khi mua do an', description: 'Neu quan cho phep, mang hop hoac ly rieng khi mua mang ve.', fact: 'Rat huu ich neu ban hay mua do an ngoai.' },
  { id: 27, group: 'Mua sam', title: 'Sua do truoc khi mua moi', description: 'Kiem tra xem co the sua, thay linh kien hay bao duong khong.', fact: 'Keo dai tuoi tho san pham la cach giam rac hieu qua.' },
  { id: 28, group: 'Mua sam', title: 'Thu hang secondhand', description: 'Can nhac do cu con tot cho quan ao, sach, do gia dung.', fact: 'Mua lai giup giam nhu cau san xuat moi.' },
  { id: 29, group: 'Mua sam', title: 'Tang do cu con dung duoc', description: 'Ban, tang, hoac dang nhom dia phuong cho nguoi can.', fact: 'Do vat tiep tuc duoc su dung thay vi tro thanh rac.' },
  { id: 30, group: 'Mua sam', title: 'Uu tien bao bi toi gian', description: 'Chon san pham it lop dong goi va de phan loai.', fact: 'Moi lop bao bi du thua deu lam tang luong rac sau mua sam.' },
  { id: 31, group: 'Mua sam', title: 'Han che in tai lieu', description: 'Doc file tren may, chi in khi that su can thiet.', fact: 'Tiet kiem giay, muc in va ca nang luong van hanh thiet bi.' },
  { id: 32, group: 'Mua sam', title: 'Dung khan vai', description: 'Thu thay khan giay bang khan vai cho viec lau tay, lau ban.', fact: 'Khan vai dung lai duoc rat nhieu lan neu giat sach deu.' },
  { id: 33, group: 'Di lai', title: 'Di bo cu ly ngan', description: 'Neu duong gan va an toan, di bo thay xe may.', fact: 'Khong phat thai va tot cho suc khoe moi ngay.' },
  { id: 34, group: 'Di lai', title: 'Di xe dap trong khu vuc gan', description: 'Tan dung duong bang, quang duong ngan de di xe dap.', fact: 'Rat phu hop voi cac lo trinh 1-5 km.' },
  { id: 35, group: 'Di lai', title: 'Tat may khi dung lau', description: 'Tat dong co neu dung den do qua lau hoac cho ai do trong thoi gian dai.', fact: 'Giam ton xang va khoi thai tai cho.' },
  { id: 36, group: 'Trong trot', title: 'Trong rau nho tai nha', description: 'Bat dau tu rau thom, hanh la, hung que trong chau nho.', fact: 'De cham va tao dong luc song xanh moi ngay.' },
  { id: 37, group: 'Trong trot', title: 'Lam vuon mini o ban cong', description: 'Tan dung chau cu, khay cu de gieo trong.', fact: 'Khong can dien tich lon de bat dau trong trot.' },
  { id: 38, group: 'Trong trot', title: 'Thu u phan compost', description: 'Vo trung, vo trai cay, ba ca phe deu co the dung cho compost.', fact: 'Giam luong rac huu co phai bo di moi ngay.' },
  { id: 39, group: 'Trong trot', title: 'Them cay trong nha', description: 'Dat vai chau cay phu hop anh sang va thong gio trong khong gian song.', fact: 'Khong gian xanh nho giup nha de chiu va co cam hung hon.' },
  { id: 40, group: 'Rac nguy hai', title: 'Thu gom pin rieng', description: 'De pin cu vao mot hop rieng, khong bo chung voi rac thuong.', fact: 'Pin chua chat co the gay o nhiem dat va nuoc neu xu ly sai.' },
  { id: 41, group: 'Rac nguy hai', title: 'Tra binh gas rong cho dai ly', description: 'Khong tu thao van, khong dap binh, khong bo cung rac thuong.', fact: 'Binh gas can duoc xu ly boi don vi chuyen trach.' },
  { id: 42, group: 'Rac nguy hai', title: 'Mang thuoc het han den diem thu gom', description: 'Khong bo thuoc vao bon cau hoac thung rac chung.', fact: 'Hoa chat tu duoc pham co the anh huong den nguon nuoc.' },
  { id: 43, group: 'Rac nguy hai', title: 'Son, dung moi can xu ly rieng', description: 'Dung diem thu gom rac nguy hai neu co.', fact: 'Do day la nhom vat lieu de gay o nhiem cao neu do bo tuy tien.' },
  { id: 44, group: 'Dien tu', title: 'Mang do dien tu cu den cua hang thu hoi', description: 'Hoi cac cua hang dien may, dien thoai ve chuong trinh thu hoi.', fact: 'Nhieu noi da co chuong trinh doi cu lay moi hoac thu hoi mien phi.' },
  { id: 45, group: 'Dien tu', title: 'Xoa email rac dinh ky', description: 'Doi dep hop thu, huy dang ky khong can thiet.', fact: 'Ha tang so hoa cung tieu thu dien nang, du nho nhung co that.' },
  { id: 46, group: 'Dien tu', title: 'Giam do sang man hinh', description: 'Dat do sang vua du dung khi lam viec, hoc tap.', fact: 'Tiet kiem pin va giam nong may trong ngay.' },
  { id: 47, group: 'Cong dong', title: 'Bao cao diem xa rac trai phep', description: 'Neu thay diem o nhiem, chup anh va gui bao cao qua EcoSort.', fact: 'Bao cao som giup cong dong xu ly nhanh va ngan tai dien.' },
  { id: 48, group: 'Cong dong', title: 'Tham gia nhom don rac cuoi tuan', description: 'Tham gia cac nhom xanh dia phuong neu co thoi gian.', fact: 'Hoat dong cong dong giup thay doi nhan thuc rat nhanh.' },
  { id: 49, group: 'Cong dong', title: 'Chia se kien thuc phan loai rac', description: 'Huong dan nguoi than, ban be nhung quy tac don gian de lam theo.', fact: 'Thoi quen tot lan toa nhanh nhat qua nguoi than quanh ban.' },
  { id: 50, group: 'Cong dong', title: 'Khuyen khich hang xom cung lam', description: 'Bat dau tu to dan pho, lop hoc, co quan cua ban.', fact: 'Mot nguoi doi thay co the lan ra ca nhom nho rat hieu qua.' },
];

export function getTipOfTheDay(date = new Date()): GreenTip {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  const dayOfYear = Math.floor(diff / 86400000);
  return GREEN_TIPS[(dayOfYear - 1) % GREEN_TIPS.length];
}
