import React from 'react';
import { CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { useRail } from '../context/RailContext';

export default function ToastContainer() {
  const { toasts, dismissToast } = useRail();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col gap-2.5 max-w-sm w-[calc(100%-2.5rem)] pointer-events-none">
      {toasts.map((toast) => {
        const isSuccess = toast.type === 'success';
        const isWarn = toast.type === 'warning';
        const Icon = isSuccess ? CheckCircle2 : isWarn ? AlertTriangle : Info;
        const border = isSuccess
          ? 'border-emerald-400/40'
          : isWarn
            ? 'border-amber-400/40'
            : 'border-electric-400/40';
        const iconColor = isSuccess
          ? 'text-emerald-400'
          : isWarn
            ? 'text-amber-400'
            : 'text-electric-400';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto glass-panel ${border} px-4 py-3 flex items-start gap-3 animate-fade-in-up shadow-glow`}
          >
            <Icon className={`h-4 w-4 mt-0.5 shrink-0 ${iconColor}`} />
            <p className="text-xs sm:text-sm text-slate-100 flex-1">{toast.message}</p>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="text-slate-400 hover:text-white transition-colors"
              aria-label="Dismiss notification"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
