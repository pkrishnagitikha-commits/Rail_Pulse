import React, { useState } from 'react';
import {
  STATIONS,
  NETWORK_CORRIDORS,
  getStation,
  getTrainCoordinates,
  getRoutePolyline,
} from '../data/railData';

export default function RouteMap({
  trains = [],
  selectedTrain,
  onSelectTrain,
  showAllTrains = true,
  heightClass = 'h-[420px] sm:h-[490px]',
}) {
  const [hoveredStation, setHoveredStation] = useState(null);
  const [hoveredTrain, setHoveredTrain] = useState(null);

  const visibleTrains = showAllTrains
    ? trains
    : selectedTrain
      ? [selectedTrain]
      : trains.slice(0, 1);

  const selectedRouteStations = new Set(
    selectedTrain ? (selectedTrain.route || []).map((r) => r.station) : []
  );

  return (
    <div className={`relative w-full ${heightClass} rounded-2xl overflow-hidden bg-navy-950/90 border border-electric-400/20 rail-grid-bg`}>
      {/* Ambient radial spotlight */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_45%,rgba(0,194,255,0.12),transparent_62%)]" />

      <svg viewBox="80 60 840 500" className="w-full h-full relative z-10 select-none">
        <defs>
          <filter id="glowBlue" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation="4" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="glowStrong" x="-60%" y="-60%" width="220%" height="220%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Base stylized landmass silhouette for visual grounding */}
        <path
          d="M320,85 L420,95 L530,130 L640,175 L775,215 L880,255 L830,335 L735,410 L655,500 L560,535 L440,540 L345,495 L235,455 L150,355 L195,220 L270,135 Z"
          fill="rgba(15, 33, 68, 0.42)"
          stroke="rgba(56, 189, 248, 0.14)"
          strokeWidth="1.5"
        />

        {/* All network corridors */}
        {NETWORK_CORRIDORS.map(([a, b]) => {
          const sa = getStation(a);
          const sb = getStation(b);
          return (
            <line
              key={`${a}-${b}`}
              x1={sa.x}
              y1={sa.y}
              x2={sb.x}
              y2={sb.y}
              stroke="rgba(56, 189, 248, 0.22)"
              strokeWidth="2"
            />
          );
        })}

        {/* Selected train active highlighted route */}
        {selectedTrain && selectedTrain.route?.length >= 2 && (
          <g>
            <polyline
              points={getRoutePolyline(selectedTrain)}
              fill="none"
              stroke="rgba(0, 194, 255, 0.28)"
              strokeWidth="9"
              strokeLinecap="round"
              strokeLinejoin="round"
              filter="url(#glowBlue)"
            />
            <polyline
              points={getRoutePolyline(selectedTrain)}
              fill="none"
              stroke="#00c2ff"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="route-pulse-line"
            />
          </g>
        )}

        {/* Stations */}
        {Object.values(STATIONS).map((st) => {
          const inRoute = selectedRouteStations.has(st.code);
          const isHovered = hoveredStation?.code === st.code;
          return (
            <g
              key={st.code}
              className="cursor-pointer"
              onMouseEnter={() => setHoveredStation(st)}
              onMouseLeave={() => setHoveredStation(null)}
            >
              {inRoute && (
                <circle
                  cx={st.x}
                  cy={st.y}
                  r="11"
                  fill="rgba(0, 194, 255, 0.16)"
                  stroke="#38bdf8"
                  strokeWidth="1"
                />
              )}
              <circle
                cx={st.x}
                cy={st.y}
                r={inRoute || isHovered ? 5.5 : st.major ? 4 : 3}
                fill={inRoute ? '#00c2ff' : st.major ? '#e2e8f0' : '#64748b'}
                stroke="#040914"
                strokeWidth="1.5"
              />
              {(st.major || inRoute || isHovered) && (
                <text
                  x={st.x + 8}
                  y={st.y + 4}
                  className={`text-[10px] font-mono pointer-events-none ${
                    inRoute || isHovered ? 'fill-white font-bold' : 'fill-slate-300/80'
                  }`}
                >
                  {st.city}
                </text>
              )}
            </g>
          );
        })}

        {/* Animated live train markers */}
        {visibleTrains.map((train) => {
          const pos = getTrainCoordinates(train);
          const isSelected = selectedTrain?.id === train.id;
          const isDelayed = train.status === 'Delayed';
          const isSlight = train.status === 'Slight Delay';
          const color = isDelayed ? '#fb7185' : isSlight ? '#fbbf24' : '#00c2ff';

          return (
            <g
              key={train.id}
              transform={`translate(${pos.x}, ${pos.y})`}
              className="cursor-pointer transition-transform duration-700 ease-linear"
              onClick={() => onSelectTrain && onSelectTrain(train)}
              onMouseEnter={() => setHoveredTrain(train)}
              onMouseLeave={() => setHoveredTrain(null)}
            >
              {/* Pulsing radar ring */}
              <circle
                r={isSelected ? 16 : 11}
                fill={color}
                opacity="0.22"
                className="animate-ping"
                style={{ animationDuration: '2.6s' }}
              />
              <circle
                r={isSelected ? 9.5 : 7}
                fill={color}
                stroke="#040914"
                strokeWidth="2.5"
                filter="url(#glowStrong)"
              />
              <circle r={isSelected ? 3.5 : 2.5} fill="#ffffff" />

              {/* Persistent label for selected train */}
              {isSelected && (
                <g transform="translate(0, -24)">
                  <rect
                    x="-42"
                    y="-14"
                    width="84"
                    height="22"
                    rx="7"
                    fill="#071024"
                    stroke={color}
                    strokeWidth="1.2"
                  />
                  <text
                    x="0"
                    y="1"
                    textAnchor="middle"
                    className="fill-white text-[10px] font-mono font-bold"
                  >
                    #{train.number} · {train.speedKmh}kph
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>

      {/* Station Hover Tooltip */}
      {hoveredStation && (
        <div className="pointer-events-none absolute top-4 left-4 z-20 glass-panel px-3.5 py-2.5 border-electric-400/35 animate-fade-in-up">
          <p className="text-xs font-mono text-electric-300 font-semibold">
            {hoveredStation.code} · {hoveredStation.zone} Zone
          </p>
          <p className="text-sm font-display font-semibold text-white">{hoveredStation.name}</p>
          <p className="text-[11px] text-slate-400">{hoveredStation.platforms} active platforms</p>
        </div>
      )}

      {/* Train Hover Tooltip */}
      {hoveredTrain && !hoveredStation && (
        <div className="pointer-events-none absolute top-4 right-4 z-20 glass-panel px-3.5 py-2.5 border-electric-400/40 animate-fade-in-up max-w-[230px]">
          <div className="flex items-center justify-between gap-3">
            <span className="font-mono text-xs font-bold text-electric-300">
              #{hoveredTrain.number}
            </span>
            <span className="text-[11px] font-mono text-emerald-300">
              {hoveredTrain.speedKmh} km/h
            </span>
          </div>
          <p className="text-sm font-display font-semibold text-white truncate mt-0.5">
            {hoveredTrain.name}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            {hoveredTrain.status} · Next: {getStation(hoveredTrain.nextStation).city}
          </p>
        </div>
      )}

      {/* Legend */}
      <div className="absolute bottom-3 left-3 right-3 z-20 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="glass-panel px-3 py-1.5 flex items-center gap-4 text-[11px] text-slate-300 border-white/10">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-electric-500" />
            On Time / Boarding
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            Slight Delay
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400" />
            Delayed
          </span>
        </div>
        <div className="glass-panel px-3 py-1.5 text-[11px] font-mono text-slate-400 border-white/10 hidden sm:block">
          Click any train beacon to focus corridor
        </div>
      </div>
    </div>
  );
}
