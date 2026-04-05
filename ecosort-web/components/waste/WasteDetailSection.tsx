interface WasteDetailSectionProps {
  title: string;
  icon?: string;
  variant?: 'default' | 'warning' | 'success';
  children: React.ReactNode;
}

export default function WasteDetailSection({
  title,
  icon,
  variant = 'default',
  children,
}: WasteDetailSectionProps) {
  const getVariantStyles = () => {
    switch (variant) {
      case 'warning':
        return 'bg-amber-50 border-amber-200';
      case 'success':
        return 'bg-green-50 border-green-200';
      default:
        return 'bg-white border-gray-200';
    }
  };

  const getTitleColor = () => {
    switch (variant) {
      case 'warning':
        return 'text-amber-800';
      case 'success':
        return 'text-green-800';
      default:
        return 'text-gray-800';
    }
  };

  return (
    <div className={`rounded-xl p-4 mb-4 border ${getVariantStyles()}`}>
      <h3 className={`font-bold mb-3 flex items-center gap-2 ${getTitleColor()}`}>
        {icon && <span>{icon}</span>}
        {title}
      </h3>
      <div className="text-gray-600">{children}</div>
    </div>
  );
}
