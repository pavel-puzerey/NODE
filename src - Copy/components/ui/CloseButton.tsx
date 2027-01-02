import { X } from 'lucide-react';

/** A close (X) button for the top-right corner of a form or panel. Put it inside a container that is `relative`. */
export function CloseButton({ onClick, label = 'Close', className = '' }: { onClick: () => void; label?: string; className?: string }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label}
      className={`absolute top-2.5 right-2.5 z-10 p-1.5 rounded-md text-slate-500 hover:text-white hover:bg-white/10 transition-colors ${className}`}>
      <X className="w-4 h-4" />
    </button>
  );
}
