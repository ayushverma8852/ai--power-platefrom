import React from 'react';

const iconStyles = {
  navy: 'bg-[#EFE3CE]/70 text-[#202A44]',
  blue: 'bg-blue-50 text-blue-700',
  emerald: 'bg-emerald-50 text-emerald-700',
  amber: 'bg-amber-50 text-amber-700',
  slate: 'bg-slate-100 text-slate-700',
};

export default function StatCard({
  title,
  value,
  subtitle,
  icon: Icon,
  color = 'blue',
  className = '',
}) {
  return (
    <div
      className={`bg-white/95 rounded-3xl border border-[#202A44]/[0.08] shadow-[0_10px_28px_-16px_rgba(32,42,68,0.14)] p-5 flex flex-col justify-between transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-[#202A44]/25 hover:shadow-[0_18px_38px_-16px_rgba(32,42,68,0.24)] ${className}`}
    >
      <div className="flex items-center justify-between gap-3">
        <span className="text-xs font-medium text-slate-500">{title}</span>
        {Icon && (
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
              iconStyles[color] || iconStyles.blue
            }`}
          >
            <Icon className="w-4 h-4" />
          </div>
        )}
      </div>

      <div className="mt-3">
        <div className="text-2xl font-bold tracking-tight text-[#202A44] tabular-nums">
          {value}
        </div>
        {subtitle && (
          <p className="mt-1 text-xs text-slate-500 leading-snug">{subtitle}</p>
        )}
      </div>
    </div>
  );
}
