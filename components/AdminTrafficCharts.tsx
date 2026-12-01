'use client';

import React, { useMemo, useState } from 'react';
import { BarChart3, Calendar, Clock, Flame, TrendingUp } from 'lucide-react';

export interface HourlyChartPoint {
  bucketIso: string;
  visits: number;
  actions: number;
}

export interface DailyChartPoint {
  dateKey: string;
  visits: number;
  linksCreated: number;
  linkClicks: number;
  toolUses: number;
}

interface AdminTrafficChartsProps {
  hourly24h?: HourlyChartPoint[];
  daily30d?: DailyChartPoint[];
}

type ChartRange = '24h' | '14d' | '30d';

function formatHourShort(iso: string, isLast: boolean): string {
  if (isLast) return 'Now';
  try {
    return new Date(iso).toLocaleTimeString('en-US', {
      hour: 'numeric',
      hour12: true,
    });
  } catch {
    return '';
  }
}

function formatHourRange(iso: string): string {
  try {
    const start = new Date(iso);
    const end = new Date(start.getTime() + 60 * 60 * 1000);
    const fmt = (d: Date) =>
      d.toLocaleTimeString('en-US', {
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
      });
    return `${fmt(start)} – ${fmt(end)}`;
  } catch {
    return iso;
  }
}

function formatDayShort(dateKey: string): string {
  try {
    const [y, m, d] = dateKey.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  } catch {
    return dateKey;
  }
}

function formatDayFull(dateKey: string): string {
  try {
    const [y, m, d] = dateKey.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return dateKey;
  }
}

