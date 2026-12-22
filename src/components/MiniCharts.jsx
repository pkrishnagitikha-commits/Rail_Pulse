import React, { useState } from 'react';

export function AreaTrendChart({ data = [], unit = '', color = '#00c2ff', minVal, maxVal }) {
  const [hoverIdx, setHoverIdx] = useState(null);
  const width = 460;
  const height = 190;
  const padX = 34;
  const padY = 24;

  const vals = data.map((d) => d.value);
  const min = minVal !== undefined ? minVal : Math.floor(Math.min(...vals) * 0.92);
  const max = maxVal !== undefined ? maxVal : Math.ceil(Math.max(...vals) * 1.04);
  const range = Math.max(1, max - min);

  const pts = data.map((d, i) => {
    const x = padX + (i * (width - padX * 2)) / Math.max(1, data.length - 1);
    const y = height - padY - ((d.value - min) / range) * (height - padY * 2);
    return { ...d, x, y };
  });

  const linePath = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
  const areaPath = `${linePath} L ${pts[pts.length - 1].x} ${height - padY} L ${pts[0].x} ${height - padY} Z`;
  const gradId = `areaGrad-${color.replace('#', '')}`;

  return (
    <div className="relative w-full">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-48 overflow-visible">
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity="0.38" />
            <stop offset="100%" stopColor={color} stopOpacity="0.02" />
          </linearGradient>
        </defs>

        {/* Horizontal grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((frac) => {
          const y = padY + frac * (height - padY * 2);
          const v = Math.round(max - frac * range);
          return (
            <g key={frac}>
              <line
                x1={padX}
                y1={y}
                x2={width - padX}
                y2={y}
                stroke="rgba(148,163,184,0.12)"
                strokeDasharray="4 4"
              />
              <text
                x={padX - 8}
                y={y + 4}
                textAnchor="end"
                className="fill-slate-400 text-[10px] font-mono"
              >
                {v}
              </text>
            </g>
          );
        })}

        <path d={areaPath} fill={`url(#${gradId})`} />
        <path d={linePath} fill="none" stroke={color} strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />

        {pts.map((p, i) => (
          <g
            key={p.label}
            className="cursor-pointer"
            onMouseEnter={() => setHoverIdx(i)}
            onMouseLeave={() => setHoverIdx(null)}
          >
            <circle
              cx={p.x}
              cy={p.y}
              r={hoverIdx === i ? 6 : 4}
              fill="#071024"
              stroke={color}
              strokeWidth="2.5"
              className="transition-all duration-150"
            />
            <text
              x={p.x}
              y={height - 6}
              textAnchor="middle"
              className={`text-[10px] font-medium ${hoverIdx === i ? 'fill-white' : 'fill-slate-400'}`}
            >
              {p.label}
            </text>
            {hoverIdx === i && (
              <g transform={`translate(${p.x}, ${Math.max(18, p.y - 16)})`}>
                <rect x="-28" y="-18" width="56" height="22" rx="6" fill="#0f2144" stroke={color} strokeWidth="1" />
                <text x="0" y="-3" textAnchor="middle" className="fill-white text-[10px] font-mono font-semibold">
                  {p.value}
                  {unit}
                </text>
              </g>
            )}
          </g>
        ))}
      </svg>
    </div>
  );
}

export function HorizontalBarList({ items = [], suffix = '%' }) {
  return (
    <div className="space-y-3.5">
      {items.map((item) => (
        <div key={item.label} className="space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="text-slate-200 font-medium">{item.label}</span>
            <span className="font-mono text-electric-300 font-semibold">
              {item.value}
              {suffix}
            </span>
          </div>
          <div className="h-2.5 w-full rounded-full bg-navy-950/90 border border-white/5 overflow-hidden">
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{
                width: `${Math.min(100, item.value)}%`,
                background: `linear-gradient(90deg, ${item.color || '#0284c7'}, #00c2ff)`,
                boxShadow: '0 0 12px rgba(0, 194, 255, 0.35)',
              }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
