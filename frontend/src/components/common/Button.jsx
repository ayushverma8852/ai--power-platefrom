import React from 'react';

const variantClasses = {
  primary:
    'bg-[#202A44] hover:bg-[#161d31] text-[#EFE3CE] border border-transparent shadow-sm focus-visible:ring-[#202A44]',
  navy:
    'bg-[#202A44] hover:bg-[#161d31] text-[#EFE3CE] border border-transparent shadow-sm focus-visible:ring-[#202A44]',
  secondary:
    'bg-white hover:bg-[#FAF5EB] text-[#202A44] border border-[#202A44]/20 focus-visible:ring-[#202A44]',
  outline:
    'bg-transparent hover:bg-[#202A44] text-[#202A44] hover:text-[#EFE3CE] border border-[#202A44]/30 focus-visible:ring-[#202A44]',
  ghost:
    'bg-transparent hover:bg-[#202A44]/10 text-[#202A44] border border-transparent focus-visible:ring-[#202A44]/40',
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
