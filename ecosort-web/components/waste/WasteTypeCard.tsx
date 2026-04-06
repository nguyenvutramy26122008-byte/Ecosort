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
      className="w-[48%] rounded-2xl p-4 mb-4 shadow-md active:scale-[0.98] transition-transform flex flex-col min-h-[160px]"
      style={{ backgroundColor: waste.color }}
    >
      <span className="text-4xl mb-2" aria-hidden="true">{waste.icon}</span>
      <h3 className="text-white font-bold text-base mb-1" style={{ textShadow: '0 1px 3px rgba(0,0,0,0.3)' }}>{waste.name}</h3>
      <p className="text-white text-sm leading-relaxed line-clamp-2" style={{ textShadow: '0 1px 2px rgba(0,0,0,0.2)' }}>
        {waste.shortDescription}
      </p>
    </Link>
  );
}
