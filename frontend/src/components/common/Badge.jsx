import React from 'react';

const variantStyles = {
  brand: 'bg-blue-50 text-blue-800 border-blue-200',
  navy: 'bg-slate-900 text-white border-slate-900',
  emerald: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  success: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  amber: 'bg-amber-50 text-amber-800 border-amber-200',
  warning: 'bg-amber-50 text-amber-800 border-amber-200',
  rose: 'bg-rose-50 text-rose-800 border-rose-200',
  danger: 'bg-rose-50 text-rose-800 border-rose-200',
  slate: 'bg-slate-100 text-slate-700 border-slate-200',
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
};

const sizeStyles = {
  sm: 'text-[11px] px-2 py-0.5',
  md: 'text-xs px-2.5 py-0.5',
  lg: 'text-xs px-3 py-1',
};

export default function Badge({
  children,
  variant = 'brand',
  size = 'md',
  dot = false,
  className = '',
}) {
  const chosenVariant = variantStyles[variant] || variantStyles.brand;
  const chosenSize = sizeStyles[size] || sizeStyles.md;

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-md border ${chosenVariant} ${chosenSize} ${className}`}
    >
      {dot && <span className="w-1.5 h-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}
