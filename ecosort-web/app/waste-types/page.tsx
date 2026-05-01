import TopBar from '@/components/layout/TopBar';
import WasteTypeCard from '@/components/waste/WasteTypeCard';
import { wasteCategories } from '@/constants/wasteCategories';

export default function WasteTypesPage() {
  return (
    <>
      <TopBar title="Loại rác" />
      <div className="flex-1 overflow-y-auto p-4 pb-20">
        <div className="mb-5">
          <h2 className="text-xl font-bold text-gray-800 mb-1">Phân loại rác thải</h2>
          <p className="text-sm text-gray-500 leading-relaxed">
            6 loại rác thải theo tiêu chuẩn quốc tế và cách xử lý đúng cách
          </p>
        </div>

        {/* Grid layout with 2 columns, fixed gap */}
        <div className="grid grid-cols-2 gap-3 sm:gap-4">
          {wasteCategories.map((waste) => (
            <WasteTypeCard key={waste.id} waste={waste} />
          ))}
        </div>

        {/* Bulky note */}
        <div className="mt-5 bg-purple-50 border border-purple-100 rounded-2xl p-4 flex items-start gap-3">
          <div className="text-2xl mt-0.5">📦</div>
          <div className="flex-1">
            <h3 className="font-bold text-purple-800 text-base mb-1">Về rác cồng kềnh</h3>
            <p className="text-sm text-purple-700 leading-relaxed">
              Vật phẩm lớn (bàn ghế, tủ, sofa...) sẽ được đánh dấu badge{' '}
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-purple-200 text-purple-900 text-[11px] font-bold">
                📦 Cồng kềnh
              </span>{' '}
              khi quét — không phải loại rác riêng biệt.
            </p>
          </div>
        </div>

        {/* Tip */}
        <div className="mt-4 bg-white border border-gray-200 rounded-2xl p-5 text-center shadow-sm">
          <div className="text-3xl mb-2">💡</div>
          <h3 className="font-bold text-gray-800 text-base mb-1.5">Mẹo phân loại</h3>
          <p className="text-sm text-gray-500 leading-relaxed">
            Bấm vào mỗi loại rác để xem chi tiết cách nhận biết,
            xử lý đúng cách và lỗi thường gặp cần tránh.
          </p>
        </div>
      </div>
    </>
  );
}
