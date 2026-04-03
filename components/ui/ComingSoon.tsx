interface ComingSoonProps {
  icon: string;
  title: string;
  description: string;
}

export default function ComingSoon({ icon, title, description }: ComingSoonProps) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center px-10 bg-green-50">
      <div className="w-40 h-40 rounded-full bg-white shadow-lg flex items-center justify-center mb-8">
        <span className="text-6xl">{icon}</span>
      </div>
      <h2 className="text-2xl font-bold text-gray-800 mb-2">{title}</h2>
      <p className="text-green-500 font-semibold mb-2">Tính năng đang phát triển 🚀</p>
      <p className="text-sm text-gray-500 text-center leading-relaxed">{description}</p>
    </div>
  );
}
