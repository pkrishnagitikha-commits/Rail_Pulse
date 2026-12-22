import React, { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Armchair,
  CheckCircle2,
  Calendar,
  Users,
  TicketCheck,
  X,
  Info,
} from 'lucide-react';
import { useRail } from '../context/RailContext';
import { getStation, generateSeatLayout } from '../data/railData';

function getNextDates(count = 6) {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return Array.from({ length: count }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() + i);
    return {
      iso: d.toISOString().slice(0, 10),
      day: i === 0 ? 'Today' : days[d.getDay()],
      label: `${d.getDate()} ${months[d.getMonth()]}`,
      seed: i + 1,
    };
  });
}

export default function SeatAvailabilityPage() {
  const { trains, addToast } = useRail();
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedNum = searchParams.get('train');

  const dates = useMemo(() => getNextDates(6), []);
  const [selectedNum, setSelectedNum] = useState(requestedNum || trains[0]?.number || '');
  const [selectedDateIdx, setSelectedDateIdx] = useState(0);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [passengerCount, setPassengerCount] = useState(2);
  const [bookingModal, setBookingModal] = useState(null);

  useEffect(() => {
    if (requestedNum) setSelectedNum(requestedNum);
  }, [requestedNum]);

  const train = trains.find((t) => t.number === selectedNum) || trains[0];
  const classEntries = useMemo(() => Object.entries(train?.classes || {}), [train]);

  useEffect(() => {
    if (classEntries.length > 0 && !train?.classes?.[selectedClass]) {
      setSelectedClass(classEntries[0][0]);
      setSelectedSeats([]);
    }
  }, [train, selectedClass, classEntries]);

  const seatLayout = useMemo(
    () => generateSeatLayout(selectedClass || '3A', dates[selectedDateIdx].seed + Number(train?.number?.slice(-1) || 1)),
    [selectedClass, dates, selectedDateIdx, train]
  );

  if (!train) return null;

  const activeClassInfo = train.classes[selectedClass] || classEntries[0]?.[1];
  const activeCode = train.classes[selectedClass] ? selectedClass : classEntries[0]?.[0];
  const totalFare = (activeClassInfo?.fare || 0) * Math.max(1, selectedSeats.length || passengerCount);

  const toggleSeat = (seat) => {
    if (seat.booked) return;
    setSelectedSeats((prev) => {
      if (prev.includes(seat.label)) return prev.filter((s) => s !== seat.label);
      if (prev.length >= 6) {
        addToast('Maximum 6 seats per reservation preview', 'warning');
        return prev;
      }
      return [...prev, seat.label];
    });
  };

  const handleConfirmPreview = () => {
    const pnr = `RP${Math.floor(10000000 + Math.random() * 89999999)}`;
    setBookingModal({
      pnr,
      train,
      date: dates[selectedDateIdx],
      classCode: activeCode,
      className: activeClassInfo.name,
      seats: selectedSeats.length > 0 ? selectedSeats : ['Auto-assigned'],
      passengers: selectedSeats.length || passengerCount,
      totalFare,
    });
    addToast(`Preview reservation generated · PNR ${pnr}`, 'success');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      {/* Header */}
      <div>
        <p className="text-xs font-mono uppercase tracking-widest text-electric-400">
          Coach Capacity & Berth Selection
        </p>
        <h1 className="mt-1 text-3xl sm:text-4xl font-display font-bold text-white">
          Seat Availability
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Check live availability across travel classes, compare fares, and select seats inside the interactive coach layout.
        </p>
      </div>

      {/* Controls Bar */}
      <div className="glass-panel p-5 border-electric-400/25 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-6">
            <label className="text-[11px] font-mono uppercase text-slate-400 block mb-1.5">
              Select Train
            </label>
            <select
              value={train.number}
              onChange={(e) => {
                setSelectedNum(e.target.value);
                setSelectedSeats([]);
                setSearchParams({ train: e.target.value });
              }}
              className="glass-input"
            >
              {trains.map((t) => (
                <option key={t.id} value={t.number} className="bg-navy-900">
                  #{t.number} — {t.name} ({getStation(t.origin).city} → {getStation(t.destination).city})
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <label className="text-[11px] font-mono uppercase text-slate-400 block mb-1.5">
              Passengers
            </label>
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-electric-400 shrink-0" />
              <select
                value={passengerCount}
                onChange={(e) => setPassengerCount(Number(e.target.value))}
                className="glass-input"
              >
                {[1, 2, 3, 4, 5, 6].map((n) => (
                  <option key={n} value={n} className="bg-navy-900">
                    {n} Passenger{n > 1 ? 's' : ''}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="md:col-span-3 text-xs text-slate-400 bg-navy-950/60 border border-white/5 rounded-xl p-3">
            <p className="font-mono text-electric-300 font-semibold">
              {getStation(train.origin).code} → {getStation(train.destination).code}
            </p>
            <p className="mt-0.5">
              {train.departure} – {train.arrival} ({train.duration})
            </p>
          </div>
        </div>

        {/* Date Selector Strip */}
        <div className="space-y-2">
          <p className="text-[11px] font-mono uppercase text-slate-400 flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-electric-400" />
            Travel Date
          </p>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
            {dates.map((d, idx) => (
              <button
                key={d.iso}
                type="button"
                onClick={() => {
                  setSelectedDateIdx(idx);
                  setSelectedSeats([]);
                }}
                className={`rounded-xl p-2.5 border text-center transition-all ${
                  selectedDateIdx === idx
                    ? 'bg-electric-500/20 border-electric-400/60 text-white shadow-glow'
                    : 'bg-navy-950/60 border-white/10 text-slate-300 hover:border-electric-400/35'
                }`}
              >
                <p className="text-[11px] text-slate-400">{d.day}</p>
                <p className="font-mono text-xs font-bold mt-0.5">{d.label}</p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content: Class Cards + Coach Seat Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Class Cards & Fare Summary */}
        <div className="lg:col-span-5 space-y-4">
          <h2 className="text-base font-display font-semibold text-white">Available Classes</h2>
          <div className="space-y-3">
            {classEntries.map(([code, info]) => {
              const isActive = code === activeCode;
              const isWL = info.status.startsWith('WL');
              const isRAC = info.status.startsWith('RAC');
              const statusColor = isWL
                ? 'text-rose-300 bg-rose-500/15 border-rose-400/30'
                : isRAC
                  ? 'text-amber-300 bg-amber-500/15 border-amber-400/30'
                  : 'text-emerald-300 bg-emerald-500/15 border-emerald-400/30';

              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => {
                    setSelectedClass(code);
                    setSelectedSeats([]);
                  }}
                  className={`w-full text-left glass-panel p-4 border transition-all ${
                    isActive
                      ? 'border-electric-400/60 bg-electric-600/15 shadow-glow'
                      : 'border-white/10 hover:border-electric-400/35'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-bold text-white px-2 py-0.5 rounded bg-navy-950/80 border border-electric-400/30">
                          {code}
                        </span>
                        <span className="text-sm font-semibold text-slate-200">{info.name}</span>
                      </div>
                      <p className="mt-2 text-xs text-slate-400">
                        {info.total} total berths/seats in rake
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="font-mono text-lg font-bold text-white">
                        ₹{info.fare.toLocaleString()}
                      </p>
                      <span
                        className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[11px] font-mono font-semibold border ${statusColor}`}
                      >
                        {info.status}
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Summary Card */}
          <div className="glass-panel p-5 border-electric-400/30 space-y-4">
            <h3 className="text-sm font-display font-semibold text-white">Reservation Summary</h3>
            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-slate-400">
                <span>Selected Class</span>
                <span className="text-white font-mono">
                  {activeCode} — {activeClassInfo?.name}
                </span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Date</span>
                <span className="text-white font-mono">
                  {dates[selectedDateIdx].day}, {dates[selectedDateIdx].label}
                </span>
              </div>
              <div className="flex justify-between text-slate-400">
                <span>Selected Seats</span>
                <span className="text-electric-300 font-mono font-semibold">
                  {selectedSeats.length > 0 ? selectedSeats.join(', ') : `Auto (${passengerCount})`}
                </span>
              </div>
              <div className="pt-2 border-t border-white/10 flex justify-between items-center">
                <span className="text-slate-300 font-medium">Estimated Total Fare</span>
                <span className="font-mono text-xl font-bold text-emerald-300">
                  ₹{totalFare.toLocaleString()}
                </span>
              </div>
            </div>
            <button type="button" onClick={handleConfirmPreview} className="btn-primary w-full py-3">
              <TicketCheck className="h-4 w-4" />
              Confirm Preview Booking
            </button>
            <p className="text-[11px] text-slate-500 flex items-center gap-1.5">
              <Info className="h-3.5 w-3.5 shrink-0" />
              Simulated booking preview — no payment is charged.
            </p>
          </div>
        </div>

        {/* Interactive Coach Seat Map */}
        <div className="lg:col-span-7 glass-panel p-5 sm:p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-base font-display font-semibold text-white flex items-center gap-2">
                <Armchair className="h-4 w-4 text-electric-400" />
                Interactive Coach Map · {activeCode}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Click any available seat to reserve it for your journey preview.
              </p>
            </div>
            <div className="flex items-center gap-3 text-[11px] text-slate-300">
              <span className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded bg-navy-800 border border-electric-400/35" />
                Open
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded bg-electric-500 border border-electric-300" />
                Selected
              </span>
              <span className="flex items-center gap-1.5">
                <span className="h-3 w-3 rounded bg-slate-800 border border-slate-700" />
                Booked
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-navy-950/80 border border-electric-400/15 p-4 sm:p-6 overflow-x-auto">
            <div className="text-center mb-4">
              <span className="text-[10px] font-mono uppercase tracking-[0.22em] text-slate-500 px-4 py-1 rounded-full border border-white/10">
                Direction of Travel ↑ Engine Front
              </span>
            </div>

            <div className="space-y-2.5 max-w-md mx-auto">
              {seatLayout.map((row) => (
                <div key={row.row} className="flex items-center justify-center gap-2">
                  <span className="w-5 text-[10px] font-mono text-slate-500 text-right">
                    {row.row}
                  </span>
                  {row.seats.map((seat, idx) => {
                    if (!seat) {
                      return <div key={`aisle-${row.row}-${idx}`} className="w-8 sm:w-10" />;
                    }
                    const isSelected = selectedSeats.includes(seat.label);
                    return (
                      <button
                        key={seat.id}
                        type="button"
                        disabled={seat.booked}
                        onClick={() => toggleSeat(seat)}
                        title={`${seat.label} (${seat.type}) — ${seat.booked ? 'Booked' : 'Available'}`}
                        className={`h-10 w-12 sm:w-14 rounded-lg border text-[11px] font-mono font-semibold transition-all duration-150 ${
                          seat.booked
                            ? 'bg-slate-900/90 border-slate-800 text-slate-600 cursor-not-allowed'
                            : isSelected
                              ? 'bg-electric-500 border-electric-300 text-navy-950 shadow-glow scale-105'
                              : 'bg-navy-800/80 border-electric-400/25 text-slate-200 hover:border-electric-400 hover:bg-electric-500/20'
                        }`}
                      >
                        {seat.label}
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Modal */}
      {bookingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-950/80 backdrop-blur-md">
          <div className="glass-panel border-emerald-400/40 max-w-md w-full p-6 space-y-5 animate-fade-in-up shadow-glow">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-2xl bg-emerald-500/15 border border-emerald-400/40 flex items-center justify-center text-emerald-300">
                  <CheckCircle2 className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-lg text-white">Preview Confirmed</h3>
                  <p className="text-xs font-mono text-emerald-300">PNR: {bookingModal.pnr}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setBookingModal(null)}
                className="text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="rounded-xl bg-navy-950/70 border border-white/10 p-4 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">Train</span>
                <span className="text-white font-semibold">
                  #{bookingModal.train.number} {bookingModal.train.name}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Travel Date</span>
                <span className="text-white font-mono">
                  {bookingModal.date.day}, {bookingModal.date.label}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Class</span>
                <span className="text-white font-mono">
                  {bookingModal.classCode} · {bookingModal.className}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Seats</span>
                <span className="text-electric-300 font-mono">
                  {bookingModal.seats.join(', ')}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-white/10">
                <span className="text-slate-300">Total Preview Fare</span>
                <span className="text-emerald-300 font-mono font-bold text-sm">
                  ₹{bookingModal.totalFare.toLocaleString()}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setBookingModal(null)}
              className="btn-primary w-full"
            >
              Done
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
