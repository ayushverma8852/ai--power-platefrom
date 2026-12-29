import React from 'react';

export default function PageHeader({ title, description, badge, actions }) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#202A44]/15">
      <div className="space-y-1">
        {badge && <div>{badge}</div>}
        <h1 className="text-xl sm:text-2xl font-bold text-[#202A44] tracking-tight">
          {title}
        </h1>
        {description && (
          <p className="text-sm text-[#202A44]/75 max-w-2xl">{description}</p>
        )}
      </div>
      {actions && (
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>
      )}
    </div>
  );
}
