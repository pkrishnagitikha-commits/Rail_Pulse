import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, ArrowLeftRight, SlidersHorizontal, RefreshCw, AlertTriangle } from 'lucide-react';
import { useRail } from '../context/RailContext';
import { STATIONS, getStation } from '../data/railData';
import TrainCard from '../components/TrainCard';
import { SkeletonCard } from '../components/LoadingSpinner';
import ErrorState from '../components/ErrorState';

const TYPES = ['All', 'High-Speed Express', 'Superfast', 'Intercity', 'Sleeper Express'];
const STATUSES = ['All', 'On Time', 'Slight Delay', 'Delayed', 'Boarding'];

export default function TrainSearchPage() {
  const { trains, addToast } = useRail();
  const [searchParams, setSearchParams] = useSearchParams();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [from, setFrom] = useState(searchParams.get('from') || '');
  const [to, setTo] = useState(searchParams.get('to') || '');
  const [typeFilter, setTypeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');
  const [sortBy, setSortBy] = useState('departure');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const stationOptions = useMemo(
    () => Object.values(STATIONS).sort((a, b) => a.city.localeCompare(b.city)),
    []
  );

  // Simulate realistic brief search query loading state on mount / explicit search
  const runSearchSimulation = (shouldFail = false) => {
    setLoading(true);
    setError(null);
    setTimeout(() => {
      if (shouldFail) {
        setError('Unable to reach the railway directory node (simulated timeout).');
        setLoading(false);
        return;
      }
      setLoading(false);
    }, 450);
  };

  useEffect(() => {
    runSearchSimulation(false);
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    setSearchParams(params);
    runSearchSimulation(false);
  };

  const handleSwap = () => {
    setFrom(to);
    setTo(from);
  };

  const handleClear = () => {
    setQuery('');
    setFrom('');
    setTo('');
    setTypeFilter('All');
    setStatusFilter('All');
    setSortBy('departure');
    setSearchParams({});
  };

  const filteredTrains = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = trains.filter((t) => {
      const routeCodes = (t.route || []).map((r) => r.station);
      const originCity = getStation(t.origin).city.toLowerCase();
      const destCity = getStation(t.destination).city.toLowerCase();
      const routeNames = routeCodes.map((c) => getStation(c).name.toLowerCase()).join(' ');

      const matchesQuery =
        !q ||
        t.number.toLowerCase().includes(q) ||
        t.name.toLowerCase().includes(q) ||
        originCity.includes(q) ||
        destCity.includes(q) ||
        t.corridor.toLowerCase().includes(q) ||
        routeNames.includes(q);

      const fromIdx = from ? routeCodes.indexOf(from) : -1;
      const toIdx = to ? routeCodes.indexOf(to) : -1;
      const matchesFrom = !from || fromIdx !== -1;
      const matchesTo = !to || toIdx !== -1;
      const matchesRouteOrder = !from || !to || (fromIdx !== -1 && toIdx !== -1 && fromIdx < toIdx);

      const matchesType = typeFilter === 'All' || t.type === typeFilter;
      const matchesStatus = statusFilter === 'All' || t.status === statusFilter;

      return (
        matchesQuery &&
        matchesFrom &&
        matchesTo &&
        matchesRouteOrder &&
        matchesType &&
        matchesStatus
      );
    });

    return list.sort((a, b) => {
      if (sortBy === 'speed') return b.speedKmh - a.speedKmh;
      if (sortBy === 'delay') return b.delayMinutes - a.delayMinutes;
      if (sortBy === 'occupancy') return b.occupancy - a.occupancy;
      return a.departure.localeCompare(b.departure);
    });
  }, [trains, query, from, to, typeFilter, statusFilter, sortBy]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-widest text-electric-400">
            Directory & Route Finder
          </p>
          <h1 className="mt-1 text-3xl sm:text-4xl font-display font-bold text-white">
            Train Search
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Search by train number, name, destination, or route corridor with instant status filters.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            runSearchSimulation(true);
            addToast('Simulated network error triggered — click retry to recover', 'warning');
          }}
          className="btn-ghost text-xs border border-amber-400/25 text-amber-300 hover:bg-amber-500/10 self-start sm:self-auto"
          title="Demo error handling state"
        >
          <AlertTriangle className="h-3.5 w-3.5" />
          Simulate Error State
        </button>
      </div>

      {/* Search & Filter Panel */}
      <form onSubmit={handleSubmit} className="glass-panel p-5 space-y-4 border-electric-400/25">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
          <div className="lg:col-span-5 relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-electric-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Train # (e.g. 12951), name (Rajdhani), or city..."
              className="glass-input pl-10"
            />
          </div>

          <div className="lg:col-span-5 flex items-center gap-2">
            <select
              value={from}
              onChange={(e) => setFrom(e.target.value)}
              className="glass-input"
              aria-label="Origin station"
            >
              <option value="">Any Origin</option>
              {stationOptions.map((st) => (
                <option key={st.code} value={st.code} className="bg-navy-900">
                  {st.city} ({st.code})
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleSwap}
              className="h-10 w-10 shrink-0 rounded-xl bg-navy-800/80 border border-electric-400/25 hover:border-electric-400/60 flex items-center justify-center text-electric-300 transition-colors"
              aria-label="Swap stations"
            >
              <ArrowLeftRight className="h-4 w-4" />
            </button>

            <select
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="glass-input"
              aria-label="Destination station"
            >
              <option value="">Any Destination</option>
              {stationOptions.map((st) => (
                <option key={st.code} value={st.code} className="bg-navy-900">
                  {st.city} ({st.code})
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-2 flex gap-2">
            <button type="submit" className="btn-primary flex-1">
              Find
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="btn-secondary px-3"
              title="Reset filters"
              aria-label="Reset filters"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Filter Chips */}
        <div className="pt-3 border-t border-white/5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-xs text-slate-400 mr-1">
              <SlidersHorizontal className="h-3.5 w-3.5" />
              Type:
            </span>
            {TYPES.map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`px-3 py-1 rounded-full text-xs font-medium border transition-all ${
                  typeFilter === t
                    ? 'bg-electric-500/20 border-electric-400/50 text-white'
                    : 'bg-navy-950/50 border-white/10 text-slate-400 hover:text-white hover:border-white/25'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-navy-950/70 border border-electric-400/20 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-electric-400"
            >
              {STATUSES.map((st) => (
                <option key={st} value={st} className="bg-navy-900">
                  Status: {st}
                </option>
              ))}
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-navy-950/70 border border-electric-400/20 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-electric-400"
            >
              <option value="departure" className="bg-navy-900">Sort: Departure Time</option>
              <option value="speed" className="bg-navy-900">Sort: Fastest Speed</option>
              <option value="delay" className="bg-navy-900">Sort: Delay Duration</option>
              <option value="occupancy" className="bg-navy-900">Sort: Highest Load</option>
            </select>
          </div>
        </div>
      </form>

      {/* Results Header */}
      {!loading && !error && (
        <div className="flex items-center justify-between text-xs text-slate-400 px-1">
          <span>
            Showing <strong className="text-white font-mono">{filteredTrains.length}</strong> of{' '}
            {trains.length} trains
          </span>
          {(query || from || to || typeFilter !== 'All' || statusFilter !== 'All') && (
            <button
              type="button"
              onClick={handleClear}
              className="text-electric-300 hover:text-electric-200 underline underline-offset-2"
            >
              Clear active filters
            </button>
          )}
        </div>
      )}

      {/* Results Grid / Loading / Error / Empty */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((n) => (
            <SkeletonCard key={n} />
          ))}
        </div>
      ) : error ? (
        <ErrorState
          title="Railway Directory Unavailable"
          message={error}
          onRetry={() => runSearchSimulation(false)}
          actionLabel="Reconnect & Retry"
        />
      ) : filteredTrains.length === 0 ? (
        <ErrorState
          variant="empty"
          title="No matching trains found"
          message="Try broadening your search query, clearing corridor filters, or searching by a train number like 12951 or 22436."
          onRetry={handleClear}
          actionLabel="Reset All Filters"
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredTrains.map((train) => (
            <TrainCard key={train.id} train={train} />
          ))}
        </div>
      )}
    </div>
  );
}
