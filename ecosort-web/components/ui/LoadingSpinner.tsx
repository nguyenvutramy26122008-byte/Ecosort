interface LoadingSpinnerProps {
  text?: string;
  subtext?: string;
}

export default function LoadingSpinner({ text = 'Đang phân tích...', subtext = 'AI đang nhận diện rác thải' }: LoadingSpinnerProps) {
  return (
    <div className="flex-1 flex flex-col items-center justify-center bg-green-50">
      <div className="relative w-20 h-20 mb-6">
        <div className="absolute inset-0 border-4 border-green-200 rounded-full"></div>
        <div className="absolute inset-0 border-4 border-green-500 rounded-full border-t-transparent animate-spin"></div>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-3xl">🔍</span>
        </div>
      </div>
      <h3 className="text-xl font-bold text-gray-800 mb-2">{text}</h3>
      <p className="text-sm text-gray-500">{subtext}</p>
    </div>
  );
}
