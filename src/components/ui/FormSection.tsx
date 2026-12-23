import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

/** Groups related form fields under a heading. Set collapsible to let the user fold the group away. */
export function FormSection({ title, children, collapsible = false, defaultOpen = true }: {
  title: string; children: React.ReactNode; collapsible?: boolean; defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <fieldset className="space-y-3 border-t border-slate-800 pt-3 first:border-t-0 first:pt-0">
      {collapsible ? (
        <button type="button" onClick={() => setOpen(o => !o)} className="w-full flex items-center justify-between text-left">
          <span className="text-[10px] font-bold uppercase tracking-widest text-amber-600/80">{title}</span>
          <ChevronDown className={`w-3.5 h-3.5 text-slate-500 transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
      ) : (
        <legend className="text-[10px] font-bold uppercase tracking-widest text-amber-600/80 p-0">{title}</legend>
      )}
      {open && <div className="space-y-3">{children}</div>}
    </fieldset>
  );
}
