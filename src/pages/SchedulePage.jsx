import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  CalendarClock,
  Download,
  Printer,
  Radar,
  Armchair,
  Route,
  Clock,
  CheckCircle2,
  TrainFront,
} from 'lucide-react';
import { useRail } from '../context/RailContext';
import { getStation } from '../data/railData';
import StatusBadge from '../components/StatusBadge';

export default function SchedulePage() {
  const { trains, addToast } = useRail();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedNum = searchParams.get('train');

  const [selectedNum, setSelectedNum] = useState(requestedNum || trains[0]?.number || '');
  const [stopFilter, setStopFilter] = useState('all');

  useEffect(() => {
    if (requestedNum) setSelectedNum(requestedNum);
  }, [requestedNum]);

  const train = trains.find((t) => t.number === selectedNum) || trains[0];

  const filteredStops = useMemo(() => {
    const route = train?.route || [];
    if (stopFilter === 'upcoming') return route.filter((r) => r.state !== 'departed');
    if (stopFilter === 'major') return route.filter((r) => getStation(r.station).major);
    return route;
  }, [train, stopFilter]);

  if (!train) return null;

  const handleSelectChange = (num) => {
    setSelectedNum(num);
    setSearchParams({ train: num });
  };

  const handleExportCSV = () => {
    const headers = ['Stop #', 'Station Code', 'Station Name', 'Arrival', 'Departure', 'Halt', 'Platform', 'Day', 'Distance (km)', 'Delay (min)'];
    const rows = (train.route || []).map((r, i) => [
      i + 1,
      r.station,
      `"${getStation(r.station).name}"`,
      r.arr,
      r.dep,
      r.halt,
      r.platform,
      r.day,
      r.dist,
      r.delay,
    ]);
    const csv = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `schedule-${train.number}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    addToast(`Exported timetable CSV for #${train.number}`, 'success');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 no-print">
        <div>
          <p className="text-xs font-mono uppercase tracking-widest text-electric-400">
            Arrival & Departure Timetables
          </p>
          <h1 className="mt-1 text-3xl sm:text-4xl font-display font-bold text-white">
            Train Schedule
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Inspect full route halts, platform assignments, distances, and live delay offsets.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button type="button" onClick={handleExportCSV} className="btn-secondary text-xs py-2">
            <Download className="h-4 w-4 text-electric-400" />
            Export CSV
          </button>
          <button type="button" onClick={() => window.print()} className="btn-secondary text-xs py-2">
            <Printer className="h-4 w-4 text-slate-300" />
            Print
          </button>
        </div>
      </div>

      {/* Selector Bar */}
      <div className="glass-panel p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 border-electric-400/25 no-print">
        <div className="flex-1 max-w-lg">
          <label className="text-[11px] font-mono uppercase text-slate-400 block mb-1.5">
            Select Train Service
          </label>
          <select
            value={train.number}
            onChange={(e) => handleSelectChange(e.target.value)}
            className="glass-input font-medium"
          >
            {trains.map((t) => (
              <option key={t.id} value={t.number} className="bg-navy-900">
                #{t.number} — {t.name} ({getStation(t.origin).city} → {getStation(t.destination).city})
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {[
            { id: 'all', label: 'All Stops' },
            { id: 'upcoming', label: 'Upcoming Only' },
            { id: 'major', label: 'Major Junctions' },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setStopFilter(f.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-medium border transition-all ${
                stopFilter === f.id
                  ? 'bg-electric-500/20 border-electric-400/50 text-white'
                  : 'bg-navy-950/60 border-white/10 text-slate-400 hover:text-white'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Summary Banner */}
      <div className="glass-panel p-6 border-electric-400/25 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-md bg-electric-500/15 border border-electric-400/35 text-electric-300">
                #{train.number}
              </span>
              <span className="text-xs text-slate-400">{train.type}</span>
              <span className="text-xs text-slate-500">•</span>
              <span className="text-xs text-slate-400">Runs: {train.days.join(', ')}</span>
            </div>
            <h2 className="mt-1.5 text-2xl font-display font-bold text-white">{train.name}</h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <StatusBadge status={train.status} delayMinutes={train.delayMinutes} />
            <Link to={`/track?train=${train.number}`} className="btn-secondary text-xs py-2 no-print">
              <Radar className="h-3.5 w-3.5 text-electric-400" />
              Live Track
            </Link>
            <Link to={`/seats?train=${train.number}`} className="btn-primary text-xs py-2 no-print">
              <Armchair className="h-3.5 w-3.5" />
              Check Seats
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-white/5 text-xs">
          <div>
            <p className="text-slate-400 flex items-center gap-1">
              <Route className="h-3.5 w-3.5 text-electric-400" />
              Total Distance
            </p>
            <p className="mt-1 font-mono text-base font-bold text-white">{train.distance} km</p>
          </div>
          <div>
            <p className="text-slate-400 flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-blue-400" />
              Journey Time
            </p>
            <p className="mt-1 font-mono text-base font-bold text-white">{train.duration}</p>
          </div>
          <div>
            <p className="text-slate-400 flex items-center gap-1">
              <CalendarClock className="h-3.5 w-3.5 text-emerald-400" />
              Dep / Arr
            </p>
            <p className="mt-1 font-mono text-base font-bold text-white">
              {train.departure} → {train.arrival}
            </p>
          </div>
          <div>
            <p className="text-slate-400">Punctuality Score</p>
            <p className="mt-1 font-mono text-base font-bold text-emerald-300">
              {train.punctualityScore}%
            </p>
          </div>
        </div>
      </div>

      {/* Timetable Table */}
      <div className="glass-panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-navy-950/75 border-b border-electric-400/15 text-[11px] font-mono uppercase tracking-wider text-slate-400">
                <th className="py-3.5 px-4">#</th>
                <th className="py-3.5 px-4">Station</th>
                <th className="py-3.5 px-4">Arrival</th>
                <th className="py-3.5 px-4">Departure</th>
                <th className="py-3.5 px-4">Halt</th>
                <th className="py-3.5 px-4">Platform</th>
                <th className="py-3.5 px-4">Day</th>
                <th className="py-3.5 px-4">Distance</th>
                <th className="py-3.5 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-sm">
              {filteredStops.map((stop, idx) => {
                const st = getStation(stop.station);
                const passed = stop.state === 'departed';
                const current = stop.state === 'approaching' || stop.state === 'boarding';

                return (
                  <tr
                    key={stop.station}
                    className={`transition-colors ${
                      current
                        ? 'bg-electric-500/10'
                        : 'hover:bg-white/[0.03]'
                    }`}
                  >
                    <td className="py-4 px-4 font-mono text-xs text-slate-400">
                      {String(idx + 1).padStart(2, '0')}
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div
                          className={`h-7 w-7 rounded-full border flex items-center justify-center shrink-0 ${
                            passed
                              ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-300'
                              : current
                                ? 'bg-electric-500/20 border-electric-400 text-electric-300'
                                : 'bg-navy-800 border-white/10 text-slate-500'
                          }`}
                        >
                          {passed ? (
                            <CheckCircle2 className="h-3.5 w-3.5" />
                          ) : current ? (
                            <TrainFront className="h-3.5 w-3.5 animate-pulse" />
                          ) : (
                            <span className="h-1.5 w-1.5 rounded-full bg-slate-500" />
                          )}
                        </div>
                        <div>
                          <p className="font-semibold text-white">
                            {st.name}
                            {st.major && (
                              <span className="ml-2 text-[10px] font-mono px-1.5 py-0.5 rounded bg-blue-500/15 text-blue-300 border border-blue-400/25">
                                HUB
                              </span>
                            )}
                          </p>
                          <p className="text-xs font-mono text-slate-400">
                            {st.code} · {st.zone} Zone
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 font-mono font-semibold text-white">
                      {stop.arr}
                      {stop.delay > 0 && stop.arr !== 'Source' && (
                        <span className="block text-[10px] text-amber-300">+{stop.delay}m est</span>
                      )}
                    </td>
                    <td className="py-4 px-4 font-mono font-semibold text-electric-300">
                      {stop.dep}
                    </td>
                    <td className="py-4 px-4 font-mono text-xs text-slate-300">{stop.halt}</td>
                    <td className="py-4 px-4">
                      <span className="font-mono text-xs px-2 py-1 rounded-lg bg-navy-950/70 border border-white/10 text-white">
                        P-{stop.platform}
                      </span>
                    </td>
                    <td className="py-4 px-4 font-mono text-xs text-slate-300">Day {stop.day}</td>
                    <td className="py-4 px-4 font-mono text-xs text-slate-300">{stop.dist} km</td>
                    <td className="py-4 px-4">
                      <span
                        className={`inline-flex items-center gap-1 text-xs font-medium capitalize ${
                          passed
                            ? 'text-emerald-300'
                            : current
                              ? 'text-electric-300'
                              : 'text-slate-400'
                        }`}
                      >
                        {stop.state}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
