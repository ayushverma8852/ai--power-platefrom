import React from 'react';

export default function LoadingSpinner({
  label = 'Loading...',
  fullScreen = false,
  className = '',
}) {
  const content = (
    <div className={`flex flex-col items-center justify-center text-center gap-3 ${className}`}>
      <div
        role="status"
        aria-label={label}
        className="w-8 h-8 rounded-full border-4 border-blue-700 border-t-transparent animate-spin"
      />
      {label && <p className="text-xs sm:text-sm font-medium text-slate-600">{label}</p>}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F4F6F9]">
        {content}
      </div>
    );
  }

  return content;
}
