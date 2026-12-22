import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  Radar,
  CalendarClock,
  Armchair,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  Zap,
  Gauge,
  Activity,
  CheckCircle2,
  MapPin,
} from 'lucide-react';
import { useRail } from '../context/RailContext';
import { STATIONS } from '../data/railData';
import TrainCard from '../components/TrainCard';
import RouteMap from '../components/RouteMap';
import StatCard from '../components/StatCard';

const FEATURE_MODULES = [
  {
    to: '/search',
    icon: Search,
    title: 'Smart Train Search',
    desc: 'Query by train number, name, origin, or destination with live corridor filters.',
  },
  {
    to: '/track',
    icon: Radar,
    title: 'Live Tracking Map',
    desc: 'Real-time animated route telemetry with radar beacons, speeds, and ETA countdowns.',
  },
  {
    to: '/schedule',
    icon: CalendarClock,
    title: 'Full Timetables',
    desc: 'Detailed arrival, departure, platform, halt durations, and instant CSV export.',
  },
  {
    to: '/seats',
    icon: Armchair,
    title: 'Seat Availability',
    desc: 'Compare classes, fares, and pick your exact berth inside an interactive coach map.',
  },
  {
    to: '/assistant',
    icon: Sparkles,
    title: 'AI Rail Copilot',
    desc: 'Ask natural-language questions about delays, seats, schedules, and fleet health.',
  },
  {
    to: '/admin',
    icon: ShieldCheck,
    title: 'Admin Command',
    desc: 'Manage active trains, update delays, resolve alerts, and track punctuality trends.',
  },
];

