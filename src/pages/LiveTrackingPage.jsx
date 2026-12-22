import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Play,
  Pause,
  RefreshCw,
  Gauge,
  Navigation,
  Thermometer,
  Clock,
  TrainFront,
  AlertTriangle,
  CalendarClock,
  Armchair,
  CheckCircle2,
  Eye,
} from 'lucide-react';
import { useRail } from '../context/RailContext';
import { getStation } from '../data/railData';
import RouteMap from '../components/RouteMap';
import StatusBadge from '../components/StatusBadge';

export default function LiveTrackingPage() {
  const { trains, alerts, isSimulating, setIsSimulating, lastUpdated, refreshTelemetry } = useRail();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedNum = searchParams.get('train');

  const [selectedId, setSelectedId] = useState(() => {
    const match = trains.find((t) => t.number === requestedNum);
    return match ? match.id : trains[0]?.id;
  });
  const [showAllTrains, setShowAllTrains] = useState(true);
  const [corridorFilter, setCorridorFilter] = useState('All');

  useEffect(() => {
    if (requestedNum) {
      const match = trains.find((t) => t.number === requestedNum);
      if (match) setSelectedId(match.id);
    }
  }, [requestedNum, trains]);

  const corridors = useMemo(
    () => ['All', ...new Set(trains.map((t) => t.corridor))],
    [trains]
  );

  const visibleTrains = useMemo(
    () => (corridorFilter === 'All' ? trains : trains.filter((t) => t.corridor === corridorFilter)),
    [trains, corridorFilter]
  );

  const selectedTrain =
    trains.find((t) => t.id === selectedId) || visibleTrains[0] || trains[0];

  const handleSelectTrain = (train) => {
    setSelectedId(train.id);
    setSearchParams({ train: train.number });
  };

  const trainAlerts = alerts.filter(
    (a) => a.trainNumber === selectedTrain?.number || a.status === 'active'
  );

  if (!selectedTrain) return null;

  const origin = getStation(selectedTrain.origin);
  const dest = getStation(selectedTrain.destination);
  const next = getStation(selectedTrain.nextStation);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      {/* Header & Simulation Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-widest text-electric-400">
            Live Telemetry Control
          </p>
          <h1 className="mt-1 text-3xl sm:text-4xl font-display font-bold text-white">
            Live Train Tracking
          </h1>
          <p className="mt-1 text-xs font-mono text-slate-400">
            Last telemetry heartbeat: {lastUpdated.toLocaleTimeString()} ·{' '}
            <span className={isSimulating ? 'text-emerald-300' : 'text-amber-300'}>
              {isSimulating ? 'Streaming Live Feed' : 'Simulation Paused'}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <select
            value={corridorFilter}
            onChange={(e) => setCorridorFilter(e.target.value)}
            className="bg-navy-900/80 border border-electric-400/25 rounded-xl px-3.5 py-2 text-xs text-slate-100 focus:outline-none focus:border-electric-400"
          >
            {corridors.map((c) => (
              <option key={c} value={c} className="bg-navy-900">
                Corridor: {c}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowAllTrains((v) => !v)}
            className="btn-secondary text-xs py-2"
          >
            <Eye className="h-3.5 w-3.5 text-electric-400" />
            {showAllTrains ? 'Focus Selected Only' : 'Show All Trains'}
          </button>

          <button
            type="button"
            onClick={() => setIsSimulating((v) => !v)}
            className="btn-secondary text-xs py-2"
          >
            {isSimulating ? (
              <>
                <Pause className="h-3.5 w-3.5 text-amber-300" />
                Pause
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5 text-emerald-300" />
                Resume
              </>
            )}
          </button>

          <button
            type="button"
            onClick={refreshTelemetry}
            className="btn-primary text-xs py-2"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            Sync
          </button>
        </div>
      </div>

      {/* Main Map + Sidebar Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Route Map + Selected Train Telemetry HUD */}
        <div className="xl:col-span-8 space-y-5">
          <RouteMap
            trains={visibleTrains}
            selectedTrain={selectedTrain}
            onSelectTrain={handleSelectTrain}
            showAllTrains={showAllTrains}
            heightClass="h-[380px] sm:h-[460px]"
          />

          {/* Active Train Detailed HUD */}
          <div className="glass-panel p-5 sm:p-6 border-electric-400/25 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs font-bold px-2.5 py-0.5 rounded-md bg-electric-500/15 border border-electric-400/35 text-electric-300">
                    #{selectedTrain.number}
                  </span>
                  <span className="text-xs text-slate-400">{selectedTrain.corridor}</span>
                  <span className="text-xs text-slate-500">•</span>
                  <span className="text-xs text-slate-400">{selectedTrain.powerSource}</span>
                </div>
                <h2 className="mt-1.5 text-xl sm:text-2xl font-display font-bold text-white">
                  {selectedTrain.name}
                </h2>
                <p className="text-xs text-slate-400 mt-0.5">
                  {origin.name} ({origin.code}) → {dest.name} ({dest.code})
                </p>
              </div>
              <div className="flex flex-col items-start sm:items-end gap-2">
                <StatusBadge
                  status={selectedTrain.status}
                  delayMinutes={selectedTrain.delayMinutes}
                />
                <div className="flex gap-2">
                  <Link
                    to={`/schedule?train=${selectedTrain.number}`}
                    className="btn-ghost text-xs py-1.5 px-2.5 border border-white/10"
                  >
                    <CalendarClock className="h-3.5 w-3.5" />
                    Schedule
                  </Link>
                  <Link
                    to={`/seats?train=${selectedTrain.number}`}
                    className="btn-ghost text-xs py-1.5 px-2.5 border border-electric-400/25 text-electric-300"
                  >
                    <Armchair className="h-3.5 w-3.5" />
                    Seats
                  </Link>
                </div>
              </div>
            </div>

            {/* Live Metrics Row */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl bg-navy-950/70 border border-white/5 p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <Gauge className="h-3.5 w-3.5 text-electric-400" />
                  Live Speed
                </div>
                <p className="mt-1 font-mono text-xl font-bold text-white">
                  {selectedTrain.speedKmh} <span className="text-xs text-slate-400">km/h</span>
                </p>
              </div>

              <div className="rounded-xl bg-navy-950/70 border border-white/5 p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <Navigation className="h-3.5 w-3.5 text-emerald-400" />
                  Next Stop
                </div>
                <p className="mt-1 font-display text-lg font-bold text-white truncate">
                  {next.city}
                </p>
              </div>

              <div className="rounded-xl bg-navy-950/70 border border-white/5 p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <Clock className="h-3.5 w-3.5 text-blue-400" />
                  ETA Next
                </div>
                <p className="mt-1 font-mono text-xl font-bold text-white">
                  {selectedTrain.etaNext}
                </p>
              </div>

              <div className="rounded-xl bg-navy-950/70 border border-white/5 p-3.5">
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400">
                  <Thermometer className="h-3.5 w-3.5 text-amber-300" />
                  Cabin / Coaches
                </div>
                <p className="mt-1 font-mono text-xl font-bold text-white">
                  {selectedTrain.temperatureC}°C{' '}
                  <span className="text-xs text-slate-400">· {selectedTrain.coaches}c</span>
                </p>
              </div>
            </div>

            {/* Station Progress Timeline */}
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-mono uppercase tracking-wider text-electric-300">
                  Corridor Progress
                </span>
                <span className="font-mono text-white font-semibold">
                  {Math.round(selectedTrain.progress * 100)}% Complete
                </span>
              </div>
              <div className="relative flex items-center justify-between gap-2 overflow-x-auto pb-2">
                {(selectedTrain.route || []).map((stop, idx) => {
                  const st = getStation(stop.station);
                  const passed = stop.state === 'departed';
                  const current = stop.state === 'approaching' || stop.state === 'boarding';
                  return (
                    <div
                      key={stop.station}
                      className="flex flex-col items-center min-w-[92px] text-center relative flex-1"
                    >
                      {idx < selectedTrain.route.length - 1 && (
                        <div
                          className={`absolute top-3.5 left-1/2 w-full h-0.5 ${
                            passed ? 'bg-electric-400' : 'bg-navy-700'
                          }`}
                        />
                      )}
                      <div
                        className={`relative z-10 h-7 w-7 rounded-full border-2 flex items-center justify-center ${
                          passed
                            ? 'bg-electric-500 border-electric-300 text-navy-950'
                            : current
                              ? 'bg-navy-950 border-electric-400 shadow-glow'
                              : 'bg-navy-900 border-slate-600'
                        }`}
                      >
                        {passed ? (
                          <CheckCircle2 className="h-4 w-4" />
                        ) : current ? (
                          <TrainFront className="h-3.5 w-3.5 text-electric-300 animate-pulse" />
                        ) : (
                          <span className="h-2 w-2 rounded-full bg-slate-500" />
                        )}
                      </div>
                      <p className="mt-2 text-xs font-semibold text-white">{st.city}</p>
                      <p className="text-[10px] font-mono text-slate-400">
                        {stop.arr === 'Source' ? stop.dep : stop.arr} · P{stop.platform}
                      </p>
                      {stop.delay > 0 && (
                        <span className="text-[10px] font-mono text-amber-300 mt-0.5">
                          +{stop.delay}m
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Fleet Selector + Operational Alerts */}
        <div className="xl:col-span-4 space-y-5">
          <div className="glass-panel p-4 space-y-3">
            <div className="flex items-center justify-between px-1">
              <h3 className="text-sm font-display font-semibold text-white">
                Active Fleet ({visibleTrains.length})
              </h3>
              <span className="text-[11px] font-mono text-electric-300">Click to track</span>
            </div>

            <div className="space-y-2 max-h-[410px] overflow-y-auto pr-1">
              {visibleTrains.map((train) => {
                const isSelected = train.id === selectedTrain.id;
                return (
                  <button
                    key={train.id}
                    type="button"
                    onClick={() => handleSelectTrain(train)}
                    className={`w-full text-left rounded-xl p-3 border transition-all duration-200 ${
                      isSelected
                        ? 'bg-electric-600/20 border-electric-400/55 shadow-glow'
                        : 'bg-navy-950/60 border-white/5 hover:border-electric-400/30 hover:bg-navy-850/70'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold text-electric-300">
                        #{train.number}
                      </span>
                      <StatusBadge
                        status={train.status}
                        delayMinutes={train.delayMinutes}
                        compact
                      />
                    </div>
                    <p className="mt-1 text-sm font-semibold text-white truncate">{train.name}</p>
                    <div className="mt-1.5 flex items-center justify-between text-[11px] text-slate-400">
                      <span>
                        {getStation(train.origin).city} → {getStation(train.destination).city}
                      </span>
                      <span className="font-mono text-slate-200">{train.speedKmh} km/h</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Route Alerts Feed */}
          <div className="glass-panel p-4 space-y-3">
            <h3 className="text-sm font-display font-semibold text-white flex items-center gap-2 px-1">
              <AlertTriangle className="h-4 w-4 text-amber-300" />
              Corridor Advisories
            </h3>
            <div className="space-y-2.5">
              {trainAlerts.slice(0, 3).map((alert) => (
                <div
                  key={alert.id}
                  className="rounded-xl bg-navy-950/70 border border-white/5 p-3 space-y-1"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono text-electric-300">#{alert.trainNumber}</span>
                    <span className="text-slate-500">{alert.time}</span>
                  </div>
                  <p className="text-xs font-semibold text-white">{alert.title}</p>
                  <p className="text-[11px] text-slate-400 leading-relaxed">{alert.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
