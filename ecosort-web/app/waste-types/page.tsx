import TopBar from '@/components/layout/TopBar';
import WasteTypeCard from '@/components/waste/WasteTypeCard';
import { wasteCategories } from '@/constants/wasteCategories';

export default function WasteTypesPage() {
  return (
    <>
      <TopBar title="Loại rác" />
      <div className="flex-1 overflow-y-auto p-4 pb-20">
        <div className="mb-4">
          <h2 className="text-lg font-bold text-gray-800 mb-1">Phân loại rác thải</h2>
          <p className="text-sm text-gray-500">
            Tìm hiểu 6 loại rác thải và cách xử lý đúng cách
          </p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {wasteCategories.map((waste) => (
            <WasteTypeCard key={waste.id} waste={waste} />
          ))}
        </div>

        {/* Bulky note */}
        <div className="mt-4 bg-purple-50 border border-purple-200 rounded-xl p-4 flex items-start gap-3">
          <span className="text-2xl">📦</span>
          <div>
            <h3 className="font-bold text-purple-800 text-sm mb-1">Về rác cồng kềnh</h3>
            <p className="text-xs text-purple-700 leading-relaxed">
              Vật phẩm cồng kềnh (bàn ghế, tủ, sofa...) sẽ được đánh dấu với badge 
              <span className="inline-flex items-center gap-0.5 mx-1 px-1.5 py-0.5 rounded-full bg-purple-200 text-purple-800 text-[10px] font-medium">📦 Cồng kềnh</span>
              khi quét, không phải loại rác riêng biệt.
            </p>
          </div>
        </div>

        <div className="mt-3 bg-white border border-gray-200 rounded-xl p-5 items-center">
          <span className="text-3xl mb-3 block">💡</span>
          <h3 className="font-bold text-gray-800 mb-2 text-center">Mẹo phân loại</h3>
          <p className="text-sm text-gray-500 text-center leading-relaxed">
            Bấm vào mỗi loại rác để xem thông tin chi tiết về cách nhận biết,
            xử lý đúng cách và các lỗi thường gặp cần tránh.
          </p>
        </div>
      </div>
    </>
  );
}
