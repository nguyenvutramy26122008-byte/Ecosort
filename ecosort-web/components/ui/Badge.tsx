interface BadgeProps {
  text: string;
  color?: string;
  textColor?: string;
}

export default function Badge({ text, color = '#3B82F6', textColor = '#FFFFFF' }: BadgeProps) {
  return (
    <span
      className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-bold"
      style={{ backgroundColor: color, color: textColor }}
    >
      {text}
    </span>
  );
}
