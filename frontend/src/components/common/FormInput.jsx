import React from 'react';

export default function FormInput({
  label,
  id,
  icon: Icon,
  rightElement,
  error,
  hint,
  className = '',
  inputClassName = '',
  ...props
}) {
  const inputId = id || props.name;
  const paddingLeft = Icon ? 'pl-9' : 'pl-3';
  const paddingRight = rightElement ? 'pr-10' : 'pr-3';

  return (
    <div className={className}>
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-semibold text-[#202A44]/85 mb-1.5"
        >
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
        )}
        <input
          id={inputId}
          className={`w-full ${paddingLeft} ${paddingRight} py-2 rounded-lg border bg-white text-sm text-[#202A44] placeholder-slate-400 focus:outline-none focus:ring-2 transition-colors ${
            error
              ? 'border-rose-400 focus:border-rose-600 focus:ring-rose-100'
              : 'border-[#202A44]/20 focus:border-[#202A44] focus:ring-[#202A44]/15'
          } ${inputClassName}`}
          {...props}
        />
        {rightElement && (
          <div className="absolute right-3 top-1/2 -translate-y-1/2">{rightElement}</div>
        )}
      </div>
      {error && <p className="mt-1 text-[11px] text-rose-700">{error}</p>}
      {!error && hint && <p className="mt-1 text-[11px] text-slate-500">{hint}</p>}
    </div>
  );
}
