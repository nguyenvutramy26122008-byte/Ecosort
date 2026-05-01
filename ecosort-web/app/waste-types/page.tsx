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
            Tìm hiểu 7 loại rác thải và cách xử lý đúng cách
          </p>
        </div>

        <div className="flex flex-wrap justify-between">
          {wasteCategories.map((waste) => (
            <WasteTypeCard key={waste.id} waste={waste} />
          ))}
        </div>

        <div className="mt-4 bg-white border border-gray-200 rounded-xl p-5 items-center">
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
