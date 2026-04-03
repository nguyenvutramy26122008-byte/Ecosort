import Link from 'next/link';
import { WasteType } from '@/constants/wasteCategories';

interface WasteTypeCardProps {
  waste: WasteType;
}

export default function WasteTypeCard({ waste }: WasteTypeCardProps) {
  return (
    <Link
      href={`/waste-types/${waste.id}`}
      className="w-[48%] rounded-2xl p-4 mb-4 shadow-md active:scale-98 transition-transform flex flex-col min-h-[160px]"
      style={{ backgroundColor: waste.color }}
    >
      <span className="text-4xl mb-2">{waste.icon}</span>
      <h3 className="text-white font-bold text-base mb-1">{waste.name}</h3>
      <p className="text-white/90 text-xs leading-relaxed line-clamp-2">
        {waste.shortDescription}
      </p>
    </Link>
  );
}
