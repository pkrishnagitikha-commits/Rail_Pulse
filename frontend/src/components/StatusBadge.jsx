import React from 'react';

const STATUS_MAP = {
  'On Time': {
    bg: 'bg-emerald-500/15',
    border: 'border-emerald-400/35',
    text: 'text-emerald-300',
    dot: 'bg-emerald-400',
  },
  'Slight Delay': {
    bg: 'bg-amber-500/15',
    border: 'border-amber-400/35',
    text: 'text-amber-300',
    dot: 'bg-amber-400',
  },
  Delayed: {
    bg: 'bg-rose-500/15',
    border: 'border-rose-400/35',
    text: 'text-rose-300',
    dot: 'bg-rose-400',
  },
  Boarding: {
    bg: 'bg-electric-500/15',
    border: 'border-electric-400/40',
    text: 'text-electric-300',
    dot: 'bg-electric-400',
  },
  Departed: {
    bg: 'bg-blue-500/15',
    border: 'border-blue-400/35',
    text: 'text-blue-300',
    dot: 'bg-blue-400',
  },
};

export default function StatusBadge({ status = 'On Time', delayMinutes = 0, compact = false }) {
  const style = STATUS_MAP[status] || STATUS_MAP['On Time'];
  const label =
    delayMinutes > 0 && status.toLowerCase().includes('delay')
      ? `${status} · +${delayMinutes}m`
      : status;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium whitespace-nowrap ${
        compact ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs'
      } ${style.bg} ${style.border} ${style.text}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot} animate-pulse`} />
      {label}
    </span>
  );
}
