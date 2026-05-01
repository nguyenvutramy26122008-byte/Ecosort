import Link from 'next/link';
import { WasteType } from '@/constants/wasteCategories';

interface WasteTypeCardProps {
  waste: WasteType;
}

export default function WasteTypeCard({ waste }: WasteTypeCardProps) {
  return (
    <Link
      href={`/waste-types/${waste.id}`}
      aria-label={`Xem chi tiết: ${waste.name} - ${waste.shortDescription}`}
      className="bg-white rounded-2xl border border-gray-100 shadow-sm active:scale-[0.97] transition-all duration-200 flex items-center gap-3.5 p-4 hover:shadow-md"
    >
      {/* Icon circle with colored background */}
      <div
        className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0"
        style={{ backgroundColor: waste.color + '20' }}
      >
        <span className="text-2xl" aria-hidden="true">{waste.icon}</span>
      </div>

      {/* Text content */}
      <div className="flex-1 min-w-0">
        <h3 className="font-bold text-[15px] mb-0.5" style={{ color: waste.color }}>
          {waste.name}
        </h3>
        <p className="text-xs text-gray-500 line-clamp-2 leading-relaxed">
          {waste.shortDescription}
        </p>
      </div>

      {/* Color dot + Arrow */}
      <div className="flex items-center gap-1.5 flex-shrink-0">
        <div className="w-2 h-2 rounded-full" style={{ backgroundColor: waste.color }} />
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#CBD5E1" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <polyline points="9 18 15 12 9 6" />
        </svg>
      </div>
    </Link>
  );
}
