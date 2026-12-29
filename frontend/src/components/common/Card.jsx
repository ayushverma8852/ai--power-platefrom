import React from 'react';

export default function Card({
  children,
  className = '',
  title,
  subtitle,
  action,
  headerClassName = '',
  bodyClassName = '',
  hoverEffect = true,
  ...props
}) {
  return (
    <div
      className={`relative bg-white/95 rounded-3xl border border-[#202A44]/[0.08] shadow-[0_10px_30px_-16px_rgba(32,42,68,0.14)] focus-within:z-30 ${
        hoverEffect
          ? 'transition-all duration-200 ease-out hover:z-20 hover:-translate-y-0.5 hover:border-[#202A44]/25 hover:shadow-[0_18px_38px_-16px_rgba(32,42,68,0.24)]'
          : ''
      } ${className}`}
      {...props}
    >
      {(title || subtitle || action) && (
        <div
          className={`flex items-start justify-between gap-4 px-5 py-4 border-b border-slate-100 ${headerClassName}`}
        >
          <div className="min-w-0">
            {title && (
              <h3 className="text-sm sm:text-base font-semibold text-[#202A44] tracking-tight">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="mt-0.5 text-xs text-slate-500 font-normal">
                {subtitle}
              </p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className={`p-5 ${bodyClassName}`}>{children}</div>
    </div>
  );
}
