"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { InlineMath } from "react-katex";
import {
  ArrowLeftRight, Bookmark, BookmarkCheck, Calculator, Check, Clipboard, Info, Lightbulb, RotateCcw, TriangleAlert,
} from "lucide-react";
import clsx from "clsx";
import { distributionInverseCdf, type DistributionDefinition, type Params } from "@/lib/distributions";
import { ParameterSlider } from "@/components/ParameterSlider";
import { ParameterMotionLab } from "@/components/ParameterMotionLab";
import { ProbabilityGraph } from "@/components/ProbabilityGraph";
import { DistributionChangePanel } from "@/components/DistributionChangePanel";
import { FormulaBox } from "@/components/FormulaBox";
import { QuizCard } from "@/components/QuizCard";
import { ScenarioDeck } from "@/components/ScenarioDeck";
import { FishMassStandardisationLab } from "@/components/FishMassStandardisationLab";
import { DistributionUnderstandingLab } from "@/components/DistributionUnderstandingLab";
import { DistributionGuidedLesson } from "@/components/DistributionGuidedLesson";
import { LazyMount } from "@/components/LazyMount";
import { useExplorer } from "@/components/ExplorerProvider";
import { distributionScenarios, type ScenarioPreset } from "@/lib/scenarios";
import { getParameterMeaning } from "@/lib/distributionPedagogy";

type ProbabilityMode = "le" | "between" | "ge" | "inverse";

const format = (value: number) => Number.isNaN(value) ? "undefined" : !Number.isFinite(value) ? "∞" : Math.abs(value) >= 10000 || (Math.abs(value) < 0.0001 && value !== 0) ? value.toExponential(4) : value.toLocaleString(undefined, { maximumFractionDigits: 6 });

const formatMetric = (value: number) => {
  if (Number.isNaN(value)) return "undefined";
  if (!Number.isFinite(value)) return "∞";
  const magnitude = Math.abs(value);
  if (magnitude >= 100_000 || (magnitude > 0 && magnitude < 0.0001)) return value.toExponential(3);
  return value.toLocaleString(undefined, { maximumFractionDigits: 4 });
};

function MetricCard({ label, value, tone }: { label: string; value: number; tone: string }) {
  return <div className={`min-w-0 overflow-hidden rounded-2xl p-4 text-white shadow-sm ${tone}`}><p className="truncate text-[10px] font-bold uppercase tracking-wider text-white/75">{label}</p><p className="numeric-value mt-1.5 font-black" title={formatMetric(value)}>{formatMetric(value)}</p></div>;
}

