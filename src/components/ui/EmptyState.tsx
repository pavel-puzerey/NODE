import React from 'react';

export function EmptyState({ icon: Icon, title, text, action }: {
  icon?: React.ElementType; title: string; text?: string; action?: React.ReactNode;
}) {
  return (
    <div className="text-center py-12 px-4 border border-dashed border-slate-800 rounded-lg">
      {Icon && <Icon className="w-7 h-7 text-slate-700 mx-auto mb-3" />}
      <p className="text-sm font-medium text-slate-300">{title}</p>
      {text && <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto leading-snug">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

/** Placeholder rows shown while data loads. */
export function LoadingList({ rows = 3 }: { rows?: number }) {
  return (
    <div className="space-y-2" aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="rounded-lg border border-slate-800 bg-slate-900 px-4 py-4 animate-pulse space-y-2">
          <div className="h-3 rounded bg-slate-800 w-1/3" />
          <div className="h-2.5 rounded bg-slate-800/70 w-2/3" />
        </div>
      ))}
    </div>
  );
}
