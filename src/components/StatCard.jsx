import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

export default function StatCard({ icon: Icon, label, value, subtitle, trend, accent = 'electric' }) {
  const accentStyles = {
    electric: 'from-electric-500/20 to-blue-600/10 text-electric-300 border-electric-400/30',
    emerald: 'from-emerald-500/20 to-teal-600/10 text-emerald-300 border-emerald-400/30',
    amber: 'from-amber-500/20 to-orange-600/10 text-amber-300 border-amber-400/30',
    rose: 'from-rose-500/20 to-pink-600/10 text-rose-300 border-rose-400/30',
  };

  const isPositive = trend && !trend.startsWith('-');

  return (
    <div className="glass-panel-hover p-5 flex flex-col gap-3">
      <div className="flex items-start justify-between gap-3">
        <div
          className={`h-10 w-10 rounded-xl bg-gradient-to-br border flex items-center justify-center shrink-0 ${
            accentStyles[accent] || accentStyles.electric
          }`}
        >
          {Icon && <Icon className="h-5 w-5" />}
        </div>
        {trend && (
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium border ${
              isPositive
                ? 'bg-emerald-500/10 text-emerald-300 border-emerald-400/25'
                : 'bg-rose-500/10 text-rose-300 border-rose-400/25'
            }`}
          >
            {isPositive ? (
              <TrendingUp className="h-3 w-3" />
            ) : (
              <TrendingDown className="h-3 w-3" />
            )}
            {trend}
          </span>
        )}
      </div>
      <div>
        <p className="text-xs font-medium uppercase tracking-wider text-slate-400">{label}</p>
        <p className="mt-1 text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
          {value}
        </p>
        {subtitle && <p className="mt-1 text-xs text-slate-400">{subtitle}</p>}
      </div>
    </div>
  );
}
