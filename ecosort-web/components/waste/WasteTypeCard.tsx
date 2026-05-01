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
      className="w-full rounded-2xl p-4 shadow-md active:scale-[0.98] transition-transform flex flex-col justify-between min-h-[150px]"
      style={{ backgroundColor: waste.color }}
    >
      <div className="mb-2">
        <span className="text-4xl block" aria-hidden="true">{waste.icon}</span>
      </div>
      
      <div>
        <h3 className="text-white font-bold text-lg mb-1 leading-tight" style={{ textShadow: '0 1px 3px rgba(0,0,0,0.2)' }}>
          {waste.name}
        </h3>
        <p className="text-white/90 text-sm leading-snug line-clamp-2 opacity-95">
          {waste.shortDescription}
        </p>
      </div>
    </Link>
  );
}
