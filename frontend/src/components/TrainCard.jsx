import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Gauge, MapPin, CalendarClock, Armchair, Navigation, Users } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { getStation } from '../data/railData';

export default function TrainCard({ train, compact = false }) {
  const origin = getStation(train.origin);
  const dest = getStation(train.destination);
  const next = getStation(train.nextStation);

  const lowestFare = Math.min(
    ...Object.values(train.classes || { cc: { fare: 0 } }).map((c) => c.fare)
  );

  return (
    <div className="glass-panel-hover p-5 flex flex-col gap-4 group">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded-md bg-electric-500/15 border border-electric-400/30 text-electric-300">
              #{train.number}
            </span>
            <span className="text-[11px] text-slate-400 font-medium">{train.type}</span>
          </div>
          <h3 className="mt-1.5 text-base sm:text-lg font-display font-semibold text-white group-hover:text-electric-300 transition-colors truncate">
            {train.name}
          </h3>
        </div>
        <StatusBadge status={train.status} delayMinutes={train.delayMinutes} compact={compact} />
      </div>

      {/* Route strip */}
      <div className="rounded-xl bg-navy-950/65 border border-white/5 p-3.5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="font-mono text-lg font-bold text-white leading-none">{train.departure}</p>
            <p className="text-xs font-semibold text-electric-300 mt-1">{origin.code}</p>
            <p className="text-[11px] text-slate-400 truncate max-w-[100px]">{origin.city}</p>
          </div>

          <div className="flex-1 flex flex-col items-center px-2">
            <span className="text-[11px] font-mono text-slate-400 mb-1.5">
              {train.duration} · {train.distance} km
            </span>
            <div className="relative w-full h-1.5 rounded-full bg-navy-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-blue-500 to-electric-400 transition-all duration-700"
                style={{ width: `${Math.round((train.progress || 0.2) * 100)}%` }}
              />
            </div>
            <span className="text-[10px] text-slate-400 mt-1.5 flex items-center gap-1">
              <Navigation className="h-2.5 w-2.5 text-electric-400" />
              Next: <strong className="text-slate-200">{next.city}</strong> ({train.etaNext})
            </span>
          </div>

          <div className="text-right">
            <p className="font-mono text-lg font-bold text-white leading-none">{train.arrival}</p>
            <p className="text-xs font-semibold text-electric-300 mt-1">{dest.code}</p>
            <p className="text-[11px] text-slate-400 truncate max-w-[100px]">{dest.city}</p>
          </div>
        </div>
      </div>

      {/* Telemetry pills */}
      <div className="grid grid-cols-3 gap-2 text-xs">
        <div className="rounded-lg bg-white/[0.03] border border-white/5 px-2.5 py-2 flex items-center gap-1.5">
          <Gauge className="h-3.5 w-3.5 text-electric-400 shrink-0" />
          <div className="truncate">
            <p className="text-[10px] text-slate-400 leading-none">Speed</p>
            <p className="font-mono font-semibold text-white mt-0.5">{train.speedKmh} km/h</p>
          </div>
        </div>
        <div className="rounded-lg bg-white/[0.03] border border-white/5 px-2.5 py-2 flex items-center gap-1.5">
          <Users className="h-3.5 w-3.5 text-blue-400 shrink-0" />
          <div className="truncate">
            <p className="text-[10px] text-slate-400 leading-none">Load</p>
            <p className="font-mono font-semibold text-white mt-0.5">{train.occupancy}%</p>
          </div>
        </div>
        <div className="rounded-lg bg-white/[0.03] border border-white/5 px-2.5 py-2">
          <p className="text-[10px] text-slate-400 leading-none">From</p>
          <p className="font-mono font-semibold text-emerald-300 mt-0.5">
            ₹{lowestFare.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Quick actions */}
      {!compact && (
        <div className="grid grid-cols-3 gap-2 pt-1 border-t border-white/5">
          <Link
            to={`/track?train=${train.number}`}
            className="btn-ghost text-xs py-2 bg-electric-500/10 hover:bg-electric-500/20 text-electric-300 border border-electric-400/20"
          >
            <MapPin className="h-3.5 w-3.5" />
            Track
          </Link>
          <Link
            to={`/schedule?train=${train.number}`}
            className="btn-ghost text-xs py-2 bg-white/[0.03] hover:bg-white/[0.08] border border-white/10"
          >
            <CalendarClock className="h-3.5 w-3.5" />
            Schedule
          </Link>
          <Link
            to={`/seats?train=${train.number}`}
            className="btn-ghost text-xs py-2 bg-white/[0.03] hover:bg-white/[0.08] border border-white/10"
          >
            <Armchair className="h-3.5 w-3.5" />
            Seats
          </Link>
        </div>
      )}

      {compact && (
        <Link
          to={`/track?train=${train.number}`}
          className="text-xs font-medium text-electric-300 hover:text-electric-200 inline-flex items-center gap-1 self-end"
        >
          Inspect live route <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      )}
    </div>
  );
}
