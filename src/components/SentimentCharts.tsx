import { useState } from 'react';
import { SentimentMetrics, TrendPoint } from '../types/sentiment';

interface DistributionChartProps {
  metrics: SentimentMetrics;
}

export function SentimentDistributionChart({ metrics }: DistributionChartProps) {
  const [hoveredSegment, setHoveredSegment] = useState<string | null>(null);

  if (metrics.total === 0) {
    return (
      <div className="h-60 flex items-center justify-center text-sm text-slate-500">
        Belum ada data komentar untuk divisualisasikan.
      </div>
    );
  }

  const radius = 64;
  const strokeWidth = 22;
  const circumference = 2 * Math.PI * radius;

  const posLen = (metrics.positifPct / 100) * circumference;
  const neuLen = (metrics.netralPct / 100) * circumference;
  const negLen = (metrics.negatifPct / 100) * circumference;

  const segments = [
    {
      label: 'Positif',
      count: metrics.positif,
      pct: metrics.positifPct,
      color: '#2563EB', // blue-600
      barClass: 'bg-blue-600',
      textClass: 'text-blue-700',
      dashArray: `${posLen} ${circumference}`,
      dashOffset: 0,
    },
    {
      label: 'Netral',
      count: metrics.netral,
      pct: metrics.netralPct,
      color: '#93C5FD', // blue-300
      barClass: 'bg-blue-300',
      textClass: 'text-slate-700',
      dashArray: `${neuLen} ${circumference}`,
      dashOffset: -posLen,
    },
    {
      label: 'Negatif',
      count: metrics.negatif,
      pct: metrics.negatifPct,
      color: '#DC2626', // red-600
      barClass: 'bg-red-600',
      textClass: 'text-red-700',
      dashArray: `${negLen} ${circumference}`,
      dashOffset: -(posLen + neuLen),
    },
  ];

  const activeSeg = segments.find((s) => s.label === hoveredSegment);

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      {/* Grafik Lingkaran */}
      <div className="relative w-44 h-44 shrink-0 flex items-center justify-center">
        <svg
          viewBox="0 0 180 180"
          className="w-full h-full -rotate-90"
          role="img"
          aria-label="Grafik lingkaran perbandingan sentimen"
        >
          <circle
            cx="90"
            cy="90"
            r={radius}
            fill="none"
            stroke="#EFF6FF"
            strokeWidth={strokeWidth}
          />
          {segments.map((seg) =>
            seg.pct > 0 ? (
              <circle
                key={seg.label}
                cx="90"
                cy="90"
                r={radius}
                fill="none"
                stroke={seg.color}
                strokeWidth={hoveredSegment === seg.label ? strokeWidth + 4 : strokeWidth}
                strokeDasharray={seg.dashArray}
                strokeDashoffset={seg.dashOffset}
                strokeLinecap="butt"
                className="transition-all duration-150 cursor-pointer"
                onMouseEnter={() => setHoveredSegment(seg.label)}
                onMouseLeave={() => setHoveredSegment(null)}
              />
            ) : null
          )}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none px-4">
          {activeSeg ? (
            <>
              <span className="text-xl font-display font-bold text-slate-900 tabular-nums">
                {activeSeg.pct.toFixed(1).replace('.', ',')}%
              </span>
              <span className="text-xs font-medium text-slate-600">
                {activeSeg.label}
              </span>
            </>
          ) : (
            <>
              <span className="text-2xl font-display font-bold text-slate-900 tabular-nums">
                {metrics.total}
              </span>
              <span className="text-xs text-slate-500">Komentar</span>
            </>
          )}
        </div>
      </div>

      {/* Keterangan Persentase */}
      <div className="w-full space-y-3.5">
        {segments.map((seg) => (
          <div
            key={seg.label}
            className="space-y-1.5"
            onMouseEnter={() => setHoveredSegment(seg.label)}
            onMouseLeave={() => setHoveredSegment(null)}
          >
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center gap-2">
                <span
                  className="w-3 h-3 rounded-sm shrink-0"
                  style={{ backgroundColor: seg.color }}
                />
                <span className="font-medium text-slate-800">{seg.label}</span>
              </div>
              <div className="tabular-nums text-right">
                <span className={`font-semibold ${seg.textClass}`}>
                  {seg.pct.toFixed(1).replace('.', ',')}%
                </span>
                <span className="text-slate-300 mx-1.5">·</span>
                <span className="text-slate-600 text-xs">{seg.count} data</span>
              </div>
            </div>
            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${seg.barClass}`}
                style={{ width: `${Math.max(seg.pct, seg.count > 0 ? 2 : 0)}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

interface BarChartProps {
  trend: TrendPoint[];
}

export function SentimentTrendChart({ trend }: BarChartProps) {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  if (trend.length === 0) {
    return (
      <div className="h-60 flex items-center justify-center text-sm text-slate-500">
        Belum ada data perkembangan sentimen untuk ditampilkan.
      </div>
    );
  }

  const maxBarValue = Math.max(
    ...trend.map((t) => Math.max(t.positif, t.netral, t.negatif)),
    4
  );

  const svgWidth = 580;
  const svgHeight = 230;
  const padLeft = 36;
  const padRight = 16;
  const padTop = 18;
  const padBottom = 34;
  const chartW = svgWidth - padLeft - padRight;
  const chartH = svgHeight - padTop - padBottom;

  const yTicks = 4;
  const slotWidth = chartW / trend.length;
  const groupWidth = Math.min(slotWidth * 0.72, 54);
  const barGap = 3;
  const barWidth = Math.max((groupWidth - barGap * 2) / 3, 6);

  const getY = (val: number) => padTop + chartH - (val / maxBarValue) * chartH;
  const getBarHeight = (val: number) => (val / maxBarValue) * chartH;

  const activePoint = hoveredIndex !== null ? trend[hoveredIndex] : null;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
        <div className="flex items-center gap-4">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-blue-600 inline-block" />
            Positif
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-blue-300 inline-block" />
            Netral
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-xs bg-red-600 inline-block" />
            Negatif
          </span>
        </div>
        {activePoint ? (
          <div className="text-slate-900 font-medium tabular-nums">
            {activePoint.label}: Positif {activePoint.positif} · Netral {activePoint.netral} · Negatif {activePoint.negatif}
          </div>
        ) : (
          <div className="text-slate-400">Arahkan kursor ke batang tanggal untuk detail</div>
        )}
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${svgWidth} ${svgHeight}`}
          className="w-full min-w-[420px] h-60"
          role="img"
          aria-label="Grafik batang perkembangan sentimen harian"
        >
          {/* Garis kisi horizontal */}
          {Array.from({ length: yTicks + 1 }).map((_, idx) => {
            const val = Math.round((maxBarValue / yTicks) * idx);
            const y = getY(val);
            return (
              <g key={idx}>
                <line
                  x1={padLeft}
                  y1={y}
                  x2={svgWidth - padRight}
                  y2={y}
                  stroke={idx === 0 ? '#CBD5E1' : '#E2E8F0'}
                  strokeDasharray={idx === 0 ? undefined : '3 3'}
                />
                <text
                  x={padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-400 text-[11px] font-mono"
                >
                  {val}
                </text>
              </g>
            );
          })}

          {/* Batang per tanggal */}
          {trend.map((pt, idx) => {
            const slotCenterX = padLeft + slotWidth * idx + slotWidth / 2;
            const totalBarsW = barWidth * 3 + barGap * 2;
            const startX = slotCenterX - totalBarsW / 2;
            const isHovered = hoveredIndex === idx;

            const bars = [
              { key: 'positif', val: pt.positif, color: '#2563EB', x: startX },
              { key: 'netral', val: pt.netral, color: '#93C5FD', x: startX + barWidth + barGap },
              {
                key: 'negatif',
                val: pt.negatif,
                color: '#DC2626',
                x: startX + (barWidth + barGap) * 2,
              },
            ];

            return (
              <g
                key={pt.date}
                onMouseEnter={() => setHoveredIndex(idx)}
                onMouseLeave={() => setHoveredIndex(null)}
                className="cursor-pointer"
              >
                {isHovered && (
                  <rect
                    x={slotCenterX - slotWidth * 0.44}
                    y={padTop - 4}
                    width={slotWidth * 0.88}
                    height={chartH + 8}
                    rx={6}
                    fill="#EFF6FF"
                  />
                )}

                {bars.map((bar) => {
                  const h = getBarHeight(bar.val);
                  const y = getY(bar.val);
                  return (
                    <rect
                      key={bar.key}
                      x={bar.x}
                      y={bar.val > 0 ? y : padTop + chartH - 1}
                      width={barWidth}
                      height={bar.val > 0 ? Math.max(h, 3) : 1}
                      rx={2}
                      fill={bar.val > 0 ? bar.color : '#E2E8F0'}
                    />
                  );
                })}

                {/* Area interaksi penuh */}
                <rect
                  x={padLeft + slotWidth * idx}
                  y={padTop}
                  width={slotWidth}
                  height={chartH + padBottom}
                  fill="transparent"
                />

                <text
                  x={slotCenterX}
                  y={svgHeight - 10}
                  textAnchor="middle"
                  className={`text-[11px] ${
                    isHovered ? 'fill-blue-700 font-semibold' : 'fill-slate-500'
                  }`}
                >
                  {pt.label}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
