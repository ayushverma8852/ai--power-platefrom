import React, { useState, useRef, useEffect, useId } from 'react';
import { ChevronDown, Check } from 'lucide-react';

export default function FormSelect({
  label,
  id,
  options = [],
  children,
  value,
  onChange,
  name,
  disabled = false,
  className = '',
  selectClassName = '',
  'aria-label': ariaLabel,
}) {
  const generatedId = useId();
  const selectId = id || name || generatedId;
  const listboxId = `${selectId}-listbox`;

  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const normalizedOptions =
    options.length > 0
      ? options
      : React.Children.toArray(children)
          .filter(Boolean)
          .map((child) => ({
            value: child.props?.value ?? '',
            label: child.props?.children ?? String(child.props?.value ?? ''),
          }));

  const selectedOption =
    normalizedOptions.find((opt) => String(opt.value) === String(value)) ||
    normalizedOptions[0];

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleSelect = (optValue) => {
    if (disabled) return;
    setIsOpen(false);
    if (onChange) {
      onChange({
        target: {
          value: optValue,
          name,
          id: selectId,
        },
      });
    }
  };

  return (
    <div className={`relative ${isOpen ? 'z-50' : 'z-10'} ${className}`} ref={containerRef}>
      {label && (
        <label
          htmlFor={selectId}
          className="block text-xs font-semibold text-[#202A44]/85 mb-1.5"
        >
          {label}
        </label>
      )}

      <button
        id={selectId}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel || label}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        aria-controls={listboxId}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        className={`w-full px-3.5 py-2.5 rounded-2xl border text-left flex items-center justify-between gap-2 text-xs sm:text-sm font-semibold text-[#202A44] transition-all duration-300 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
          isOpen
            ? 'border-[#202A44]/45 bg-gradient-to-br from-[#FAF5EB] via-[#F6ECDA] to-[#EFE3CE] shadow-[inset_0_0_12px_3px_rgba(32,42,68,0.08),0_10px_22px_-12px_rgba(32,42,68,0.28)] ring-2 ring-[#202A44]/15'
            : 'border-[#202A44]/25 bg-gradient-to-br from-[#FAF5EB]/95 via-[#F6ECDA]/85 to-[#EFE3CE]/75 shadow-[inset_0_0_14px_4px_#EFE3CE,0_6px_16px_-10px_rgba(32,42,68,0.16)] hover:border-[#202A44]/40 hover:shadow-[inset_0_0_12px_3px_rgba(32,42,68,0.06),0_8px_20px_-10px_rgba(32,42,68,0.22)]'
        } ${selectClassName}`}
      >
        <span className="truncate">{selectedOption ? selectedOption.label : ''}</span>
        <ChevronDown
          className={`w-4 h-4 text-[#202A44]/75 shrink-0 transition-transform duration-300 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel || label || 'Options'}
          className="absolute left-0 right-0 w-full mt-2 z-50 rounded-2xl border border-[#202A44]/30 bg-gradient-to-br from-[#FAF5EB] via-[#F6ECDA] to-[#EFE3CE] p-1.5 space-y-1 shadow-[inset_0_0_18px_4px_rgba(32,42,68,0.06),0_18px_38px_-14px_rgba(32,42,68,0.34)]"
        >
          {normalizedOptions.map((opt) => {
            const isSelected = String(opt.value) === String(value);
            return (
              <button
                key={String(opt.value)}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => handleSelect(opt.value)}
                className={`w-full px-3 py-2 rounded-xl text-left text-xs sm:text-sm flex items-center justify-between gap-2 transition-all duration-300 cursor-pointer ${
                  isSelected
                    ? 'bg-[#202A44] text-[#EFE3CE] font-semibold shadow-sm'
                    : 'text-[#202A44] hover:bg-[#202A44]/10 font-medium'
                }`}
              >
                <span className="truncate">{opt.label}</span>
                {isSelected && <Check className="w-3.5 h-3.5 text-[#EFE3CE] shrink-0" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
