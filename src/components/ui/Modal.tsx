import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { useBackClose } from '../../utils/backNav';

interface ModalProps {
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
  maxWidth?: string;          // Tailwind max-width class, default max-w-lg
  dismissible?: boolean;      // false blocks Esc / backdrop / X (e.g. while a timer runs)
}

/** Shared popup: Esc to close, backdrop click, page scroll lock, focus moved into the dialog. */
export function Modal({ title, subtitle, onClose, children, footer, maxWidth = 'max-w-lg', dismissible = true }: ModalProps) {
  const ref = useRef<HTMLDivElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useBackClose(dismissible, () => closeRef.current());

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    ref.current?.focus();
    return () => { document.body.style.overflow = prev; };
  }, []);

  useEffect(() => {
    if (!dismissible) return;
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') closeRef.current(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dismissible]);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.75)', backdropFilter: 'blur(4px)' }}
      onMouseDown={e => { if (dismissible && e.target === e.currentTarget) onClose(); }}
    >
      <div
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className={`w-full ${maxWidth} max-h-[92vh] flex flex-col rounded-xl border border-slate-700 overflow-hidden outline-none shadow-2xl`}
        style={{ backgroundColor: '#111' }}
      >
        <div className="flex items-start justify-between gap-3 px-5 py-4 border-b border-slate-800 flex-shrink-0">
          <div className="min-w-0">
            <h3 className="text-white font-semibold leading-tight">{title}</h3>
            {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
          </div>
          {dismissible && (
            <button onClick={onClose} aria-label="Close" className="text-slate-500 hover:text-white transition-colors flex-shrink-0">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <div className="px-5 py-4 overflow-y-auto flex-1">{children}</div>
        {footer && <div className="px-5 py-4 border-t border-slate-800 flex items-center justify-end gap-2 flex-shrink-0">{footer}</div>}
      </div>
    </div>
  );
}
