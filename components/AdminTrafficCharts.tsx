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
    // Fallback empty 24-hour buckets if DB returned empty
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
    let total30d = 0;
    for (const d of full30) {
      total30d += d.visits;
      if (!bestDayPoint || d.visits >= bestDayPoint.visits) {
        bestDayPoint = d;
      }
    }

    const activeDaysCount = Math.max(1, full30.filter((d) => d.visits > 0).length);
    const avgPerActiveDay = total30d > 0 ? Math.round((total30d / activeDaysCount) * 10) / 10 : 0;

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
      avgPerActiveDay,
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

  // Build smooth SVG polyline coordinates for overlay trend curve (viewBox 1000 x 200)
  const svgPolyline = useMemo(() => {
    if (points.length === 0) return { line: '', area: '' };
    const w = 1000;
    const h = 180;
    const padTop = 18;
    const usableH = h - padTop - 8;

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
    <div className="bg-slate-900 border border-slate-800 rounded-2xl sm:rounded-3xl p-4 sm:p-6 space-y-5 shadow-xl">
      {/* Header & Range Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-indigo-400" />
            <span>
              Visitor Analytics Graph (আজকে ২৪ ঘণ্টায় কয়টায় আসলো ও কোন দিন সবচেয়ে বেশি আসছিল)
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            প্রতিটি বারের ওপর মাউস রাখলে বা ক্লিক করলে ঠিক কয়টায় বা কোন তারিখে কতজন ভিজিটর এসেছিল তা দেখতে পাবেন।
          </p>
        </div>

        {/* 3-Way Toggle: 24 Hours | 14 Days | 30 Days */}
        <div className="inline-flex items-center p-1 rounded-xl bg-slate-950 border border-slate-800 self-start lg:self-auto">
          <button
            type="button"
            onClick={() => {
              setRange('24h');
              setSelectedIndex(null);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-all ${
              range === '24h'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>আজকে ২৪ ঘণ্টা</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setRange('14d');
              setSelectedIndex(null);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-all ${
              range === '14d'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            <span>গত ১৪ দিন</span>
          </button>
          <button
            type="button"
            onClick={() => {
              setRange('30d');
              setSelectedIndex(null);
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 transition-all ${
              range === '30d'
                ? 'bg-indigo-600 text-white shadow'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <TrendingUp className="w-3.5 h-3.5" />
            <span>গত ৩০ দিন</span>
          </button>
        </div>
      </div>

      {/* Quick Highlight Strip: Today's Peak Hour & Best Day Ever */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-1">
          <span className="text-[11px] font-semibold text-indigo-300 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" /> আজকে ২৪ ঘণ্টায় পিক টাইম (Peak Hour)
          </span>
          <p className="text-xs sm:text-sm font-extrabold text-white">
            {statsSummary.peakHourLabel}
          </p>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-1">
          <span className="text-[11px] font-semibold text-amber-300 flex items-center gap-1">
            <Flame className="w-3.5 h-3.5" /> সবচেয়ে বেশি ভিজিটরের দিন (Best Day)
          </span>
          <p className="text-xs sm:text-sm font-extrabold text-white">
            {statsSummary.bestDayLabel}
          </p>
        </div>

        <div className="p-3.5 rounded-2xl bg-slate-950/80 border border-slate-800 space-y-1">
          <span className="text-[11px] font-semibold text-emerald-300 flex items-center gap-1">
            <TrendingUp className="w-3.5 h-3.5" /> নির্বাচিত স্লটের বিস্তারিত (Selected Slot)
          </span>
          {activePoint ? (
            <p className="text-xs sm:text-sm font-extrabold text-white truncate">
              {activePoint.fullLabel}:{' '}
              <span className="text-emerald-400">{activePoint.visits} জন ভিজিটর</span>
            </p>
          ) : (
            <p className="text-xs text-slate-400">—</p>
          )}
        </div>
      </div>

      {/* Interactive SVG Area + Bar Hybrid Graph */}
      <div className="p-4 sm:p-5 rounded-2xl bg-slate-950/90 border border-slate-800 space-y-3">
        <div className="flex items-center justify-between text-[11px] text-slate-400">
          <span>
            {range === '24h'
              ? 'ঘণ্টাভিত্তিক লাইভ গ্রাফ (গত ২৪ ঘণ্টায় কোন ঘণ্টায় কতজন ভিজিটর)'
              : range === '14d'
                ? 'দিনভিত্তিক ভিজিটর গ্রাফ (গত ১৪ দিনে কবে কতজন এসেছিল)'
                : 'মাসিক ভিজিটর গ্রাফ (গত ৩০ দিনের সম্পূর্ণ চিত্র)'}
          </span>
          {activePoint && (
            <span className="text-slate-300 font-mono hidden sm:inline">
              {activePoint.subText}
            </span>
          )}
        </div>

        {/* Graph Canvas */}
        <div className="relative h-52 sm:h-60 w-full pt-5 pb-1 select-none">
          {/* Horizontal Subtle Grid Lines */}
          <div className="absolute inset-x-0 top-5 bottom-7 flex flex-col justify-between pointer-events-none">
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
            className="absolute inset-x-0 top-5 bottom-7 w-full h-[calc(100%-3rem)] pointer-events-none opacity-45"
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

          {/* Interactive Bars */}
          <div className="relative z-10 h-full flex items-end justify-between gap-1 sm:gap-1.5">
            {points.map((pt, idx) => {
              const heightPct =
                pt.visits > 0 ? Math.max(10, Math.round((pt.visits / maxVisits) * 100)) : 3;
              const isPeak = idx === peakIdx && pt.visits > 0;
              const isSelected = selectedIndex === idx;
              const showLabel =
                range === '14d'
                  ? true
                  : range === '24h'
                    ? idx % 3 === 0 || idx === points.length - 1
                    : idx % 4 === 0 || idx === points.length - 1;

              return (
                <button
                  key={pt.key}
                  type="button"
                  onMouseEnter={() => setSelectedIndex(idx)}
                  onClick={() => setSelectedIndex(idx)}
                  title={`${pt.fullLabel}: ${pt.visits} visits (${pt.subText})`}
                  className="group flex-1 h-full flex flex-col items-center justify-end focus:outline-none"
                >
                  <div className="w-full flex-1 flex flex-col items-center justify-end pb-1.5 relative">
                    {/* Count pill above non-zero or hovered bars */}
                    {(pt.visits > 0 || isSelected) && (
                      <span
                        className={`mb-1 text-[10px] font-extrabold leading-none ${
                          isPeak
                            ? 'text-amber-300'
                            : isSelected
                              ? 'text-white'
                              : 'text-indigo-300'
                        }`}
                      >
                        {pt.visits}
                      </span>
                    )}

                    {/* Bar Pillar */}
                    <div
                      style={{ height: `${heightPct}%` }}
                      className={`w-full max-w-[26px] rounded-t-md transition-all duration-200 ${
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

                  {/* X-Axis Time / Date Label */}
                  <span
                    className={`h-5 flex items-center text-[9px] sm:text-[10px] font-mono whitespace-nowrap ${
                      isPeak
                        ? 'text-amber-300 font-bold'
                        : isSelected
                          ? 'text-white font-bold'
                          : 'text-slate-500'
                    }`}
                  >
                    {showLabel ? pt.shortLabel : ''}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
