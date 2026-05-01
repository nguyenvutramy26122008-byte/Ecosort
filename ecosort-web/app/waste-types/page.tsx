import TopBar from '@/components/layout/TopBar';
import WasteTypeCard from '@/components/waste/WasteTypeCard';
import { wasteCategories } from '@/constants/wasteCategories';

export default function WasteTypesPage() {
  return (
    <>
      <TopBar title="Loại rác" />
      <div className="flex-1 overflow-y-auto pb-20">
        {/* Hero header */}
        <div className="bg-gradient-to-br from-emerald-500 to-teal-600 px-5 pt-5 pb-8">
          <h2 className="text-xl font-bold text-white mb-1">Phân loại rác thải</h2>
          <p className="text-sm text-emerald-100 leading-relaxed">
            6 loại rác thải theo tiêu chuẩn quốc tế và cách xử lý đúng cách
          </p>
        </div>

        {/* Cards list - overlap hero */}
        <div className="px-4 -mt-4 space-y-2.5">
          {wasteCategories.map((waste) => (
            <WasteTypeCard key={waste.id} waste={waste} />
          ))}
        </div>

        {/* Bulky note */}
        <div className="mx-4 mt-4 bg-gradient-to-r from-purple-50 to-violet-50 border border-purple-100 rounded-2xl p-4 flex items-start gap-3">
          <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center flex-shrink-0">
            <span className="text-xl">📦</span>
          </div>
          <div className="flex-1">
            <h3 className="font-bold text-purple-800 text-sm mb-1">Về rác cồng kềnh</h3>
            <p className="text-xs text-purple-600 leading-relaxed">
              Vật phẩm lớn (bàn ghế, tủ, sofa...) sẽ được đánh dấu badge{' '}
              <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full bg-purple-200 text-purple-800 text-[10px] font-semibold">
                📦 Cồng kềnh
              </span>{' '}
              khi quét — không phải loại rác riêng biệt.
            </p>
          </div>
        </div>

        {/* Tip */}
        <div className="mx-4 mt-3 mb-4 bg-white border border-gray-100 rounded-2xl p-5 text-center shadow-sm">
          <div className="w-12 h-12 bg-amber-50 rounded-full flex items-center justify-center mx-auto mb-3">
            <span className="text-2xl">💡</span>
          </div>
          <h3 className="font-bold text-gray-800 text-sm mb-1.5">Mẹo phân loại</h3>
          <p className="text-xs text-gray-500 leading-relaxed">
            Bấm vào mỗi loại rác để xem chi tiết cách nhận biết,
            xử lý đúng cách và lỗi thường gặp cần tránh.
          </p>
        </div>
      </div>
    </>
  );
}
