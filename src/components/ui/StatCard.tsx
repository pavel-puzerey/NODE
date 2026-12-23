import React from 'react';

/** Standard summary card: small label, large number, optional detail line. Clickable when onClick is given. */
export function StatCard({ label, value, detail, onClick, compact }: {
  label: string; value: React.ReactNode; detail?: React.ReactNode; onClick?: () => void; compact?: boolean;
}) {
  const Tag: any = onClick ? 'button' : 'div';
  return (
    <Tag
      onClick={onClick}
      className={`text-left rounded-lg border border-slate-800 bg-slate-900 px-4 py-3 ${onClick ? 'hover:border-amber-500/30 hover:bg-slate-900/80 transition-colors cursor-pointer' : ''}`}
    >
      <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500">{label}</p>
      <p className={`${compact ? 'text-lg' : 'text-2xl'} font-mono font-bold text-amber-400 mt-1 leading-tight tabular-nums`}>{value}</p>
      {detail && <p className="text-xs text-slate-500 mt-1 leading-snug">{detail}</p>}
    </Tag>
  );
}
