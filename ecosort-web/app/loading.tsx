import React from 'react';

export default function Loading() {
  return (
    <div className="flex min-h-[50vh] flex-col items-center justify-center">
      <div className="relative flex h-16 w-16 items-center justify-center">
        <div className="absolute h-full w-full animate-[spin_2s_linear_infinite] rounded-full border-4 border-gray-200 border-t-green-500"></div>
        <div className="absolute h-10 w-10 animate-[spin_1.5s_linear_infinite_reverse] rounded-full border-4 border-transparent border-t-green-400"></div>
        <div className="h-4 w-4 rounded-full bg-green-500"></div>
      </div>
      <p className="mt-4 animate-pulse text-sm font-medium text-gray-500">Đang tải...</p>
    </div>
  );
}
