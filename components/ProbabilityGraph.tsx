"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { useReducedMotion } from "framer-motion";
import {
  ChevronLeft, ChevronRight, Crosshair, Eye, EyeOff, Minus, Plus, RotateCcw, Sparkles,
} from "lucide-react";
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, ReferenceArea, ReferenceLine,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import type { DistributionDefinition, Params } from "@/lib/distributions";

interface ProbabilityGraphProps {
  distribution: DistributionDefinition;
  params: Params;
  view: "density" | "cdf";
  interval: [number, number];
  baselineParams?: Params | null;
  motionInProgress?: boolean;
}

interface ChartPoint {
  x: number;
  value: number;
  selected: boolean;
  selectedValue: number;
  previousValue?: number;
}

interface TooltipEntry {
  dataKey?: string;
  value?: number;
  payload?: ChartPoint;
}

const compact = (value: number) => {
  const abs = Math.abs(value);
  if ((abs > 0 && abs < 0.001) || abs >= 10_000) return value.toExponential(2);
  return value.toLocaleString(undefined, { maximumFractionDigits: 3 });
};

function ChartTooltip({
  active, payload, label, view, distribution,
}: {
  active?: boolean;
  payload?: TooltipEntry[];
  label?: number;
  view: "density" | "cdf";
  distribution: DistributionDefinition;
}) {
  if (!active || !payload?.length) return null;
  const entry = payload.find(item => item.dataKey === "value") ?? payload[0];
  const previous = payload.find(item => item.dataKey === "previousValue");
  const selected = entry.payload?.selected || (entry.payload?.selectedValue ?? 0) > 0;
  const symbol = view === "cdf" ? "F(x)" : distribution.kind === "discrete" ? "P(X = x)" : "f(x)";
  return (
    <div className="w-[min(16rem,calc(100vw-2rem))] min-w-0 overflow-hidden rounded-2xl border border-white/70 bg-[#071a2f]/95 p-3.5 text-white shadow-2xl backdrop-blur-xl">
      <div className="flex min-w-0 items-center justify-between gap-3">
        <p className="min-w-0 truncate text-[10px] font-extrabold uppercase tracking-[.16em] text-blue-300">{distribution.name}</p>
        {selected && view === "density" && <span className="shrink-0 rounded-full bg-emerald-400/20 px-2 py-0.5 text-[9px] font-black text-emerald-300">SELECTED</span>}
      </div>
      <p className="numeric-value mt-2 font-black" title={`x = ${compact(Number(label))}`}>x = {compact(Number(label))}</p>
      <div className="mt-2 flex min-w-0 items-center justify-between gap-3 rounded-xl bg-white/10 px-3 py-2 text-xs">
        <span className="shrink-0 font-semibold text-slate-300">Now · {symbol}</span>
        <span className="min-w-0 truncate text-right font-black tabular-nums text-cyan-300" title={Number(entry.value ?? 0).toPrecision(6)}>{Number(entry.value ?? 0).toPrecision(6)}</span>
      </div>
      {previous && <div className="mt-1.5 flex min-w-0 items-center justify-between gap-3 rounded-xl border border-amber-300/15 bg-amber-300/10 px-3 py-2 text-xs"><span className="shrink-0 font-semibold text-amber-200">Before</span><span className="min-w-0 truncate text-right font-black tabular-nums text-amber-300">{Number(previous.value ?? 0).toPrecision(6)}</span></div>}
    </div>
  );
}

