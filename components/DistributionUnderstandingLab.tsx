"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { BrainCircuit, Dices, MapPinned, RefreshCw, Sparkles, Target } from "lucide-react";
import { distributionInverseCdf, type DistributionDefinition, type Params } from "@/lib/distributions";
import { distributionPedagogy } from "@/lib/distributionPedagogy";

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function seededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function format(value: number) {
  if (!Number.isFinite(value)) return "undefined";
  if (Math.abs(value) >= 10_000 || (Math.abs(value) > 0 && Math.abs(value) < 0.001)) return value.toExponential(2);
  return value.toLocaleString(undefined, { maximumFractionDigits: 3 });
}

export function DistributionUnderstandingLab({ distribution, params }: { distribution: DistributionDefinition; params: Params }) {
  const reducedMotion = useReducedMotion();
  const pedagogy = distributionPedagogy[distribution.id];
  const [uniforms, setUniforms] = useState<number[]>([]);
  const [seed, setSeed] = useState(104729);
  const invalidBounds = params.a !== undefined && params.b !== undefined && params.b <= params.a;

  const samples = useMemo(
    () => invalidBounds ? [] : uniforms.map((probability) => distributionInverseCdf(distribution, probability, params)).filter(Number.isFinite),
    [distribution, params, uniforms, invalidBounds],
  );
  const runningMean = samples.length ? samples.reduce((sum, sample) => sum + sample, 0) / samples.length : NaN;
  const theoreticalMean = distribution.mean(params);
  const latest = samples.at(-1);
  const [domainLow, domainHigh] = distribution.domain(params);
  const position = (number: number) => `${clamp(((number - domainLow) / Math.max(1e-12, domainHigh - domainLow)) * 100, 0, 100)}%`;

  const draw = (count: number, append: boolean) => {
    const random = seededRandom(seed);
    const next = Array.from({ length: count }, () => clamp(random(), 0.002, 0.998));
    setSeed((current) => current + 7919);
    setUniforms((current) => append ? [...current, ...next].slice(-80) : next);
  };

  if (!pedagogy) return null;

  return (
    <section className="overflow-hidden rounded-[1.5rem] border border-violet-200 bg-white shadow-sm dark:border-violet-900/70 dark:bg-slate-900/70">
      <div className="flex flex-wrap items-start gap-3 border-b border-violet-100 bg-gradient-to-r from-violet-50 via-white to-cyan-50 px-4 py-4 dark:border-violet-900/50 dark:from-violet-950/20 dark:via-slate-900 dark:to-cyan-950/20 sm:px-5">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-violet-600 text-white shadow-lg shadow-violet-500/20"><BrainCircuit size={19} /></span>
        <div className="min-w-0 flex-1"><p className="text-[10px] font-black uppercase tracking-[.18em] text-violet-600 dark:text-violet-300">Understand the model</p><p className="mt-1 text-sm font-black text-slate-800 dark:text-white">What does X actually mean?</p><p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">X is {pedagogy.xMeaning}. <span className="font-bold text-violet-700 dark:text-violet-200">{pedagogy.question}</span></p></div>
      </div>

      <div className="p-4 sm:p-5">
        <div className="grid gap-3 sm:grid-cols-3">
          <div className="min-w-0 rounded-2xl border border-blue-100 bg-blue-50/55 p-3.5 dark:border-blue-900 dark:bg-blue-950/20"><p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-wider text-blue-600 dark:text-blue-300"><MapPinned size={13} />Possible values</p><p className="mt-2 break-words text-xs font-bold leading-5 text-slate-700 dark:text-slate-200">{pedagogy.support(params)}</p></div>
          <div className="min-w-0 rounded-2xl border border-emerald-100 bg-emerald-50/55 p-3.5 dark:border-emerald-900 dark:bg-emerald-950/20"><p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-300"><Target size={13} />Shape right now</p><p className="mt-2 break-words text-xs font-bold leading-5 text-slate-700 dark:text-slate-200">{pedagogy.shape(params)}</p></div>
          <div className="min-w-0 rounded-2xl border border-amber-100 bg-amber-50/55 p-3.5 dark:border-amber-900 dark:bg-amber-950/20"><p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-wider text-amber-600 dark:text-amber-300"><Sparkles size={13} />Memory hook</p><p className="mt-2 break-words text-xs font-bold leading-5 text-slate-700 dark:text-slate-200">{pedagogy.memoryHook}</p></div>
        </div>

        <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/70 dark:border-slate-700 dark:bg-slate-950/35">
          <div className="flex flex-wrap items-center gap-3 border-b border-slate-200 px-3.5 py-3 dark:border-slate-700 sm:px-4">
            <div className="min-w-0 flex-1"><p className="flex items-center gap-2 text-xs font-black text-slate-800 dark:text-white"><Dices className="text-blue-500" size={16} />Run the random experiment</p><p className="mt-0.5 text-[10px] font-semibold text-slate-500">Watch individual outcomes vary while their average moves toward E(X).</p></div>
            <div className="flex flex-wrap gap-2">
              <button disabled={invalidBounds} onClick={() => draw(1, true)} className="rounded-xl border border-blue-200 bg-white px-3 py-2 text-xs font-black text-blue-700 transition hover:-translate-y-0.5 hover:shadow-sm disabled:cursor-not-allowed disabled:opacity-45 dark:border-blue-900 dark:bg-slate-900 dark:text-blue-200">Draw 1</button>
              <button disabled={invalidBounds} onClick={() => draw(40, false)} className="rounded-xl bg-blue-600 px-3 py-2 text-xs font-black text-white shadow-md shadow-blue-500/20 transition hover:-translate-y-0.5 disabled:cursor-not-allowed disabled:opacity-45">Run 40</button>
              {samples.length > 0 && <button onClick={() => setUniforms([])} aria-label="Clear simulated outcomes" className="rounded-xl border border-slate-200 bg-white p-2 text-slate-500 transition hover:text-rose-600 dark:border-slate-700 dark:bg-slate-900"><RefreshCw size={15} /></button>}
            </div>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            {!samples.length ? (
              <motion.div key="empty" initial={false} animate={{ opacity: 1 }} className="flex items-start gap-3 p-4 text-xs leading-5 text-slate-500"><Dices className="mt-0.5 shrink-0 text-blue-400" size={18} /><p>Draw an outcome to turn the probability model into an actual observation. Run 40 to see why the theoretical mean describes the long-run centre, not every result.</p></motion.div>
            ) : (
              <motion.div key="results" initial={reducedMotion ? false : { opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="p-4">
                <div className="grid min-w-0 gap-3 sm:grid-cols-3">
                  <div className="min-w-0 overflow-hidden rounded-xl bg-white p-3 shadow-sm dark:bg-slate-900"><p className="truncate text-[9px] font-black uppercase tracking-wider text-slate-400">Latest outcome</p><p className="numeric-value mt-1 font-black text-cyan-600" title={format(latest!)}>X = {format(latest!)}</p></div>
                  <div className="min-w-0 overflow-hidden rounded-xl bg-white p-3 shadow-sm dark:bg-slate-900"><p className="truncate text-[9px] font-black uppercase tracking-wider text-slate-400">Average of {samples.length} draws</p><p className="numeric-value mt-1 font-black text-blue-600" title={format(runningMean)}>{format(runningMean)}</p></div>
                  <div className="min-w-0 overflow-hidden rounded-xl bg-white p-3 shadow-sm dark:bg-slate-900"><p className="truncate text-[9px] font-black uppercase tracking-wider text-slate-400">Theoretical E(X)</p><p className="numeric-value mt-1 font-black text-emerald-600" title={format(theoreticalMean)}>{format(theoreticalMean)}</p></div>
                </div>

                {Number.isFinite(theoreticalMean) && latest !== undefined && <div className="mt-4 rounded-xl border border-slate-200 bg-white px-3 py-3 dark:border-slate-700 dark:bg-slate-900"><div className="mb-2 flex justify-between text-[9px] font-bold text-slate-400"><span>{format(domainLow)}</span><span>Current graph window</span><span>{format(domainHigh)}</span></div><div className="relative h-2 rounded-full bg-slate-200 dark:bg-slate-700"><motion.span className="absolute top-1/2 h-5 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-cyan-500 shadow-[0_0_0_4px_rgba(6,182,212,.15)]" animate={{ left: position(latest) }} title={`Latest: ${format(latest)}`} /><span className="absolute top-1/2 h-5 w-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-500" style={{ left: position(theoreticalMean) }} title={`Mean: ${format(theoreticalMean)}`} /></div><div className="mt-2 flex flex-wrap gap-4 text-[9px] font-bold text-slate-500"><span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-cyan-500" />Latest draw</span><span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-emerald-500" />Expected centre</span></div></div>}

                <div className="mt-3 flex min-w-0 flex-wrap gap-1.5" aria-label={`${samples.length} simulated outcomes`}>
                  {samples.slice(-20).map((sample, index) => <motion.span key={`${seed}-${index}-${sample}`} initial={reducedMotion ? false : { opacity: 0, scale: 0.6, y: 5 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ delay: reducedMotion ? 0 : Math.min(index * 0.025, 0.35) }} className="max-w-full truncate rounded-full border border-blue-100 bg-white px-2 py-1 text-[9px] font-black tabular-nums text-blue-700 dark:border-blue-900 dark:bg-slate-900 dark:text-blue-200" title={format(sample)}>{format(sample)}</motion.span>)}
                  {samples.length > 20 && <span className="rounded-full bg-slate-200 px-2 py-1 text-[9px] font-black text-slate-500 dark:bg-slate-800">+{samples.length - 20} earlier</span>}
                </div>
                {!Number.isFinite(theoreticalMean) && <p className="mt-3 rounded-xl bg-amber-50 p-3 text-xs font-semibold leading-5 text-amber-800 dark:bg-amber-950/30 dark:text-amber-200">At these parameters the theoretical mean is not finite, so the running average need not settle. That instability is part of this distribution’s tail behaviour.</p>}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
