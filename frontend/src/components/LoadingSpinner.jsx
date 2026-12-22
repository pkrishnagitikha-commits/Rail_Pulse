import React from 'react';
import { TrainFront } from 'lucide-react';

export function LoadingSpinner({ label = 'Syncing live rail telemetry...' }) {
  return (
    <div className="glass-panel p-10 flex flex-col items-center justify-center gap-4 text-center">
      <div className="relative h-14 w-14 flex items-center justify-center">
        <div className="absolute inset-0 rounded-full border-2 border-electric-500/20" />
        <div className="absolute inset-0 rounded-full border-2 border-t-electric-400 border-r-transparent border-b-transparent border-l-transparent animate-spin" />
        <TrainFront className="h-6 w-6 text-electric-400 animate-pulse" />
      </div>
      <div>
        <p className="text-sm font-medium text-white">{label}</p>
        <p className="text-xs text-slate-400 mt-1">Connecting to RailPulse AI control feed</p>
      </div>
    </div>
  );
}

export function SkeletonCard() {
  return (
    <div className="glass-panel p-5 animate-pulse space-y-4">
      <div className="flex items-center justify-between">
        <div className="h-4 w-28 bg-navy-700/70 rounded-full" />
        <div className="h-5 w-20 bg-navy-700/70 rounded-full" />
      </div>
      <div className="h-6 w-2/3 bg-navy-700/60 rounded-lg" />
      <div className="h-12 w-full bg-navy-800/80 rounded-xl" />
      <div className="flex gap-2">
        <div className="h-9 flex-1 bg-navy-700/60 rounded-xl" />
        <div className="h-9 flex-1 bg-navy-700/60 rounded-xl" />
      </div>
    </div>
  );
}
