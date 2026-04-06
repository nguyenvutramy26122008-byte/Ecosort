import { WasteAnalysisResult } from '@/services/geminiService';
import { WASTE_COLORS, BIN_COLORS, WasteCategory } from '@/constants/wasteCategories';
import Badge from '@/components/ui/Badge';
import MiniImpactCard from '@/components/scan/MiniImpactCard';

interface WasteResultCardProps {
  result: WasteAnalysisResult;
  imageUri: string;
}

const categoryLabels: Record<WasteCategory, string> = {
  recyclable: 'Rác tái chế',
  organic: 'Rác hữu cơ',
  general: 'Rác thông thường',
  hazardous: 'Rác nguy hại',
  electronic: 'Rác điện tử',
  bulky: 'Rác cồng kềnh',
};

export default function WasteResultCard({ result, imageUri }: WasteResultCardProps) {
  const categoryColor = result.category ? WASTE_COLORS[result.category] : '#6B7280';
  const binColor = result.category ? BIN_COLORS[result.category] : 'không xác định';

  return (
    <div className="flex-1 overflow-y-auto pb-24">
      {/* Header Image */}
      <div className="relative">
        <img src={imageUri} alt={`Scanned waste image: ${result.waste_type || 'unknown'}`} className="w-full h-48 object-cover" loading="lazy" />
        <div className="absolute bottom-3 right-3">
          <Badge
            text={result.category ? categoryLabels[result.category] : 'Không xác định'}
            color={categoryColor}
          />
        </div>
      </div>

      {/* Title Section */}
      <div className="px-4 py-4">
        <h2 className="text-2xl font-bold text-gray-800 mb-3">
          {result.waste_type || 'Không xác định'}
        </h2>
        {/* Confidence */}
        <div className="mb-4">
          <div
            className="h-2 bg-gray-200 rounded-full overflow-hidden"
            role="progressbar"
            aria-valuenow={result.confidence || 0}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`Độ tin cậy: ${result.confidence || 0}%`}
          >
            <div
              className="h-full rounded-full transition-all"
              style={{ width: `${result.confidence || 0}%`, backgroundColor: categoryColor }}
            />
          </div>
          <p className="text-xs text-gray-600 mt-1">{result.confidence || 0}% độ tin cậy</p>
        </div>
      </div>

      {/* Bin Instruction */}
      <div className="mx-4 bg-gray-50 rounded-xl p-4 mb-4">
        <div className="flex items-center gap-3 mb-2">
          <span className="text-2xl">🗑️</span>
          <span className="font-bold" style={{ color: categoryColor }}>
            Thùng {binColor}
          </span>
        </div>
        <p className="text-sm text-gray-600">{result.bin_instruction || ''}</p>
      </div>

      {/* Green Impact */}
      <MiniImpactCard />

      {/* Handling Steps */}
      <div className="mx-4 bg-white border border-gray-200 rounded-xl p-4 mb-4">
        <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
          <span className="text-green-500">✓</span> Cách xử lý
        </h3>
        {result.handling_steps?.map((step, index) => (
          <div key={index} className="flex items-start gap-3 mb-3 last:mb-0">
            <div
              className="w-6 h-6 rounded-full flex items-center justify-center flex-shrink-0 text-white text-xs font-bold"
              style={{ backgroundColor: categoryColor }}
            >
              {index + 1}
            </div>
            <p className="text-sm text-gray-600 leading-relaxed">{step}</p>
          </div>
        ))}
      </div>

      {/* Recycle Tips */}
      {result.recycle_tips && (
        <div className="mx-4 bg-green-50 border border-green-200 rounded-xl p-4 mb-4">
          <h3 className="font-bold text-green-700 mb-2 flex items-center gap-2">
            <span>♻️</span> Mẹo tái chế
          </h3>
          <p className="text-sm text-green-800 leading-relaxed">{result.recycle_tips}</p>
        </div>
      )}

      {/* Environmental Impact */}
      {result.environmental_impact && (
        <div className="mx-4 bg-amber-50 border border-amber-200 rounded-xl p-4 mb-4">
          <h3 className="font-bold text-amber-700 mb-2 flex items-center gap-2">
            <span>🌍</span> Tác động môi trường
          </h3>
          <p className="text-sm text-amber-800 leading-relaxed">{result.environmental_impact}</p>
        </div>
      )}

      {/* Examples */}
      {result.examples && result.examples.length > 0 && (
        <div className="mx-4 bg-white border border-gray-200 rounded-xl p-4 mb-4">
          <h3 className="font-bold text-gray-800 mb-3 flex items-center gap-2">
            <span className="text-blue-500">📋</span> Ví dụ
          </h3>
          <ul className="space-y-2">
            {result.examples.map((example, index) => (
              <li key={index} className="flex items-start gap-2">
                <span className="text-gray-400">•</span>
                <span className="text-sm text-gray-600">{example}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
