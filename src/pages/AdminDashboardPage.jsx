import React, { useState, useMemo } from 'react';
import {
  ShieldCheck,
  TrainFront,
  CheckCircle2,
  AlertTriangle,
  Users,
  Plus,
  Pencil,
  Trash2,
  Search,
  RotateCcw,
  X,
  Clock,
} from 'lucide-react';
import { useRail } from '../context/RailContext';
import { ANALYTICS_TRENDS, STATIONS, getStation } from '../data/railData';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import { AreaTrendChart, HorizontalBarList } from '../components/MiniCharts';

const EMPTY_FORM = {
  number: '',
  name: '',
  type: 'High-Speed Express',
  corridor: 'Northern Corridor',
  origin: 'NDLS',
  destination: 'MMCT',
  departure: '08:00',
  arrival: '22:00',
  duration: '14h 00m',
  distance: 1384,
  status: 'On Time',
  delayMinutes: 0,
  speedKmh: 120,
  occupancy: 80,
};

export default function AdminDashboardPage() {
  const { trains, alerts, addTrain, updateTrain, deleteTrain, resolveAlert, resetDemoData } =
    useRail();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTrain, setEditingTrain] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [formError, setFormError] = useState('');

  const stationOptions = useMemo(
    () => Object.values(STATIONS).sort((a, b) => a.city.localeCompare(b.city)),
    []
  );

  const filteredTrains = useMemo(() => {
    const q = search.trim().toLowerCase();
    return trains.filter((t) => {
      const matchQ =
        !q ||
        t.number.toLowerCase().includes(q) ||
        t.name.toLowerCase().includes(q) ||
        t.corridor.toLowerCase().includes(q);
      const matchStatus = statusFilter === 'All' || t.status === statusFilter;
      return matchQ && matchStatus;
    });
  }, [trains, search, statusFilter]);

  const onTimeCount = trains.filter((t) => t.status === 'On Time' || t.status === 'Boarding').length;
  const otp = Math.round((onTimeCount / Math.max(1, trains.length)) * 100);
  const activeAlerts = alerts.filter((a) => a.status === 'active');
  const avgOccupancy = Math.round(
    trains.reduce((acc, t) => acc + t.occupancy, 0) / Math.max(1, trains.length)
  );

  const openAddModal = () => {
    setEditingTrain(null);
    setForm(EMPTY_FORM);
    setFormError('');
    setModalOpen(true);
  };

  const openEditModal = (train) => {
    setEditingTrain(train);
    setForm({
      number: train.number,
      name: train.name,
      type: train.type,
      corridor: train.corridor,
      origin: train.origin,
      destination: train.destination,
      departure: train.departure,
      arrival: train.arrival,
      duration: train.duration,
      distance: train.distance,
      status: train.status,
      delayMinutes: train.delayMinutes,
      speedKmh: train.speedKmh,
      occupancy: train.occupancy,
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.number.trim() || !form.name.trim()) {
      setFormError('Train number and train name are required.');
      return;
    }
    if (form.origin === form.destination) {
      setFormError('Origin and destination must be different stations.');
      return;
    }

    if (editingTrain) {
      updateTrain(editingTrain.id, {
        ...form,
        distance: Number(form.distance),
        delayMinutes: form.status === 'On Time' || form.status === 'Boarding' ? 0 : Number(form.delayMinutes),
        speedKmh: Number(form.speedKmh),
        occupancy: Number(form.occupancy),
      });
    } else {
      const newTrain = {
        id: `tr-${Date.now()}`,
        ...form,
        distance: Number(form.distance) || 600,
        delayMinutes: form.status === 'On Time' ? 0 : Number(form.delayMinutes) || 0,
        speedKmh: Number(form.speedKmh) || 110,
        maxSpeedKmh: 160,
        occupancy: Number(form.occupancy) || 75,
        progress: 0.25,
        currentStationIndex: 0,
        nextStation: form.destination,
        etaNext: '45 min',
        temperatureC: 22,
        coaches: 18,
        powerSource: 'Electric WAP-7',
        days: ['Daily'],
        punctualityScore: 95,
        route: [
          { station: form.origin, arr: 'Source', dep: form.departure, halt: '—', platform: 2, day: 1, dist: 0, delay: 0, state: 'departed' },
          { station: form.destination, arr: form.arrival, dep: 'Dest', halt: '—', platform: 4, day: 1, dist: Number(form.distance) || 600, delay: Number(form.delayMinutes) || 0, state: 'approaching' },
        ],
        classes: {
          '2A': { name: 'AC 2-Tier', fare: 2450, available: 16, total: 96, status: 'AVL 16' },
          '3A': { name: 'AC 3-Tier', fare: 1680, available: 38, total: 240, status: 'AVL 38' },
          SL: { name: 'Sleeper Class', fare: 640, available: 54, total: 420, status: 'AVL 54' },
        },
      };
      addTrain(newTrain);
    }
    setModalOpen(false);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-widest text-electric-400 flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5" />
            Operations Control Center
          </p>
          <h1 className="mt-1 text-3xl sm:text-4xl font-display font-bold text-white">
            Admin Dashboard
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Monitor fleet KPIs, add or modify train records, adjust live delays, and resolve advisories.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button type="button" onClick={resetDemoData} className="btn-secondary text-xs py-2">
            <RotateCcw className="h-3.5 w-3.5" />
            Reset Demo
          </button>
          <button type="button" onClick={openAddModal} className="btn-primary text-xs py-2">
            <Plus className="h-4 w-4" />
            Add New Train
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={TrainFront}
          label="Managed Fleet"
          value={trains.length}
          subtitle="Live synced across app"
          trend="+3.8%"
          accent="electric"
        />
        <StatCard
          icon={CheckCircle2}
          label="On-Time Performance"
          value={`${otp}%`}
          subtitle={`${onTimeCount} of ${trains.length} punctual`}
          trend="+2.4%"
          accent="emerald"
        />
        <StatCard
          icon={Users}
          label="Avg Fleet Load"
          value={`${avgOccupancy}%`}
          subtitle="178k daily passengers"
          trend="+5.1%"
          accent="electric"
        />
        <StatCard
          icon={AlertTriangle}
          label="Open Alerts"
          value={activeAlerts.length}
          subtitle="Click below to resolve"
          trend={activeAlerts.length > 0 ? `${activeAlerts.length} open` : 'Clear'}
          accent={activeAlerts.length > 0 ? 'amber' : 'emerald'}
        />
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 glass-panel p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-display font-semibold text-white">7-Day Punctuality</h2>
              <p className="text-xs text-slate-400">On-time arrival percentage</p>
            </div>
            <span className="text-xs font-mono text-emerald-300 bg-emerald-500/10 border border-emerald-400/25 px-2.5 py-1 rounded-full">
              Avg 92.8%
            </span>
          </div>
          <AreaTrendChart data={ANALYTICS_TRENDS.punctuality} unit="%" color="#00c2ff" minVal={84} maxVal={100} />
        </div>

        <div className="lg:col-span-4 glass-panel p-5 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-display font-semibold text-white">Passenger Volume</h2>
              <p className="text-xs text-slate-400">Daily ridership (thousands)</p>
            </div>
            <span className="text-xs font-mono text-electric-300">+9.2%</span>
          </div>
          <AreaTrendChart data={ANALYTICS_TRENDS.passengers} unit="k" color="#3b82f6" minVal={130} maxVal={210} />
        </div>

        <div className="lg:col-span-3 glass-panel p-5 space-y-4">
          <div>
            <h2 className="text-base font-display font-semibold text-white">Revenue Mix</h2>
            <p className="text-xs text-slate-400">Share by travel class</p>
          </div>
          <HorizontalBarList items={ANALYTICS_TRENDS.classRevenue} suffix="%" />
        </div>
      </div>

      {/* Fleet Management Table */}
      <div className="glass-panel overflow-hidden">
        <div className="p-5 border-b border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-display font-semibold text-white">Train Fleet Management</h2>
            <p className="text-xs text-slate-400">
              Changes instantly update Live Tracker, Search, Schedules, and AI Copilot.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter # or name..."
                className="bg-navy-950/70 border border-electric-400/20 rounded-xl pl-8 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-electric-400 w-44"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-navy-950/70 border border-electric-400/20 rounded-xl px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-electric-400"
            >
              <option value="All" className="bg-navy-900">All Statuses</option>
              <option value="On Time" className="bg-navy-900">On Time</option>
              <option value="Slight Delay" className="bg-navy-900">Slight Delay</option>
              <option value="Delayed" className="bg-navy-900">Delayed</option>
              <option value="Boarding" className="bg-navy-900">Boarding</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-navy-950/70 border-b border-white/10 text-[11px] font-mono uppercase tracking-wider text-slate-400">
                <th className="py-3 px-4">Train</th>
                <th className="py-3 px-4">Route</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Speed</th>
                <th className="py-3 px-4">Load</th>
                <th className="py-3 px-4 text-right">Quick Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5 text-sm">
              {filteredTrains.map((train) => (
                <tr key={train.id} className="hover:bg-white/[0.03] transition-colors">
                  <td className="py-3.5 px-4">
                    <span className="font-mono text-xs text-electric-300 font-bold">
                      #{train.number}
                    </span>
                    <p className="font-semibold text-white">{train.name}</p>
                    <p className="text-[11px] text-slate-400">{train.corridor}</p>
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs text-slate-200 whitespace-nowrap">
                    {getStation(train.origin).code} → {getStation(train.destination).code}
                    <span className="block text-[11px] text-slate-400">
                      {train.departure} – {train.arrival}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <StatusBadge status={train.status} delayMinutes={train.delayMinutes} compact />
                  </td>
                  <td className="py-3.5 px-4 font-mono text-xs text-white whitespace-nowrap">
                    {train.speedKmh} km/h
                  </td>
                  <td className="py-3.5 px-4 w-32">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 rounded-full bg-navy-950 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-electric-400"
                          style={{ width: `${train.occupancy}%` }}
                        />
                      </div>
                      <span className="font-mono text-xs text-slate-300">{train.occupancy}%</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center justify-end gap-1.5 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() =>
                          updateTrain(train.id, { status: 'On Time', delayMinutes: 0 })
                        }
                        title="Mark On Time"
                        className="px-2 py-1 rounded-lg text-[11px] bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-300 border border-emerald-400/25"
                      >
                        On Time
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const nextDelay = (train.delayMinutes || 0) + 15;
                          updateTrain(train.id, {
                            delayMinutes: nextDelay,
                            status: nextDelay >= 30 ? 'Delayed' : 'Slight Delay',
                          });
                        }}
                        title="Add 15 min delay"
                        className="px-2 py-1 rounded-lg text-[11px] bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border border-amber-400/25 inline-flex items-center gap-1"
                      >
                        <Clock className="h-3 w-3" />
                        +15m
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditModal(train)}
                        title="Edit Train"
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-electric-500/20 text-slate-200 hover:text-electric-300 border border-white/10"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleteTarget(train)}
                        title="Delete Train"
                        className="p-1.5 rounded-lg bg-white/5 hover:bg-rose-500/20 text-slate-200 hover:text-rose-300 border border-white/10"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Operational Alerts Queue */}
      <div className="glass-panel p-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-display font-semibold text-white flex items-center gap-2">
            <AlertTriangle className="h-4 w-4 text-amber-300" />
            System Advisories & Incident Log
          </h2>
          <span className="text-xs font-mono text-slate-400">
            {activeAlerts.length} active / {alerts.length} total
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {alerts.map((alert) => {
            const resolved = alert.status === 'resolved';
            return (
              <div
                key={alert.id}
                className={`rounded-xl p-4 border transition-all ${
                  resolved
                    ? 'bg-navy-950/40 border-white/5 opacity-65'
                    : 'bg-navy-950/80 border-amber-400/25'
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-[11px] font-mono">
                      <span className="text-electric-300">#{alert.trainNumber}</span>
                      <span className="text-slate-500">•</span>
                      <span className="text-slate-400">{alert.time}</span>
                    </div>
                    <h3 className="text-sm font-semibold text-white">{alert.title}</h3>
                    <p className="text-xs text-slate-400 leading-relaxed">{alert.detail}</p>
                  </div>
                  {resolved ? (
                    <span className="text-[11px] font-mono text-emerald-300 shrink-0 flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Resolved
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => resolveAlert(alert.id)}
                      className="text-xs px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-400/30 text-emerald-300 shrink-0"
                    >
                      Resolve
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-md">
          <form
            onSubmit={handleSave}
            className="glass-panel border-electric-400/35 max-w-lg w-full p-6 space-y-4 animate-fade-in-up max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-display font-bold text-xl text-white">
                {editingTrain ? `Edit Train #${editingTrain.number}` : 'Add New Train Service'}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {formError && (
              <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-400/30 rounded-xl px-3 py-2">
                {formError}
              </p>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="text-slate-400 block mb-1">Train Number</label>
                <input
                  className="glass-input"
                  value={form.number}
                  onChange={(e) => setForm({ ...form, number: e.target.value })}
                  placeholder="e.g. 20901"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Train Type</label>
                <select
                  className="glass-input"
                  value={form.type}
                  onChange={(e) => setForm({ ...form, type: e.target.value })}
                >
                  <option className="bg-navy-900">High-Speed Express</option>
                  <option className="bg-navy-900">Superfast</option>
                  <option className="bg-navy-900">Intercity</option>
                  <option className="bg-navy-900">Sleeper Express</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="text-slate-400 block mb-1">Train Name</label>
                <input
                  className="glass-input"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Gandhinagar Vande Bharat"
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Origin Station</label>
                <select
                  className="glass-input"
                  value={form.origin}
                  onChange={(e) => setForm({ ...form, origin: e.target.value })}
                >
                  {stationOptions.map((s) => (
                    <option key={s.code} value={s.code} className="bg-navy-900">
                      {s.city} ({s.code})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Destination Station</label>
                <select
                  className="glass-input"
                  value={form.destination}
                  onChange={(e) => setForm({ ...form, destination: e.target.value })}
                >
                  {stationOptions.map((s) => (
                    <option key={s.code} value={s.code} className="bg-navy-900">
                      {s.city} ({s.code})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Departure</label>
                <input
                  type="time"
                  className="glass-input"
                  value={form.departure}
                  onChange={(e) => setForm({ ...form, departure: e.target.value })}
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Arrival</label>
                <input
                  type="time"
                  className="glass-input"
                  value={form.arrival}
                  onChange={(e) => setForm({ ...form, arrival: e.target.value })}
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Status</label>
                <select
                  className="glass-input"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  <option className="bg-navy-900">On Time</option>
                  <option className="bg-navy-900">Slight Delay</option>
                  <option className="bg-navy-900">Delayed</option>
                  <option className="bg-navy-900">Boarding</option>
                </select>
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Delay (minutes)</label>
                <input
                  type="number"
                  min="0"
                  className="glass-input"
                  value={form.delayMinutes}
                  onChange={(e) => setForm({ ...form, delayMinutes: e.target.value })}
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Speed (km/h)</label>
                <input
                  type="number"
                  min="0"
                  max="200"
                  className="glass-input"
                  value={form.speedKmh}
                  onChange={(e) => setForm({ ...form, speedKmh: e.target.value })}
                />
              </div>
              <div>
                <label className="text-slate-400 block mb-1">Occupancy (%)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  className="glass-input"
                  value={form.occupancy}
                  onChange={(e) => setForm({ ...form, occupancy: e.target.value })}
                />
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="btn-secondary text-xs"
              >
                Cancel
              </button>
              <button type="submit" className="btn-primary text-xs">
                {editingTrain ? 'Save Changes' : 'Create Train Service'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-md">
          <div className="glass-panel border-rose-400/35 max-w-sm w-full p-6 space-y-4 animate-fade-in-up">
            <h3 className="font-display font-bold text-lg text-white">Remove Train Service?</h3>
            <p className="text-sm text-slate-300">
              Are you sure you want to delete{' '}
              <strong className="text-white">
                #{deleteTarget.number} {deleteTarget.name}
              </strong>{' '}
              from the active fleet?
            </p>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="btn-secondary text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteTrain(deleteTarget.id);
                  setDeleteTarget(null);
                }}
                className="px-4 py-2 rounded-xl text-xs font-medium bg-rose-600 hover:bg-rose-500 text-white transition-colors"
              >
                Delete Train
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
