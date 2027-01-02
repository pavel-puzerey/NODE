import React from 'react';
import './rowGrid.css';

type HeadLabel = string | { text: string; right?: boolean };

/** Column headings for a list that uses the shared row grid. Pass the same `cols` template the rows use. */
export function RowHeader({ cols, labels, pad = 13 }: { cols: string; labels: HeadLabel[]; pad?: number }) {
  return (
    <div className="node-row-grid node-row-head" style={{ ['--cols' as any]: cols, paddingLeft: pad, paddingRight: pad }} aria-hidden="true">
      {labels.map((l, i) => {
        const t = typeof l === 'string' ? l : l.text;
        const right = typeof l !== 'string' && l.right;
        return <span key={i} className={right ? 'node-right' : ''}>{t}</span>;
      })}
    </div>
  );
}

/** One cell value: truncates long text (full text on hover) and shows a dash when empty so columns never shift. */
export function Cell({ children, className = '', mono = false, label }: { children?: React.ReactNode; className?: string; mono?: boolean; label?: string }) {
  const empty = children === undefined || children === null || children === '' || children === false;
  const title = typeof children === 'string' || typeof children === 'number' ? String(children) : undefined;
  return (
    <span className={`min-w-0 truncate text-xs ${mono ? 'font-mono tabular-nums' : ''} ${empty ? 'text-slate-700' : 'text-slate-400'} ${className}`} title={title}>
      {label && <span className="node-label-sm">{label}: </span>}{empty ? '—' : children}
    </span>
  );
}