export function DistributionCard({ distribution, index = 0 }: { distribution: DistributionDefinition; index?: number }) {
  const defaults = useMemo(() => Object.fromEntries(distribution.parameters.map(parameter => [parameter.key, parameter.default])), [distribution]);
  const [params, setParams] = useState<Params>(defaults);
  const [baselineParams, setBaselineParams] = useState<Params | null>(null);
  const [beforeAfterEnabled, setBeforeAfterEnabled] = useState(false);
  const [motionInProgress, setMotionInProgress] = useState(false);
  const initialDomain = distribution.domain(defaults);
  const [view, setView] = useState<"density" | "cdf">("density");
  const [mode, setMode] = useState<ProbabilityMode>("between");
  const [lower, setLower] = useState(initialDomain[0]);
  const [upper, setUpper] = useState(initialDomain[0] + (initialDomain[1] - initialDomain[0]) * 0.55);
  const [quantileProbability, setQuantileProbability] = useState(0.95);
  const [activeScenarioId, setActiveScenarioId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const { favourites, toggleFavourite, completed, toggleCompleted } = useExplorer();

  const validityError = params.b !== undefined && params.a !== undefined && params.b <= params.a ? "The upper value b must be greater than a." : "";
  const discreteOffset = distribution.kind === "discrete" ? 1 : 0;
  const probability = useMemo(() => {
    if (validityError) return NaN;
    if (mode === "inverse") return quantileProbability;
    if (mode === "le") return distribution.cdf(lower, params);
    if (mode === "ge") return 1 - distribution.cdf(lower - discreteOffset, params);
    return distribution.cdf(Math.max(lower, upper), params) - distribution.cdf(Math.min(lower, upper) - discreteOffset, params);
  }, [distribution, params, mode, lower, upper, quantileProbability, discreteOffset, validityError]);
  const criticalValue = useMemo(() => validityError || mode !== "inverse" ? NaN : distributionInverseCdf(distribution, quantileProbability, params), [distribution, params, mode, quantileProbability, validityError]);
  const resultValue = mode === "inverse" ? criticalValue : probability;
  const interval: [number, number] = mode === "inverse" ? [-Infinity, criticalValue] : mode === "le" ? [-Infinity, lower] : mode === "ge" ? [lower, Infinity] : [Math.min(lower, upper), Math.max(lower, upper)];
  const symbol = distribution.kind === "discrete" ? "PMF" : "PDF";
  const scenarios = distributionScenarios[distribution.id] ?? [];
  const activeScenario = scenarios.find(scenario => scenario.id === activeScenarioId);

  const updateParam = (key: string, value: number) => setParams(current => ({ ...current, [key]: value }));
  const captureBaseline = () => { if (beforeAfterEnabled) setBaselineParams({ ...params }); };
  const beginInteraction = () => { captureBaseline(); setMotionInProgress(beforeAfterEnabled); };
  const endInteraction = () => setMotionInProgress(false);
  const toggleBeforeAfter = () => {
    if (beforeAfterEnabled) {
      setBeforeAfterEnabled(false);
      setBaselineParams(null);
      setMotionInProgress(false);
      return;
    }
    setBaselineParams({ ...params });
    setBeforeAfterEnabled(true);
  };
  const loadScenario = (scenario: ScenarioPreset) => {
    captureBaseline();
    setParams({ ...defaults, ...scenario.params });
    setMode(scenario.mode);
    setLower(scenario.lower);
    setUpper(scenario.upper ?? scenario.lower);
    setView("density");
    setActiveScenarioId(scenario.id);
  };
  const reset = () => {
    captureBaseline();
    setParams(defaults); setView("density"); setMode("between"); setQuantileProbability(0.95); setActiveScenarioId(null);
    const domain = distribution.domain(defaults); setLower(domain[0]); setUpper(domain[0] + (domain[1] - domain[0]) * 0.55);
  };
  const copy = async () => {
    const statement = mode === "inverse" ? `${distribution.name}: P(X ≤ x) = ${quantileProbability} gives x = ${format(criticalValue)} for parameters ${JSON.stringify(params)}` : `${distribution.name}: P = ${format(probability)} for parameters ${JSON.stringify(params)}`;
    await navigator.clipboard.writeText(statement);
    setCopied(true); setTimeout(() => setCopied(false), 1400);
  };

  return (
    <motion.article id={distribution.id} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ delay: Math.min(index * 0.04, 0.16) }} className="card scroll-mt-28 overflow-hidden">
      <div className="border-b bg-gradient-to-br from-white via-white to-blue-50/80 p-5 sm:p-7 dark:from-slate-900 dark:via-slate-900 dark:to-blue-950/30">
        <div className="flex flex-wrap items-start gap-4">
          <div className="min-w-0 flex-1">
            <p className="eyebrow">{distribution.kind} distribution</p>
            <div className="mt-2 flex flex-wrap items-baseline gap-3"><h2 className="text-2xl font-black tracking-tight text-ink sm:text-3xl dark:text-white">{distribution.name}</h2><span className="rounded-lg bg-blue-100 px-2.5 py-1 text-sm font-bold text-blue-800 dark:bg-blue-950 dark:text-blue-200"><InlineMath math={distribution.notation} /></span></div>
          </div>
          <button onClick={() => toggleFavourite(distribution.id)} className={clsx("secondary-button", favourites.includes(distribution.id) && "border-amber-300 bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-200")} aria-label={favourites.includes(distribution.id) ? `Remove ${distribution.name} from favourites` : `Save ${distribution.name} to favourites`}>
            {favourites.includes(distribution.id) ? <BookmarkCheck size={17} /> : <Bookmark size={17} />}<span className="hidden sm:inline">{favourites.includes(distribution.id) ? "Saved" : "Save"}</span>
          </button>
        </div>
        <div className="mt-5 grid gap-3 lg:grid-cols-2">
          <div className="flex gap-3 rounded-2xl border border-blue-100 bg-white/80 p-4 dark:border-slate-700 dark:bg-slate-900/60"><Info className="mt-0.5 shrink-0 text-blue-500" size={20} /><div><p className="text-xs font-extrabold uppercase tracking-wider text-blue-600 dark:text-blue-300">When to use it</p><p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">{distribution.when}</p></div></div>
          <div className="flex gap-3 rounded-2xl border border-emerald-100 bg-white/80 p-4 dark:border-slate-700 dark:bg-slate-900/60"><Lightbulb className="mt-0.5 shrink-0 text-emerald-500" size={20} /><div><p className="text-xs font-extrabold uppercase tracking-wider text-emerald-600 dark:text-emerald-300">Real-world model</p><p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">{distribution.example}</p></div></div>
        </div>
      </div>

      {scenarios.length > 0 && <ScenarioDeck distributionId={distribution.id} scenarios={scenarios} activeId={activeScenarioId} onSelect={loadScenario} />}
      {distribution.id === "standard-normal" && <LazyMount minHeight={500} label="fish-mass standardisation lab"><FishMassStandardisationLab /></LazyMount>}

      <div className="grid min-w-0 gap-7 p-5 sm:p-7 2xl:grid-cols-[300px_minmax(0,1fr)]">
        <div className="min-w-0 space-y-4">
          <div>
            <div className="mb-3 flex items-center justify-between"><h3 className="font-extrabold">Parameters</h3><button onClick={reset} className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:underline"><RotateCcw size={14} />Reset</button></div>
            <div className="space-y-3">
              {distribution.parameters.length ? distribution.parameters.map(parameter => <ParameterSlider key={parameter.key} label={parameter.label} description={getParameterMeaning(distribution.id, parameter.key)} value={params[parameter.key]} min={parameter.min} max={parameter.max} step={parameter.step} onInteractionStart={beginInteraction} onInteractionEnd={endInteraction} onChange={value => updateParam(parameter.key, value)} />) : <div className="soft-card p-4 text-sm text-slate-500">The standard Normal has fixed parameters μ = 0 and σ² = 1.</div>}
            </div>
            {validityError && <p role="alert" className="mt-2 flex items-center gap-2 rounded-lg bg-rose-50 p-2 text-xs font-bold text-rose-700 dark:bg-rose-950/40 dark:text-rose-300"><TriangleAlert size={15} />{validityError}</p>}
          </div>

          <ParameterMotionLab parameters={distribution.parameters} params={params} onBeforeChange={captureBaseline} onChange={updateParam} onAnimationChange={value => setMotionInProgress(beforeAfterEnabled && value)} />

          <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-3 2xl:grid-cols-1">
            <MetricCard label="Mean E(X)" value={distribution.mean(params)} tone="bg-gradient-to-br from-slate-900 to-blue-950" />
            <MetricCard label="Variance Var(X)" value={distribution.variance(params)} tone="bg-gradient-to-br from-emerald-500 to-teal-700" />
            <MetricCard label="Std dev σ" value={Math.sqrt(distribution.variance(params))} tone="bg-gradient-to-br from-blue-500 to-cyan-600" />
          </div>

          <FormulaBox formulas={[distribution.formula, ...(distribution.cdfFormula ? [distribution.cdfFormula] : []), `E(X)=${format(distribution.mean(params))},\\quad Var(X)=${format(distribution.variance(params))}`]} />
        </div>

        <div className="min-w-0 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><h3 className="font-extrabold">Interactive graph</h3><p className="mt-0.5 text-xs text-slate-500">Hover for values · use controls to zoom and pan</p></div>
            <div className="flex flex-wrap items-center gap-2">
              {distribution.parameters.length > 0 && <button type="button" role="switch" aria-checked={beforeAfterEnabled} onClick={toggleBeforeAfter} className={clsx("flex h-10 items-center gap-2 rounded-xl border px-3 text-xs font-extrabold transition", beforeAfterEnabled ? "border-amber-300 bg-amber-50 text-amber-800 shadow-sm dark:border-amber-800 dark:bg-amber-950/35 dark:text-amber-200" : "border-slate-200 bg-white text-slate-500 hover:border-blue-300 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300")}><ArrowLeftRight size={15} /><span>Before &amp; now</span><span className={clsx("relative h-5 w-9 rounded-full transition", beforeAfterEnabled ? "bg-amber-500" : "bg-slate-300 dark:bg-slate-600")}><span className={clsx("absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform", beforeAfterEnabled ? "translate-x-[18px]" : "translate-x-0.5")} /></span><span className="w-6 text-left text-[10px] uppercase">{beforeAfterEnabled ? "On" : "Off"}</span></button>}
              <div className="flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800" role="group" aria-label="Graph view">
                {(["density", "cdf"] as const).map(option => <button key={option} onClick={() => setView(option)} className={clsx("rounded-lg px-3 py-1.5 text-xs font-extrabold transition", view === option ? "bg-white text-blue-700 shadow-sm dark:bg-slate-700 dark:text-blue-200" : "text-slate-500")} aria-pressed={view === option}>{option === "density" ? symbol : "CDF"}</button>)}
              </div>
            </div>
          </div>
          {!validityError && <LazyMount minHeight={520} label={`${distribution.name} graph`}><ProbabilityGraph distribution={distribution} params={params} baselineParams={beforeAfterEnabled ? baselineParams : null} motionInProgress={beforeAfterEnabled && motionInProgress} view={view} interval={interval} /></LazyMount>}
          {beforeAfterEnabled && <DistributionChangePanel distribution={distribution} before={baselineParams} after={params} />}
          <LazyMount minHeight={360} label={`${distribution.name} understanding lab`}><DistributionUnderstandingLab distribution={distribution} params={params} /></LazyMount>
          <LazyMount minHeight={110} label={`${distribution.name} guided lesson`}><DistributionGuidedLesson distributionId={distribution.id} /></LazyMount>

          <div className="min-w-0 rounded-[1.5rem] border bg-slate-50/70 p-4 sm:p-6 dark:bg-slate-800/40">
            <div className="mb-4 flex items-center gap-2 font-extrabold"><Calculator className="text-blue-500" size={19} />Probability calculator</div>
            {activeScenario && <div className="mb-4 flex min-w-0 gap-3 rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 to-cyan-50 p-3 dark:border-emerald-900 dark:from-emerald-950/35 dark:to-cyan-950/25"><span className="shrink-0 text-2xl">{activeScenario.emoji}</span><div className="min-w-0"><p className="truncate text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-300">Live mission · {activeScenario.sector}</p><p className="mt-1 break-words text-sm font-bold leading-5 text-slate-700 dark:text-slate-200">{activeScenario.question}</p></div></div>}
            <div className="grid min-w-0 gap-3 md:grid-cols-3">
              <label className="min-w-0 text-xs font-bold text-slate-600 dark:text-slate-300">Explore<select value={mode} onChange={event => setMode(event.target.value as ProbabilityMode)} className="mt-1.5 h-11 w-full min-w-0 rounded-xl border bg-white px-3 text-sm dark:bg-slate-900"><option value="le">Left tail P(X ≤ x)</option><option value="between">Interval P(a ≤ X ≤ b)</option><option value="ge">Right tail P(X ≥ x)</option><option value="inverse">Inverse CDF: find x from q</option></select></label>
              {mode === "inverse" ? <label className="min-w-0 text-xs font-bold text-slate-600 dark:text-slate-300">Cumulative probability q<input type="number" min="0.0001" max="0.9999" step="0.0001" value={quantileProbability} onChange={event => setQuantileProbability(Math.min(0.9999, Math.max(0.0001, Number(event.target.value))))} className="mt-1.5 h-11 w-full min-w-0 rounded-xl border bg-white px-3 text-sm tabular-nums dark:bg-slate-900" /></label> : <label className="min-w-0 text-xs font-bold text-slate-600 dark:text-slate-300">{mode === "between" ? "Lower a" : "Value x"}<input type="number" step="any" value={Number(lower.toFixed(4))} onChange={event => setLower(Number(event.target.value))} className="mt-1.5 h-11 w-full min-w-0 rounded-xl border bg-white px-3 text-sm tabular-nums dark:bg-slate-900" /></label>}
              {mode === "between" && <label className="min-w-0 text-xs font-bold text-slate-600 dark:text-slate-300">Upper b<input type="number" step="any" value={Number(upper.toFixed(4))} onChange={event => setUpper(Number(event.target.value))} className="mt-1.5 h-11 w-full min-w-0 rounded-xl border bg-white px-3 text-sm tabular-nums dark:bg-slate-900" /></label>}
            </div>
            <div className="mt-4 flex min-w-0 flex-wrap items-center gap-3 rounded-2xl border bg-white p-4 dark:bg-slate-900">
              <div className="min-w-0 flex-1 basis-44"><p className="truncate text-[10px] font-bold uppercase tracking-wider text-slate-400">{mode === "inverse" ? "Critical value x" : "Probability"}</p><p className="numeric-value font-black text-blue-700 dark:text-blue-300" title={format(resultValue)}>{format(resultValue)}</p>{mode === "inverse" && <p className="mt-1 break-words text-xs font-semibold text-slate-500">Smallest x with F(x) ≥ {quantileProbability}</p>}{activeScenario && mode !== "inverse" && Number.isFinite(probability) && <p className="mt-1 break-words text-xs font-bold text-emerald-600 dark:text-emerald-300">About {(probability * 100).toFixed(probability < 0.01 ? 2 : 1)}% of cases match this event.</p>}</div>
              <button onClick={copy} disabled={!Number.isFinite(resultValue)} className="secondary-button shrink-0">{copied ? <Check size={17} /> : <Clipboard size={17} />}{copied ? "Copied" : "Copy result"}</button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-4 border-t bg-slate-50/60 p-5 sm:p-7 lg:grid-cols-2 dark:bg-slate-950/25">
        <div className="soft-card p-5"><div className="mb-3 flex items-center gap-2 text-sm font-extrabold"><TriangleAlert className="text-amber-500" size={19} />Common exam mistakes</div><ul className="space-y-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{distribution.mistakes.map(mistake => <li key={mistake} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />{mistake}</li>)}</ul></div>
        <QuizCard quiz={distribution.quiz} params={params} />
        <button onClick={() => toggleCompleted(distribution.id)} className={clsx("lg:col-span-2", completed.includes(distribution.id) ? "secondary-button !border-emerald-300 !bg-emerald-50 !text-emerald-700 dark:!bg-emerald-950/30 dark:!text-emerald-200" : "primary-button")}>
          <Check size={18} />{completed.includes(distribution.id) ? "Marked as mastered — click to undo" : "Mark this module as mastered"}
        </button>
      </div>
    </motion.article>
  );
}