export default function AdminTrafficCharts({
  hourly24h = [],
  daily30d = [],
}: AdminTrafficChartsProps) {
  const [range, setRange] = useState<ChartRange>('24h');
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);

  const normalizedHourly = useMemo(() => {
    if (hourly24h.length > 0) return hourly24h;
    const nowHour = new Date();
    nowHour.setMinutes(0, 0, 0);
    return Array.from({ length: 24 }, (_, idx) => {
      const t = new Date(nowHour.getTime() - (23 - idx) * 3600_000);
      return { bucketIso: t.toISOString(), visits: 0, actions: 0 };
    });
  }, [hourly24h]);

  const normalizedDaily = useMemo(() => {
    const base =
      daily30d.length > 0
        ? daily30d
        : Array.from({ length: 30 }, (_, idx) => {
            const d = new Date(Date.now() - (29 - idx) * 86400_000);
            const y = d.getFullYear();
            const m = String(d.getMonth() + 1).padStart(2, '0');
            const day = String(d.getDate()).padStart(2, '0');
            return {
              dateKey: `${y}-${m}-${day}`,
              visits: 0,
              linksCreated: 0,
              linkClicks: 0,
              toolUses: 0,
            };
          });
    return range === '14d' ? base.slice(-14) : base;
  }, [daily30d, range]);

  const points = useMemo(() => {
    if (range === '24h') {
      return normalizedHourly.map((h, i) => ({
        key: h.bucketIso,
        shortLabel: formatHourShort(h.bucketIso, i === normalizedHourly.length - 1),
        fullLabel: formatHourRange(h.bucketIso),
        visits: h.visits,
        subText: `${h.actions} tool/link actions`,
      }));
    }
    return normalizedDaily.map((d) => ({
      key: d.dateKey,
      shortLabel: formatDayShort(d.dateKey),
      fullLabel: formatDayFull(d.dateKey),
      visits: d.visits,
      subText: `${d.linksCreated} links • ${d.linkClicks} clicks • ${d.toolUses} tool uses`,
    }));
  }, [range, normalizedHourly, normalizedDaily]);

  const statsSummary = useMemo(() => {
    const total24h = normalizedHourly.reduce((s, p) => s + p.visits, 0);
    let peakHourPoint: HourlyChartPoint | null = null;
    for (const h of normalizedHourly) {
      if (!peakHourPoint || h.visits >= peakHourPoint.visits) {
        peakHourPoint = h;
      }
    }

    const full30 = daily30d.length > 0 ? daily30d : normalizedDaily;
    let bestDayPoint: DailyChartPoint | null = null;
    for (const d of full30) {
      if (!bestDayPoint || d.visits >= bestDayPoint.visits) {
        bestDayPoint = d;
      }
    }

    return {
      total24h,
      peakHourLabel:
        peakHourPoint && peakHourPoint.visits > 0
          ? `${formatHourRange(peakHourPoint.bucketIso)} (${peakHourPoint.visits} জন)`
          : 'এখনও ভিজিটর আসেনি (0)',
      bestDayLabel:
        bestDayPoint && bestDayPoint.visits > 0
          ? `${formatDayShort(bestDayPoint.dateKey)} — ${bestDayPoint.visits} জন ভিজিটর`
          : 'এখনও রেকর্ড হয়নি (0)',
    };
  }, [normalizedHourly, daily30d, normalizedDaily]);

  const maxVisits = useMemo(() => {
    const m = Math.max(...points.map((p) => p.visits), 0);
    return m > 0 ? m : 5;
  }, [points]);

  const peakIdx = useMemo(() => {
    let best = -1;
    let maxVal = 0;
    points.forEach((p, idx) => {
      if (p.visits > maxVal) {
        maxVal = p.visits;
        best = idx;
      }
    });
    return best;
  }, [points]);

  const activePoint =
    selectedIndex !== null && points[selectedIndex]
      ? points[selectedIndex]
      : peakIdx >= 0
        ? points[peakIdx]
        : points[points.length - 1];

  // Build 5 clean X-axis tick labels so mobile screens (320px+) NEVER overflow horizontally
  const axisTickLabels = useMemo(() => {
    if (points.length === 0) return [];
    if (points.length <= 5) return points.map((p) => p.shortLabel);
    const last = points.length - 1;
    const indices = [
      0,
      Math.round(last * 0.25),
      Math.round(last * 0.5),
      Math.round(last * 0.75),
      last,
    ];
    return indices.map((i) => points[i]?.shortLabel || '');
  }, [points]);

  // Smooth SVG polyline coordinates (viewBox 1000 x 180)
  const svgPolyline = useMemo(() => {
    if (points.length === 0) return { line: '', area: '' };
    const w = 1000;
    const h = 180;
    const padTop = 18;
    const usableH = h - padTop - 4;

    const coords = points.map((p, idx) => {
      const x = points.length === 1 ? w / 2 : (idx / (points.length - 1)) * w;
      const y = padTop + usableH - (p.visits / maxVisits) * usableH;
      return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
    });

    const line = coords.map((c) => `${c.x},${c.y}`).join(' ');
    const area = `0,${h} ${line} ${w},${h}`;
    return { line, area };
  }, [points, maxVisits]);

  return (
    <div className="w-full max-w-full overflow-hidden bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl p-3.5 sm:p-6 space-y-4 sm:space-y-5 shadow-xl">
      {/* Header & Mobile-Safe 3-Way Range Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-800 pb-4 min-w-0">
        <div className="min-w-0">
          <h2 className="text-sm sm:text-lg font-bold text-white flex items-start sm:items-center gap-2 leading-snug">
            <BarChart3 className="w-5 h-5 text-indigo-400 flex-shrink-0 mt-0.5 sm:mt-0" />
            <span className="break-words min-w-0">
              Visitor Analytics Graph (২৪ ঘণ্টা ও দিনভিত্তিক ভিজিটর গ্রাফ)
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-1 leading-relaxed">
            যেকোনো বারের ওপর ট্যাপ বা মাউস রাখলে ঠিক কয়টায় বা কোন তারিখে কতজন ভিজিটর এসেছিল তা নিচে দেখাবে।
          </p>
        </div>

        {/* 3-Way Toggle: Full-width 3-col grid on mobile so it NEVER overflows 320px+ screens */}
        <div className="grid grid-cols-3 w-full sm:w-auto gap-1 p-1 rounded-xl bg-slate-950 border border-slate-800 flex-shrink-0">
          <button
            type="button"
            onClick={() => {
              setRange('24h');
              setSelectedIndex(null);
            }}
            className={`px-1.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold inline-flex items-center justify-center gap-1 transition-all min-w-0 ${
              range === '24h'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Clock className="hidden min-[420px]:inline w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">২৪ ঘণ্টা</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setRange('14d');
              setSelectedIndex(null);
            }}
            className={`px-1.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold inline-flex items-center justify-center gap-1 transition-all min-w-0 ${
              range === '14d'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Calendar className="hidden min-[420px]:inline w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">গত ১৪ দিন</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setRange('30d');
              setSelectedIndex(null);
            }}
            className={`px-1.5 sm:px-3 py-1.5 rounded-lg text-[11px] sm:text-xs font-bold inline-flex items-center justify-center gap-1 transition-all min-w-0 ${
              range === '30d'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <TrendingUp className="hidden min-[420px]:inline w-3.5 h-3.5 flex-shrink-0" />
            <span className="truncate">গত ৩০ দিন</span>
          </button>
        </div>
      </div>

      {/* Quick Highlight Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
        <div className="p-3 sm:p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-1 min-w-0">
          <span className="text-[11px] font-semibold text-indigo-300 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 flex-shrink-0" /> আজকে ২৪ ঘণ্টায় পিক টাইম
          </span>
          <p className="text-xs sm:text-sm font-extrabold text-white truncate">
            {statsSummary.peakHourLabel}
          </p>
        </div>

        <div className="p-3 sm:p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-1 min-w-0">
          <span className="text-[11px] font-semibold text-amber-300 flex items-center gap-1">
            <Flame className="w-3.5 h-3.5 flex-shrink-0" /> সবচেয়ে বেশি ভিজিটরের দিন
          </span>
          <p className="text-xs sm:text-sm font-extrabold text-white truncate">
            {statsSummary.bestDayLabel}
          </p>
        </div>

        <div className="p-3 sm:p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-1 min-w-0">
          <span className="text-[11px] font-semibold text-emerald-300 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5 flex-shrink-0" /> নির্বাচিত স্লটের বিস্তারিত
          </span>
          {activePoint ? (
            <p className="text-xs sm:text-sm font-extrabold text-white truncate">
              {activePoint.fullLabel}:{' '}
              <span className="text-emerald-400">{activePoint.visits} জন</span>
            </p>
          ) : (
            <p className="text-xs text-slate-400">—</p>
          )}
        </div>
      </div>

      {/* Interactive SVG Area + Bar Hybrid Graph (100% Mobile-Contained, Zero Horizontal Overflow) */}
      <div className="w-full max-w-full overflow-hidden p-3 sm:p-5 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-2.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-[11px] text-slate-400 min-w-0">
          <span className="truncate">
            {range === '24h'
              ? 'ঘণ্টাভিত্তিক লাইভ গ্রাফ (গত ২৪ ঘণ্টা)'
              : range === '14d'
                ? 'দিনভিত্তিক ভিজিটর গ্রাফ (গত ১৪ দিন)'
                : 'মাসিক ভিজিটর গ্রাফ (গত ৩০ দিন)'}
          </span>
          {activePoint && (
            <span className="text-slate-300 font-mono text-[10px] sm:text-[11px] truncate">
              {activePoint.subText}
            </span>
          )}
        </div>

        {/* Plot Stage */}
        <div className="relative h-44 sm:h-56 w-full max-w-full pt-5 select-none overflow-hidden">
          {/* Horizontal Subtle Grid Lines */}
          <div className="absolute inset-0 top-5 flex flex-col justify-between pointer-events-none">
            {[maxVisits, Math.round(maxVisits / 2), 0].map((tick, idx) => (
              <div
                key={idx}
                className="w-full border-b border-dashed border-slate-800/75 flex items-center justify-end"
              >
                <span className="text-[10px] text-slate-600 font-mono pr-1 -mt-3.5">
                  {tick}
                </span>
              </div>
            ))}
          </div>

          {/* Smooth SVG Glow Area Overlay */}
          <svg
            viewBox="0 0 1000 180"
            preserveAspectRatio="none"
            className="absolute inset-x-0 top-5 bottom-0 w-full h-[calc(100%-1.25rem)] pointer-events-none opacity-45"
          >
            <defs>
              <linearGradient id="adminChartAreaGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6366f1" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#6366f1" stopOpacity="0.0" />
              </linearGradient>
            </defs>
            {svgPolyline.area && (
              <polygon points={svgPolyline.area} fill="url(#adminChartAreaGrad)" />
            )}
            {svgPolyline.line && (
              <polyline
                fill="none"
                stroke="#818cf8"
                strokeWidth="3"
                points={svgPolyline.line}
              />
            )}
          </svg>

          {/* Interactive Bars (strict min-w-0 flex-1 so 30 bars compress cleanly inside 280px+) */}
          <div className="relative z-10 h-full w-full flex items-end justify-between gap-[2px] sm:gap-1.5">
            {points.map((pt, idx) => {
              const heightPct =
                pt.visits > 0 ? Math.max(10, Math.round((pt.visits / maxVisits) * 100)) : 4;
              const isPeak = idx === peakIdx && pt.visits > 0;
              const isSelected = selectedIndex === idx;
              const showCountPill =
                isSelected || isPeak || (pt.visits > 0 && points.length <= 14);

              return (
                <button
                  key={pt.key}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => setSelectedIndex(idx)}
                  title={`${pt.fullLabel}: ${pt.visits} visits (${pt.subText})`}
                  className="group min-w-0 flex-1 h-full flex flex-col items-center justify-end focus:outline-none"
                >
                  <div className="w-full h-full flex flex-col items-center justify-end relative">
                    {showCountPill && (
                      <span
                        className={`mb-1 text-[9px] sm:text-[10px] font-extrabold leading-none ${
                          isPeak
                            ? 'text-amber-300'
                            : isSelected
                              ? 'text-white'
                              : 'text-indigo-300 hidden sm:inline'
                        }`}
                      >
                        {pt.visits}
                      </span>
                    )}

                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full max-w-[24px] rounded-t-[4px] sm:rounded-t-md transition-all duration-200 ${
                        isPeak
                          ? 'bg-gradient-to-t from-emerald-600 to-amber-400 shadow-lg shadow-emerald-500/30'
                          : isSelected
                            ? 'bg-gradient-to-t from-indigo-500 to-cyan-400'
                            : pt.visits > 0
                              ? 'bg-gradient-to-t from-indigo-600/85 to-indigo-400/90 group-hover:from-indigo-500 group-hover:to-cyan-400'
                              : 'bg-slate-800/70 group-hover:bg-slate-700'
                      }`}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Clean 5-Tick X-Axis Row (Never pushes width outside mobile screen!) */}
        <div className="w-full flex items-center justify-between gap-1 pt-1.5 border-t border-slate-800/80 text-[9px] sm:text-[10px] font-mono text-slate-500">
          {axisTickLabels.map((lbl, i) => (
            <span
              key={`${lbl}-${i}`}
              className={`truncate ${
                i === axisTickLabels.length - 1 ? 'text-indigo-300 font-semibold' : ''
              }`}
            >
              {lbl}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
