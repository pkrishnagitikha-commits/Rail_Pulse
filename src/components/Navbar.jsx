import React, { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  TrainFront,
  Search,
  Radar,
  CalendarClock,
  Armchair,
  Sparkles,
  ShieldCheck,
  Home,
  Menu,
  X,
} from 'lucide-react';
import { useRail } from '../context/RailContext';

const NAV_ITEMS = [
  { to: '/', label: 'Home', icon: Home, end: true },
  { to: '/search', label: 'Search', icon: Search },
  { to: '/track', label: 'Live Track', icon: Radar },
  { to: '/schedule', label: 'Schedule', icon: CalendarClock },
  { to: '/seats', label: 'Seats', icon: Armchair },
  { to: '/assistant', label: 'AI Copilot', icon: Sparkles },
  { to: '/admin', label: 'Admin', icon: ShieldCheck },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { isSimulating, trains } = useRail();
  const delayedCount = trains.filter((t) => t.delayMinutes > 0).length;

  return (
    <header className="sticky top-0 z-50 border-b border-electric-400/15 bg-navy-950/80 backdrop-blur-xl no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="relative h-9 w-9 rounded-xl bg-gradient-to-br from-electric-500 to-blue-700 flex items-center justify-center shadow-glow group-hover:shadow-glow-strong transition-shadow">
            <TrainFront className="h-5 w-5 text-white" />
            <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 border-2 border-navy-950 animate-pulse" />
          </div>
          <div className="leading-none">
            <span className="font-display font-bold text-lg text-white tracking-tight">
              Rail<span className="text-electric-400">Pulse</span>
            </span>
            <span className="block text-[10px] font-mono uppercase tracking-[0.18em] text-electric-300/80 mt-0.5">
              AI Rail OS
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1 rounded-2xl bg-navy-900/70 border border-white/5 p-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-medium transition-all duration-200 whitespace-nowrap ${
                  isActive
                    ? 'bg-gradient-to-r from-electric-600/80 to-blue-600/80 text-white shadow-glow'
                    : 'text-slate-300 hover:text-white hover:bg-white/5'
                }`
              }
            >
              <Icon className="h-3.5 w-3.5" />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Live Telemetry Indicator & Mobile Toggle */}
        <div className="flex items-center gap-2.5">
          <Link
            to="/track"
            className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-navy-900/80 border border-electric-400/20 text-[11px] font-mono text-slate-200 hover:border-electric-400/50 transition-colors"
            title="Live network status"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                isSimulating ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'
              }`}
            />
            <span>{trains.length} Active</span>
            {delayedCount > 0 && (
              <span className="text-amber-300 border-l border-white/10 pl-2">
                {delayedCount} Delayed
              </span>
            )}
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden h-10 w-10 rounded-xl bg-navy-900/80 border border-electric-400/20 flex items-center justify-center text-slate-200 hover:text-white hover:border-electric-400/40 transition-colors"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="lg:hidden border-t border-electric-400/15 bg-navy-950/95 backdrop-blur-xl px-4 py-3 animate-fade-in-up">
          <div className="grid grid-cols-2 gap-2">
            {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-sm font-medium border transition-all ${
                    isActive
                      ? 'bg-electric-600/25 border-electric-400/50 text-white'
                      : 'bg-navy-900/60 border-white/5 text-slate-300 hover:text-white hover:bg-navy-800/70'
                  }`
                }
              >
                <Icon className="h-4 w-4 text-electric-400" />
                {label}
              </NavLink>
            ))}
          </div>
        </div>
      )}
    </header>
  );
}
