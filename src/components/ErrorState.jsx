import React from 'react';
import { AlertTriangle, RefreshCw, SearchX } from 'lucide-react';

export default function ErrorState({
  variant = 'error',
  title = 'Unable to load railway data',
  message = 'A temporary signal interruption occurred while querying the telemetry gateway. Please retry.',
  onRetry,
  actionLabel = 'Retry Connection',
}) {
  const Icon = variant === 'empty' ? SearchX : AlertTriangle;

  return (
    <div className="glass-panel p-10 text-center flex flex-col items-center gap-4 max-w-xl mx-auto">
      <div
        className={`h-14 w-14 rounded-2xl border flex items-center justify-center ${
          variant === 'empty'
            ? 'bg-electric-500/10 border-electric-400/30 text-electric-300'
            : 'bg-rose-500/10 border-rose-400/30 text-rose-300'
        }`}
      >
        <Icon className="h-7 w-7" />
      </div>
      <div>
        <h3 className="text-lg font-display font-semibold text-white">{title}</h3>
        <p className="mt-1.5 text-sm text-slate-400 leading-relaxed">{message}</p>
      </div>
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-primary mt-1">
          <RefreshCw className="h-4 w-4" />
          {actionLabel}
        </button>
      )}
    </div>
  );
}
