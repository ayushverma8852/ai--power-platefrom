import React from 'react';
import { AlertCircle, CheckCircle2, AlertTriangle, Info } from 'lucide-react';

const styles = {
  error: {
    container: 'bg-rose-50 border-rose-200 text-rose-800',
    icon: AlertCircle,
    iconColor: 'text-rose-600',
  },
  warning: {
    container: 'bg-amber-50 border-amber-200 text-amber-900',
    icon: AlertTriangle,
    iconColor: 'text-amber-600',
  },
  success: {
    container: 'bg-emerald-50 border-emerald-200 text-emerald-900',
    icon: CheckCircle2,
    iconColor: 'text-emerald-600',
  },
  info: {
    container: 'bg-blue-50 border-blue-200 text-blue-900',
    icon: Info,
    iconColor: 'text-blue-700',
  },
};

export default function AlertBanner({
  variant = 'error',
  title,
  message,
  action,
  className = '',
}) {
  const cfg = styles[variant] || styles.error;
  const Icon = cfg.icon;

  return (
    <div
      role={variant === 'error' ? 'alert' : 'status'}
      className={`rounded-xl border px-4 py-3 text-xs sm:text-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${cfg.container} ${className}`}
    >
      <div className="flex items-start sm:items-center gap-2.5">
        <Icon className={`w-4 h-4 shrink-0 mt-0.5 sm:mt-0 ${cfg.iconColor}`} />
        <div>
          {title && <span className="font-semibold mr-1">{title}</span>}
          <span>{message}</span>
        </div>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