export default function HomePage() {
  const { trains, alerts } = useRail();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [fromStation, setFromStation] = useState('');
  const [toStation, setToStation] = useState('');

  const stationOptions = Object.values(STATIONS).sort((a, b) => a.city.localeCompare(b.city));

  const onTimeCount = trains.filter((t) => t.status === 'On Time' || t.status === 'Boarding').length;
  const onTimePct = Math.round((onTimeCount / Math.max(1, trains.length)) * 100);
  const avgSpeed = Math.round(
    trains.filter((t) => t.speedKmh > 0).reduce((s, t) => s + t.speedKmh, 0) /
      Math.max(1, trains.filter((t) => t.speedKmh > 0).length)
  );
  const activeAlerts = alerts.filter((a) => a.status === 'active').length;

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    if (fromStation) params.set('from', fromStation);
    if (toStation) params.set('to', toStation);
    navigate(`/search?${params.toString()}`);
  };

  const featuredTrain = trains.find((t) => t.number === '12951') || trains[0];

  return (
    <div className="space-y-16 pb-10">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-electric-400/15">
        <div className="absolute inset-0 rail-grid-bg opacity-60 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-16 lg:pt-16 lg:pb-20 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            {/* Left copy & quick search */}
            <div className="lg:col-span-6 space-y-6 animate-fade-in-up">
              <div className="inline-flex items-center gap-2 rounded-full bg-electric-500/10 border border-electric-400/30 px-3.5 py-1.5 text-xs font-medium text-electric-300">
                <Zap className="h-3.5 w-3.5" />
                Next-Gen AI-Powered Railway Operations
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[3.4rem] font-display font-bold text-white leading-[1.08] tracking-tight">
                Precision Rail Intelligence,{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-electric-300 via-electric-500 to-blue-400">
                  Live in Real Time.
                </span>
              </h1>

              <p className="text-base sm:text-lg text-slate-300 max-w-xl leading-relaxed">
                Track every high-speed corridor, forecast delays before they compound, reserve
                coaches visually, and command your fleet with RailPulse AI.
              </p>

              {/* Quick Search Glass Bar */}
              <form
                onSubmit={handleQuickSearch}
                className="glass-panel p-4 border-electric-400/25 space-y-3 shadow-glow"
              >
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-electric-400" />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Train number, train name, or destination (e.g. 12951, Vande Bharat)..."
                    className="glass-input pl-10"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <select
                    value={fromStation}
                    onChange={(e) => setFromStation(e.target.value)}
                    className="glass-input text-xs sm:text-sm"
                  >
                    <option value="">From Station</option>
                    {stationOptions.map((st) => (
                      <option key={st.code} value={st.code} className="bg-navy-900">
                        {st.city} ({st.code})
                      </option>
                    ))}
                  </select>
                  <select
                    value={toStation}
                    onChange={(e) => setToStation(e.target.value)}
                    className="glass-input text-xs sm:text-sm"
                  >
                    <option value="">To Station</option>
                    {stationOptions.map((st) => (
                      <option key={st.code} value={st.code} className="bg-navy-900">
                        {st.city} ({st.code})
                      </option>
                    ))}
                  </select>
                  <button type="submit" className="btn-primary w-full">
                    <Search className="h-4 w-4" />
                    Search Trains
                  </button>
                </div>
              </form>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link to="/track" className="btn-secondary">
                  <Radar className="h-4 w-4 text-electric-400" />
                  Open Live Radar
                </Link>
                <Link
                  to="/assistant"
                  className="inline-flex items-center gap-2 text-sm font-medium text-electric-300 hover:text-white px-2 py-2 transition-colors"
                >
                  <Sparkles className="h-4 w-4" />
                  Try AI Railway Copilot
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Right Live Network Preview */}
            <div className="lg:col-span-6 relative animate-fade-in-up">
              <div className="glass-panel p-3 border-electric-400/30 shadow-glow">
                <div className="flex items-center justify-between px-2 pb-2.5 text-xs">
                  <span className="inline-flex items-center gap-2 font-mono text-electric-300">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                    LIVE CORRIDOR TELEMETRY
                  </span>
                  <Link
                    to="/track"
                    className="text-slate-300 hover:text-electric-300 inline-flex items-center gap-1 transition-colors"
                  >
                    Full Map <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
                <RouteMap
                  trains={trains}
                  selectedTrain={featuredTrain}
                  onSelectTrain={(t) => navigate(`/track?train=${t.number}`)}
                  heightClass="h-[310px] sm:h-[360px]"
                />
              </div>

              {/* Floating live metric pill */}
              <div className="hidden sm:flex items-center gap-3 glass-panel border-electric-400/35 px-4 py-2.5 absolute -bottom-4 -left-4 animate-float shadow-glow">
                <div className="h-9 w-9 rounded-xl bg-emerald-500/15 border border-emerald-400/30 flex items-center justify-center text-emerald-300">
                  <CheckCircle2 className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-[10px] font-mono uppercase text-slate-400">On-Time Rate</p>
                  <p className="text-sm font-display font-bold text-white">{onTimePct}% Fleet Punctual</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* KPI Metrics Row */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            icon={Activity}
            label="Active Trains"
            value={trains.length}
            subtitle="Across 6 national corridors"
            trend="+4.2%"
            accent="electric"
          />
          <StatCard
            icon={CheckCircle2}
            label="Punctuality Index"
            value={`${onTimePct}%`}
            subtitle={`${onTimeCount} running on schedule`}
            trend="+2.1%"
            accent="emerald"
          />
          <StatCard
            icon={Gauge}
            label="Avg Moving Speed"
            value={`${avgSpeed} km/h`}
            subtitle="Peak 160 km/h corridor"
            trend="+6 km/h"
            accent="electric"
          />
          <StatCard
            icon={MapPin}
            label="Active Advisories"
            value={activeAlerts}
            subtitle="Auto-monitored by AI"
            trend={activeAlerts > 2 ? '-1 vs avg' : '+Optimal'}
            accent={activeAlerts > 0 ? 'amber' : 'emerald'}
          />
        </div>
      </section>

      {/* Featured Live Trains */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-mono uppercase tracking-widest text-electric-400">
              Live Fleet Highlights
            </p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-display font-bold text-white">
              Priority Services in Motion
            </h2>
          </div>
          <Link to="/search" className="btn-secondary self-start sm:self-auto">
            Browse All {trains.length} Trains
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {trains.slice(0, 3).map((train) => (
            <TrainCard key={train.id} train={train} />
          ))}
        </div>
      </section>

      {/* Platform Modules Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-mono uppercase tracking-widest text-electric-400">
            Unified Rail Ecosystem
          </p>
          <h2 className="mt-1 text-2xl sm:text-3xl font-display font-bold text-white">
            Every Railway Workflow, One Command Interface
          </h2>
          <p className="mt-2 text-sm text-slate-400">
            Built for both passengers and operations teams with responsive glassmorphism design and
            synced real-time state.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FEATURE_MODULES.map(({ to, icon: Icon, title, desc }) => (
            <Link key={to} to={to} className="glass-panel-hover p-6 flex flex-col gap-4 group">
              <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-electric-500/20 to-blue-600/15 border border-electric-400/30 flex items-center justify-center text-electric-300 group-hover:scale-105 transition-transform">
                <Icon className="h-5 w-5" />
              </div>
              <div className="space-y-1.5 flex-1">
                <h3 className="font-display font-semibold text-lg text-white group-hover:text-electric-300 transition-colors">
                  {title}
                </h3>
                <p className="text-sm text-slate-400 leading-relaxed">{desc}</p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-electric-300">
                Launch module
                <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* AI Copilot CTA Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="glass-panel border-electric-400/30 p-7 sm:p-10 relative overflow-hidden">
          <div className="absolute -right-24 -top-24 h-64 w-64 rounded-full bg-electric-500/15 blur-3xl pointer-events-none" />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-mono text-electric-300">
                <Sparkles className="h-4 w-4" />
                RAILPULSE AI ASSISTANT
              </div>
              <h2 className="text-2xl sm:text-3xl font-display font-bold text-white">
                Ask Anything About Your Network or Journey
              </h2>
              <p className="text-sm sm:text-base text-slate-300">
                Check live train delays, compare fastest corridors, inspect coach availability, or
                request an instant executive fleet summary in plain English.
              </p>
            </div>
            <Link to="/assistant" className="btn-primary py-3 px-6 shrink-0 self-start lg:self-auto">
              <Sparkles className="h-4 w-4" />
              Chat with RailPulse AI
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
