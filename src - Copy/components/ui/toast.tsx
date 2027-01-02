import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';

type ToastType = 'success' | 'error';
interface ToastItem { id: number; message: string; type: ToastType }
type ToastFn = (message: string, type?: ToastType) => void;

const ToastContext = createContext<ToastFn>(() => {});
export const useToast = () => useContext(ToastContext);

/** Small confirmation / error messages that fade out on their own. Wrap the app once. */
export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const next = useRef(1);

  const dismiss = useCallback((id: number) => setItems(p => p.filter(t => t.id !== id)), []);
  const toast = useCallback<ToastFn>((message, type = 'success') => {
    const id = next.current++;
    setItems(p => [...p.slice(-2), { id, message, type }]);
    setTimeout(() => dismiss(id), type === 'error' ? 6000 : 3000);
  }, [dismiss]);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[80] flex flex-col gap-2 w-[min(92vw,22rem)] pointer-events-none" role="status" aria-live="polite">
        {items.map(t => (
          <div key={t.id} className={`pointer-events-auto flex items-start gap-2 rounded-lg border px-3 py-2.5 text-sm shadow-xl ${
            t.type === 'error' ? 'bg-red-950/90 border-red-900 text-red-200' : 'bg-slate-900/95 border-slate-700 text-slate-100'
          }`}>
            {t.type === 'error' ? <AlertCircle className="w-4 h-4 mt-0.5 text-red-400 flex-shrink-0" /> : <CheckCircle2 className="w-4 h-4 mt-0.5 text-amber-400 flex-shrink-0" />}
            <span className="flex-1 leading-snug">{t.message}</span>
            <button onClick={() => dismiss(t.id)} aria-label="Dismiss" className="text-slate-500 hover:text-white"><X className="w-3.5 h-3.5" /></button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}
