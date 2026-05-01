import { WasteAnalysisResult } from '@/services/geminiService';
import { WASTE_COLORS, BIN_COLORS, WasteCategory } from '@/constants/wasteCategories';
import Badge from '@/components/ui/Badge';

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
  medical: 'Rác y tế',
};

export default function WasteResultCard({ result, imageUri }: WasteResultCardProps) {
  const categoryColor = result.category ? WASTE_COLORS[result.category] : '#6B7280';
  const binColor = result.category ? BIN_COLORS[result.category] : 'không xác định';

  return (
    <div>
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
    </div>
  );
}
