import React from 'react';

const variantClasses = {
  primary:
    'bg-blue-700 hover:bg-blue-800 text-white border border-transparent focus-visible:ring-blue-600',
  navy:
    'bg-slate-900 hover:bg-slate-800 text-white border border-transparent focus-visible:ring-slate-700',
  secondary:
    'bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 focus-visible:ring-blue-600',
  outline:
    'bg-transparent hover:bg-blue-50 text-blue-700 border border-blue-300 focus-visible:ring-blue-600',
  ghost:
    'bg-transparent hover:bg-slate-100 text-slate-600 border border-transparent focus-visible:ring-slate-400',
  danger:
    'bg-rose-700 hover:bg-rose-800 text-white border border-transparent focus-visible:ring-rose-600',
  success:
    'bg-emerald-700 hover:bg-emerald-800 text-white border border-transparent focus-visible:ring-emerald-600',
};

const sizeClasses = {
  sm: 'text-xs px-3 py-1.5 rounded-lg gap-1.5',
  md: 'text-sm px-4 py-2 rounded-lg gap-2',
  lg: 'text-sm px-5 py-2.5 rounded-lg gap-2 font-semibold',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  icon: Icon,
  iconRight: IconRight,
  disabled = false,
  loading = false,
  className = '',
  onClick,
  type = 'button',
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      onClick={onClick}
      className={`inline-flex items-center justify-center whitespace-nowrap font-medium transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed select-none cursor-pointer ${
        variantClasses[variant] || variantClasses.primary
      } ${sizeClasses[size] || sizeClasses.md} ${className}`}
      {...props}
    >
      {loading ? (
        <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
      ) : Icon ? (
        <Icon className="w-4 h-4 shrink-0" />
      ) : null}
      <span>{children}</span>
      {IconRight && !loading && <IconRight className="w-4 h-4 shrink-0" />}
    </button>
  );
}