export function ProbabilityGraph({ distribution, params, view, interval, baselineParams, motionInProgress = false }: ProbabilityGraphProps) {
  const reactId = useId().replace(/:/g, "");
  const reducedMotion = useReducedMotion();
  const baseDomain = distribution.domain(params);
  const [windowDomain, setWindowDomain] = useState<[number, number]>(baseDomain);
  const [resolution, setResolution] = useState(241);
  const [showGuides, setShowGuides] = useState(true);

  const hasComparison = Boolean(baselineParams && distribution.parameters.some(parameter => baselineParams[parameter.key] !== params[parameter.key]));
  const chartAnimationActive = !reducedMotion && hasComparison && !motionInProgress;
  const comparisonDomain = useMemo<[number, number]>(() => {
    const current = distribution.domain(params);
    if (!hasComparison || !baselineParams) return current;
    const previous = distribution.domain(baselineParams);
    return [Math.min(current[0], previous[0]), Math.max(current[1], previous[1])];
  }, [distribution, params, baselineParams, hasComparison]);

  useEffect(() => setWindowDomain(comparisonDomain), [comparisonDomain]);

  const mean = distribution.mean(params);
  const hasSelection = Number.isFinite(interval[0]) || Number.isFinite(interval[1]);
  const finiteInterval: [number, number] = [
    Number.isFinite(interval[0]) ? interval[0] : windowDomain[0],
    Number.isFinite(interval[1]) ? interval[1] : windowDomain[1],
  ];

  const data = useMemo<ChartPoint[]>(() => {
    const [low, high] = windowDomain;
    if (distribution.kind === "discrete") {
      const first = Math.ceil(low);
      const last = Math.floor(high);
      const stride = Math.max(1, Math.ceil((last - first + 1) / 750));
      const points: ChartPoint[] = [];
      for (let x = first; x <= last; x += stride) {
        const value = view === "cdf" ? distribution.cdf(x, params) : distribution.value(x, params);
        const previousValue = hasComparison && baselineParams ? (view === "cdf" ? distribution.cdf(x, baselineParams) : distribution.value(x, baselineParams)) : undefined;
        points.push({ x, value, previousValue, selected: x >= interval[0] && x <= interval[1], selectedValue: 0 });
      }
      return points;
    }
    return Array.from({ length: resolution }, (_, index) => {
      const x = low + (index / (resolution - 1)) * (high - low);
      const value = view === "cdf" ? distribution.cdf(x, params) : distribution.value(x, params);
      const safeValue = Number.isFinite(value) ? value : 0;
      const previousValue = hasComparison && baselineParams ? (view === "cdf" ? distribution.cdf(x, baselineParams) : distribution.value(x, baselineParams)) : undefined;
      return {
        x: Number(x.toPrecision(9)),
        value: safeValue,
        previousValue: previousValue !== undefined && Number.isFinite(previousValue) ? previousValue : 0,
        selected: x >= interval[0] && x <= interval[1],
        selectedValue: view === "density" && x >= interval[0] && x <= interval[1] ? safeValue : 0,
      };
    });
  }, [distribution, params, baselineParams, hasComparison, view, interval, windowDomain, resolution]);

  const zoom = (factor: number) => setWindowDomain(([low, high]) => {
    const centre = (low + high) / 2;
    const half = Math.max(distribution.kind === "discrete" ? 2 : 0.02, ((high - low) * factor) / 2);
    return [centre - half, centre + half];
  });
  const pan = (direction: -1 | 1) => setWindowDomain(([low, high]) => {
    const shift = (high - low) * 0.18 * direction;
    return [low + shift, high + shift];
  });
  const resetWindow = () => setWindowDomain(comparisonDomain);
  const updateBoundary = (side: "low" | "high", value: number) => setWindowDomain(current => {
    if (!Number.isFinite(value)) return current;
    if (side === "low" && value < current[1]) return [value, current[1]];
    if (side === "high" && value > current[0]) return [current[0], value];
    return current;
  });

  const common = { data, margin: { top: 34, right: 30, bottom: 22, left: 8 } };
  const densityLabel = distribution.kind === "discrete" ? "Probability mass" : "Density";
  const baseGradient = `base-${distribution.id}-${reactId}`;
  const selectedGradient = `selected-${distribution.id}-${reactId}`;
  const barGradient = `bars-${distribution.id}-${reactId}`;
  const selectedBarGradient = `selected-bars-${distribution.id}-${reactId}`;
  const previousBarGradient = `previous-bars-${distribution.id}-${reactId}`;

  const references = showGuides && (
    <>
      {Number.isFinite(mean) && mean >= windowDomain[0] && mean <= windowDomain[1] && (
        <ReferenceLine x={mean} stroke="#22d3a6" strokeWidth={2} strokeDasharray="6 5" label={{ value: "mean", position: "insideTopRight", fill: "#10b981", fontSize: 11, fontWeight: 800 }} />
      )}
      {view === "cdf" && <ReferenceLine y={0.5} stroke="#f59e0b" strokeDasharray="5 5" strokeOpacity={0.7} label={{ value: "0.5", position: "insideLeft", fill: "#f59e0b", fontSize: 10 }} />}
      {view === "density" && Number.isFinite(interval[0]) && interval[0] >= windowDomain[0] && interval[0] <= windowDomain[1] && <ReferenceLine x={interval[0]} stroke="#f59e0b" strokeWidth={1.5} strokeDasharray="4 4" />}
      {view === "density" && Number.isFinite(interval[1]) && interval[1] >= windowDomain[0] && interval[1] <= windowDomain[1] && <ReferenceLine x={interval[1]} stroke="#f59e0b" strokeWidth={1.5} strokeDasharray="4 4" />}
    </>
  );

  return (
    <div className="min-w-0 isolate overflow-hidden rounded-[1.75rem] border border-slate-200/80 bg-gradient-to-br from-white via-blue-50/35 to-emerald-50/25 shadow-[0_20px_65px_rgba(37,99,235,.13)] dark:border-slate-700/80 dark:from-[#071827] dark:via-[#081d31] dark:to-[#09251f]">
      <div className="flex flex-wrap items-center gap-3 border-b border-slate-200/70 px-4 py-4 dark:border-white/10 sm:px-6">
        <div className="flex items-center gap-2">
          <span className="relative flex h-2.5 w-2.5"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-60" /><span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-500" /></span>
          <span className="text-[10px] font-black uppercase tracking-[.18em] text-emerald-700 dark:text-emerald-300">Live plot</span>
          <span className="hidden h-4 w-px bg-slate-200 dark:bg-white/10 sm:block" />
          <span className="hidden text-xs font-bold text-slate-500 dark:text-slate-400 sm:block">{view === "cdf" ? "Cumulative probability" : densityLabel}</span>
          {hasComparison && <span className="rounded-full border border-amber-300 bg-amber-50 px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-amber-700 dark:border-amber-800 dark:bg-amber-950/35 dark:text-amber-200">Before vs now</span>}
          {motionInProgress && <span className="rounded-full bg-cyan-100 px-2.5 py-1 text-[9px] font-black uppercase tracking-wider text-cyan-700 dark:bg-cyan-950 dark:text-cyan-200">Tracking live</span>}
        </div>
        <div className="flex w-full items-center justify-between gap-1.5 sm:ml-auto sm:w-auto sm:justify-start" aria-label="Graph navigation controls">
          <button className="icon-button !h-9 !w-9 !rounded-xl" onClick={() => pan(-1)} aria-label="Pan graph left" title="Pan left"><ChevronLeft size={16} /></button>
          <button className="icon-button !h-9 !w-9 !rounded-xl" onClick={() => zoom(0.68)} aria-label="Zoom graph in" title="Zoom in"><Plus size={16} /></button>
          <button className="icon-button !h-9 !w-9 !rounded-xl" onClick={() => zoom(1.48)} aria-label="Zoom graph out" title="Zoom out"><Minus size={16} /></button>
          <button className="icon-button !h-9 !w-9 !rounded-xl" onClick={() => pan(1)} aria-label="Pan graph right" title="Pan right"><ChevronRight size={16} /></button>
          <button className="icon-button !h-9 !w-9 !rounded-xl" onClick={resetWindow} aria-label="Reset graph window" title="Reset view"><RotateCcw size={15} /></button>
          <button className="icon-button !h-9 !w-9 !rounded-xl" onClick={() => setShowGuides(value => !value)} aria-label={showGuides ? "Hide graph guides" : "Show graph guides"} title="Toggle guides">{showGuides ? <Eye size={16} /> : <EyeOff size={16} />}</button>
        </div>
      </div>

      <div className="relative overflow-hidden px-2 pb-2 pt-4 sm:px-5">
        <div className="pointer-events-none absolute inset-4 rounded-[1.35rem] bg-[radial-gradient(circle_at_50%_45%,rgba(59,130,246,.08),transparent_58%)] dark:bg-[radial-gradient(circle_at_50%_45%,rgba(56,189,248,.08),transparent_58%)]" />
        <div className="pointer-events-none absolute left-6 top-6 z-10 flex max-w-[calc(100%-3rem)] flex-wrap gap-2 sm:left-9">
          <span className="rounded-full border border-blue-200/70 bg-white/85 px-2.5 py-1 text-[10px] font-extrabold text-blue-700 shadow-sm backdrop-blur dark:border-blue-800 dark:bg-slate-900/80 dark:text-blue-200">{distribution.kind === "discrete" ? "DISCRETE" : "CONTINUOUS"}</span>
          <span className="rounded-full border border-slate-200/70 bg-white/85 px-2.5 py-1 text-[10px] font-bold text-slate-500 shadow-sm backdrop-blur dark:border-slate-700 dark:bg-slate-900/80 dark:text-slate-300">{data.length} plotted points</span>
        </div>
        <div className="relative h-[380px] min-w-0 w-full sm:h-[460px]" aria-label={`${distribution.name} ${view === "cdf" ? "CDF" : distribution.kind === "discrete" ? "PMF" : "PDF"} graph`} role="img" data-testid={`${distribution.id}-probability-graph`}>
          <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 900, height: 460 }}>
            {distribution.kind === "discrete" ? (
              <BarChart {...common} barCategoryGap="10%">
                <defs>
                  <linearGradient id={barGradient} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#3b82f6" /><stop offset="100%" stopColor="#1d4ed8" /></linearGradient>
                  <linearGradient id={selectedBarGradient} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#34d399" /><stop offset="100%" stopColor="#059669" /></linearGradient>
                  <linearGradient id={previousBarGradient} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#fbbf24" stopOpacity={0.72} /><stop offset="100%" stopColor="#f97316" stopOpacity={0.38} /></linearGradient>
                </defs>
                <CartesianGrid vertical={false} strokeDasharray="3 7" stroke="#94a3b83d" />
                <XAxis dataKey="x" tickLine={false} axisLine={{ stroke: "#94a3b855" }} interval="preserveStartEnd" tickMargin={12} tick={{ fontSize: 11 }} />
                <YAxis tickLine={false} axisLine={false} width={60} domain={view === "cdf" ? [0, 1] : [0, "auto"]} tickFormatter={compact} tickMargin={8} tick={{ fontSize: 11 }} />
                {view === "cdf" && <ReferenceArea y1={0} y2={1} x1={finiteInterval[0]} x2={finiteInterval[1]} fill="#10b981" fillOpacity={0.055} />}
                {references}
                <Tooltip content={<ChartTooltip view={view} distribution={distribution} />} cursor={{ fill: "#3b82f612", radius: 8 }} />
                {hasComparison && <Bar name="Before" dataKey="previousValue" radius={[6, 6, 2, 2]} maxBarSize={34} fill={`url(#${previousBarGradient})`} stroke="#f59e0b" strokeWidth={0.8} isAnimationActive={false} />}
                <Bar name="Now" dataKey="value" radius={[7, 7, 2, 2]} maxBarSize={38} animationDuration={reducedMotion ? 0 : 1150} animationEasing="ease-in-out" isAnimationActive={chartAnimationActive}>
                  {data.map((entry, index) => <Cell key={index} fill={entry.selected && view === "density" ? `url(#${selectedBarGradient})` : `url(#${barGradient})`} stroke={entry.selected && view === "density" ? "#6ee7b7" : "#60a5fa"} strokeWidth={0.7} />)}
                </Bar>
              </BarChart>
            ) : (
              <AreaChart {...common}>
                <defs>
                  <linearGradient id={baseGradient} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#3b82f6" stopOpacity={0.38} /><stop offset="55%" stopColor="#38bdf8" stopOpacity={0.14} /><stop offset="100%" stopColor="#3b82f6" stopOpacity={0.015} /></linearGradient>
                  <linearGradient id={selectedGradient} x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#34d399" stopOpacity={0.92} /><stop offset="100%" stopColor="#10b981" stopOpacity={0.16} /></linearGradient>
                </defs>
                <CartesianGrid vertical={false} strokeDasharray="3 7" stroke="#94a3b83d" />
                <XAxis dataKey="x" type="number" domain={windowDomain} tickCount={6} tickFormatter={compact} tickLine={false} axisLine={{ stroke: "#94a3b855" }} tickMargin={12} tick={{ fontSize: 11 }} />
                <YAxis tickLine={false} axisLine={false} width={60} domain={view === "cdf" ? [0, 1] : [0, "auto"]} tickFormatter={compact} tickMargin={8} tick={{ fontSize: 11 }} />
                {view === "cdf" && <ReferenceArea y1={0} y2={1} x1={finiteInterval[0]} x2={finiteInterval[1]} fill="#10b981" fillOpacity={0.055} />}
                {references}
                <Tooltip content={<ChartTooltip view={view} distribution={distribution} />} />
                {hasComparison && <Area name="Before" type="monotone" dataKey="previousValue" stroke="#f59e0b" strokeWidth={2.6} strokeDasharray="8 6" strokeOpacity={0.9} fill="transparent" dot={false} activeDot={{ r: 4, fill: "#fff", stroke: "#f59e0b", strokeWidth: 2 }} isAnimationActive={false} />}
                <Area name="Now" type="monotone" dataKey="value" stroke="#2563eb" strokeWidth={3.8} fill={`url(#${baseGradient})`} activeDot={{ r: 5, fill: "#fff", stroke: "#2563eb", strokeWidth: 3 }} animationDuration={reducedMotion ? 0 : 1150} animationEasing="ease-in-out" isAnimationActive={chartAnimationActive} />
                {view === "density" && hasSelection && <Area type="monotone" dataKey="selectedValue" stroke="#10b981" strokeWidth={2.25} fill={`url(#${selectedGradient})`} connectNulls animationDuration={reducedMotion ? 0 : 850} isAnimationActive={chartAnimationActive} />}
              </AreaChart>
            )}
          </ResponsiveContainer>
        </div>
      </div>

      <div className="border-t border-slate-200/70 bg-white/55 px-4 py-4 dark:border-white/10 dark:bg-black/10 sm:px-6">
        <div className="flex min-w-0 flex-wrap items-center gap-x-5 gap-y-2 text-[10px] font-bold text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-blue-500" />{view === "cdf" ? "Cumulative probability" : densityLabel}</span>
          {hasComparison && <span className="flex items-center gap-1.5"><span className="w-4 border-t-2 border-dashed border-amber-500" />Amber = before</span>}
          {hasComparison && <span className="flex items-center gap-1.5"><span className="w-4 border-t-[3px] border-blue-500" />Blue = now</span>}
          {view === "density" && hasSelection && <span className="flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" />Selected event</span>}
          {showGuides && Number.isFinite(mean) && <span className="flex items-center gap-1.5"><span className="w-4 border-t-2 border-dashed border-emerald-500" />Mean = {compact(mean)}</span>}
          <span className="flex min-w-0 w-full items-center gap-1.5 sm:ml-auto sm:w-auto"><Crosshair className="shrink-0" size={12} /><span className="truncate tabular-nums" title={`Window ${compact(windowDomain[0])} → ${compact(windowDomain[1])}`}>Window {compact(windowDomain[0])} → {compact(windowDomain[1])}</span></span>
        </div>
        <details className="group mt-3 rounded-xl border border-slate-200/70 bg-white/70 dark:border-slate-700 dark:bg-slate-900/45">
          <summary className="flex min-w-0 cursor-pointer list-none items-center gap-2 px-3 py-2.5 text-xs font-extrabold text-slate-600 marker:hidden dark:text-slate-300"><Sparkles size={14} className="shrink-0 text-blue-500" /><span className="truncate">Advanced plot controls</span><span className="ml-auto shrink-0 text-[10px] font-bold text-slate-400 group-open:hidden">range · detail</span></summary>
          <div className="grid min-w-0 gap-3 border-t p-3 sm:grid-cols-2 xl:grid-cols-3 dark:border-slate-700">
            <label className="min-w-0 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Window minimum<input type="number" step="any" value={Number(windowDomain[0].toPrecision(8))} onChange={event => updateBoundary("low", Number(event.target.value))} className="mt-1.5 h-10 w-full min-w-0 rounded-xl border bg-white px-3 text-sm font-bold tabular-nums text-slate-700 dark:bg-slate-900 dark:text-white" /></label>
            <label className="min-w-0 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Window maximum<input type="number" step="any" value={Number(windowDomain[1].toPrecision(8))} onChange={event => updateBoundary("high", Number(event.target.value))} className="mt-1.5 h-10 w-full min-w-0 rounded-xl border bg-white px-3 text-sm font-bold tabular-nums text-slate-700 dark:bg-slate-900 dark:text-white" /></label>
            {distribution.kind === "continuous" ? <label className="min-w-0 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Curve resolution<select value={resolution} onChange={event => setResolution(Number(event.target.value))} className="mt-1.5 h-10 w-full min-w-0 rounded-xl border bg-white px-3 text-sm font-bold text-slate-700 dark:bg-slate-900 dark:text-white"><option value={121}>Fast · 121 points</option><option value={241}>Detailed · 241 points</option><option value={401}>Ultra · 401 points</option></select></label> : <div className="flex min-w-0 items-end"><button onClick={resetWindow} className="secondary-button h-10 w-full min-w-0"><RotateCcw className="shrink-0" size={15} /><span className="truncate">Show full support</span></button></div>}
          </div>
        </details>
      </div>
    </div>
  );
}
