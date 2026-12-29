import React from 'react';

const colorThemes = {
  brand: 'bg-[#202A44]',
  indigo: 'bg-[#202A44]',
  navy: 'bg-[#202A44]',
  emerald: 'bg-emerald-600',
  amber: 'bg-amber-600',
  rose: 'bg-rose-600',
};

export default function ProgressBar({
  value = 0,
  max = 100,
  label,
  valueText,
  color = 'brand',
  size = 'md',
  className = '',
  showLabel = true,
}) {
  const safeMax = max > 0 ? max : 100;
  const percentage = Math.min(100, Math.max(0, Math.round((value / safeMax) * 100)));

  const heightClasses = {
    sm: 'h-1.5',
    md: 'h-2',
    lg: 'h-2.5',
  };

  return (
    <div className={`w-full ${className}`}>
      {showLabel && (label || valueText) && (
        <div className="flex items-center justify-between text-xs mb-1.5 font-medium text-slate-700">
          <span>{label}</span>
          <span className="text-slate-500 tabular-nums">{valueText || `${percentage}%`}</span>
        </div>
      )}
      <div
        className={`w-full bg-slate-100 rounded-full overflow-hidden ${
          heightClasses[size] || heightClasses.md
        }`}
      >
        <div
          className={`h-full rounded-full transition-all duration-300 ease-out ${
            colorThemes[color] || colorThemes.brand
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
