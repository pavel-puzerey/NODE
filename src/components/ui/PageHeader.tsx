import React from 'react';

/** Standard module header: title and one-line description on the left, primary actions on the right. */
export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: React.ReactNode }) {
  return (
    <div className="flex items-start justify-between gap-3 pb-1">
      <div className="min-w-0">
        <h2 className="text-2xl font-bold text-white leading-tight">{title}</h2>
        {subtitle && <p className="text-xs text-slate-500 mt-1 leading-snug">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2 flex-shrink-0">{actions}</div>}
    </div>
  );
}

/** Standard secondary action button used in page headers. */
export function HeaderButton({ icon: Icon, children, ...props }: { icon?: React.ElementType } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      className="flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-white border border-slate-600 bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-md transition-colors"
    >
      {Icon && <Icon className="w-3.5 h-3.5" />}{children}
    </button>
  );
}
