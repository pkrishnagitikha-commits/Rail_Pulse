import React from 'react';
import { Link } from 'react-router-dom';
import { TrainFront, Activity, Sparkles } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-electric-400/15 bg-navy-950/70 backdrop-blur-lg mt-16 no-print">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 space-y-3">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-electric-500 to-blue-700 flex items-center justify-center">
                <TrainFront className="h-4 w-4 text-white" />
              </div>
              <span className="font-display font-bold text-lg text-white">
                Rail<span className="text-electric-400">Pulse</span> AI
              </span>
            </Link>
            <p className="text-sm text-slate-400 max-w-md leading-relaxed">
              Next-generation railway operations and passenger experience platform featuring live
              corridor telemetry, predictive delay routing, interactive seat availability, and an
              AI railway assistant.
            </p>
            <div className="inline-flex items-center gap-2 text-xs font-mono text-emerald-300 bg-emerald-500/10 border border-emerald-400/25 px-3 py-1.5 rounded-full">
              <Activity className="h-3.5 w-3.5 animate-pulse" />
              All Demo Subsystems Operational · Sample Live Feed Active
            </div>
          </div>

          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-electric-300 mb-3">
              Passenger Suite
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link to="/search" className="hover:text-white transition-colors">Train Search</Link></li>
              <li><Link to="/track" className="hover:text-white transition-colors">Live Tracking Map</Link></li>
              <li><Link to="/schedule" className="hover:text-white transition-colors">Timetables & Schedules</Link></li>
              <li><Link to="/seats" className="hover:text-white transition-colors">Seat Availability</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-mono uppercase tracking-wider text-electric-300 mb-3">
              Intelligence & Ops
            </h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li>
                <Link to="/assistant" className="hover:text-white transition-colors inline-flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-electric-400" />
                  AI Railway Copilot
                </Link>
              </li>
              <li><Link to="/admin" className="hover:text-white transition-colors">Admin Control Center</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} RailPulse AI — Train Management System Demo.</p>
          <p>Simulated dataset for interactive demonstration (no live railway API required).</p>
        </div>
      </div>
    </footer>
  );
}
