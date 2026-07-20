"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { InlineMath } from "react-katex";
import { Bar, BarChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowRight, Fish, RefreshCw, Sparkles, Waves } from "lucide-react";
import clsx from "clsx";
import { ParameterSlider } from "@/components/ParameterSlider";

function seededRandom(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function normalValues(count: number, mean: number, standardDeviation: number, seed: number) {
  const random = seededRandom(seed);
  const values: number[] = [];
  while (values.length < count) {
    const u1 = Math.max(1e-12, random());
    const u2 = random();
    const radius = Math.sqrt(-2 * Math.log(u1));
    values.push(mean + standardDeviation * radius * Math.cos(2 * Math.PI * u2));
    if (values.length < count) values.push(mean + standardDeviation * radius * Math.sin(2 * Math.PI * u2));
  }
  return values;
}

const value = (number: number) => number.toLocaleString(undefined, { maximumFractionDigits: 2 });

export function FishMassStandardisationLab() {
  const reducedMotion = useReducedMotion();
  const [populationMean, setPopulationMean] = useState(500);
  const [populationSd, setPopulationSd] = useState(60);
  const [sampleSize, setSampleSize] = useState(6);
  const [seed, setSeed] = useState(2718);
  const [stage, setStage] = useState<1 | 2 | 3>(1);
  const [standardise, setStandardise] = useState<"fish" | "mean">("mean");
  const [selectedFish, setSelectedFish] = useState(0);

  const fishMasses = useMemo(
    () => normalValues(sampleSize, populationMean, populationSd, seed).map((mass) => Math.max(1, mass)),
    [sampleSize, populationMean, populationSd, seed],
  );
  const sampleMean = fishMasses.reduce((sum, mass) => sum + mass, 0) / fishMasses.length;
  const standardError = populationSd / Math.sqrt(sampleSize);
  const chosenFish = fishMasses[selectedFish % fishMasses.length];
  const zScore = standardise === "fish" ? (chosenFish - populationMean) / populationSd : (sampleMean - populationMean) / standardError;

  const samplingData = useMemo(() => {
    const repetitionCount = 300;
    const allFish = normalValues(repetitionCount * sampleSize, populationMean, populationSd, seed + 991);
    const means = Array.from({ length: repetitionCount }, (_, repetition) => {
      let sum = 0;
      for (let index = 0; index < sampleSize; index += 1) sum += allFish[repetition * sampleSize + index];
      return sum / sampleSize;
    });
    const empiricalMean = means.reduce((sum, mean) => sum + mean, 0) / means.length;
    const low = populationMean - 3.6 * standardError;
    const high = populationMean + 3.6 * standardError;
    const binCount = 19;
    const width = (high - low) / binCount;
    const bins = Array.from({ length: binCount }, (_, index) => ({ x: low + (index + 0.5) * width, count: 0 }));
    means.forEach((mean) => {
      const index = Math.max(0, Math.min(binCount - 1, Math.floor((mean - low) / width)));
      bins[index].count += 1;
    });
    return { bins, empiricalMean };
  }, [sampleSize, populationMean, populationSd, seed, standardError]);

  const newCatch = () => {
    setSeed((current) => current + 37);
    setSelectedFish(0);
    setStage(1);
  };

  return (
    <section className="border-b bg-gradient-to-br from-cyan-50 via-white to-blue-50 px-5 py-6 dark:from-cyan-950/20 dark:via-slate-900 dark:to-blue-950/25 sm:px-7 sm:py-8">
      <div className="overflow-hidden rounded-[2rem] border border-cyan-200 bg-white shadow-[0_24px_80px_rgba(6,182,212,.16)] dark:border-cyan-900/70 dark:bg-slate-900/80">
        <div className="relative overflow-hidden border-b border-cyan-100 bg-gradient-to-r from-[#062a45] via-[#064e68] to-[#087f8c] p-5 text-white sm:p-7">
          <div aria-hidden="true" className="absolute -right-8 -top-12 opacity-10"><Fish size={180} /></div>
          <div className="relative flex items-start gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-cyan-300 text-cyan-950 shadow-lg shadow-cyan-950/20"><Fish size={25} /></span>
            <div className="min-w-0"><p className="text-[10px] font-black uppercase tracking-[.2em] text-cyan-200">Standard Normal story lab</p><h3 className="mt-1 break-words text-xl font-black sm:text-2xl">Fish mass: from a catch to a z-score</h3><p className="mt-2 max-w-3xl text-sm leading-6 text-cyan-50/85">The “mean, then mean again” idea belongs to repeated samples and the Central Limit Theorem. Standardising is the final step: measure how many standard errors a result is from the population mean.</p></div>
          </div>
        </div>

        <div className="grid min-w-0 gap-6 p-5 sm:p-7 xl:grid-cols-[310px_minmax(0,1fr)]">
          <aside className="min-w-0 space-y-3">
            <div><p className="text-[10px] font-black uppercase tracking-[.18em] text-cyan-600 dark:text-cyan-300">Fish population</p><p className="mt-1 text-sm leading-6 text-slate-600 dark:text-slate-300">Suppose masses follow <InlineMath math={`W\\sim N(${populationMean},${populationSd ** 2})`} /> grams.</p></div>
            <ParameterSlider label="Population mean μ (g)" value={populationMean} min={300} max={800} step={5} onChange={setPopulationMean} />
            <ParameterSlider label="Population SD σ (g)" value={populationSd} min={10} max={150} step={5} onChange={setPopulationSd} />
            <ParameterSlider label="Fish in each sample n" value={sampleSize} min={2} max={30} step={1} onChange={(next) => { setSampleSize(next); setSelectedFish(0); }} />
            <button onClick={newCatch} className="secondary-button w-full"><RefreshCw size={16} />Catch a new random sample</button>
          </aside>

          <div className="min-w-0">
            <div className="grid grid-cols-3 gap-2" aria-label="Fish sampling stages">
              {[
                { id: 1 as const, label: "1. Catch fish" },
                { id: 2 as const, label: "2. Find x̄" },
                { id: 3 as const, label: "3. Repeat" },
              ].map((item) => <button key={item.id} onClick={() => setStage(item.id)} aria-pressed={stage === item.id} className={clsx("min-w-0 rounded-xl border px-2 py-2.5 text-xs font-black transition", stage === item.id ? "border-blue-600 bg-blue-600 text-white shadow-lg shadow-blue-500/20" : stage > item.id ? "border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-200" : "border-slate-200 bg-slate-50 text-slate-500 dark:border-slate-700 dark:bg-slate-800")}>{item.label}</button>)}
            </div>

            <div className="mt-4 rounded-[1.5rem] border border-cyan-100 bg-gradient-to-b from-cyan-50/80 to-white p-4 dark:border-cyan-900/60 dark:from-cyan-950/20 dark:to-slate-900 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-[10px] font-black uppercase tracking-wider text-cyan-600 dark:text-cyan-300">Today’s catch</p><p className="text-sm font-bold text-slate-600 dark:text-slate-300">Click a fish to standardise its individual mass.</p></div><span className="rounded-full bg-white px-3 py-1 text-[10px] font-black text-slate-500 shadow-sm dark:bg-slate-800">n = {sampleSize}</span></div>
              <motion.div layout className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
                {fishMasses.map((mass, index) => {
                  const scale = Math.max(0.78, Math.min(1.22, 1 + (mass - populationMean) / (populationSd * 7)));
                  return <motion.button
                    layout
                    key={`${seed}-${index}`}
                    initial={reducedMotion ? false : { opacity: 0, x: -35, rotate: -8 }}
                    animate={{ opacity: 1, x: 0, rotate: 0 }}
                    transition={{ delay: reducedMotion ? 0 : Math.min(index * 0.055, 0.45), type: "spring", stiffness: 220, damping: 18 }}
                    onClick={() => { setSelectedFish(index); setStandardise("fish"); setStage((current) => Math.max(2, current) as 2 | 3); }}
                    aria-label={`Fish ${index + 1}, mass ${value(mass)} grams`}
                    aria-pressed={standardise === "fish" && selectedFish % fishMasses.length === index}
                    className={clsx("min-w-0 overflow-hidden rounded-2xl border bg-white p-2 text-center transition hover:-translate-y-1 hover:shadow-md dark:bg-slate-900", standardise === "fish" && selectedFish % fishMasses.length === index ? "border-cyan-500 ring-2 ring-cyan-300" : "border-cyan-100 dark:border-cyan-900")}
                  >
                    <Fish className="mx-auto text-cyan-500" style={{ transform: `scale(${scale})` }} size={31} />
                    <span className="mt-1 block truncate text-[10px] font-black tabular-nums text-slate-600 dark:text-slate-300" title={`${value(mass)} g`}>{value(mass)} g</span>
                  </motion.button>;
                })}
              </motion.div>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              {stage >= 2 && <motion.div key="calculation" initial={reducedMotion ? false : { opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="mt-4 grid min-w-0 gap-3 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
                <div className="min-w-0 overflow-hidden rounded-[1.5rem] bg-gradient-to-br from-slate-950 to-blue-950 p-4 text-white sm:p-5">
                  <p className="text-[10px] font-black uppercase tracking-[.18em] text-cyan-300">First mean</p>
                  <p className="mt-2 text-xs leading-5 text-slate-300">Add the {sampleSize} fish masses and divide by {sampleSize}.</p>
                  <p className="numeric-value mt-3 font-black text-white" title={`${value(sampleMean)} grams`}>x̄ = {value(sampleMean)} g</p>
                  <p className="mt-2 text-xs font-semibold text-blue-200">Its standard error is σ/√n = {value(standardError)} g.</p>
                </div>

                <div className="min-w-0 rounded-[1.5rem] border border-blue-200 bg-blue-50 p-4 dark:border-blue-900 dark:bg-blue-950/25 sm:p-5">
                  <div className="flex rounded-xl bg-white p-1 shadow-sm dark:bg-slate-900" role="group" aria-label="Choose what to standardise">
                    <button onClick={() => setStandardise("fish")} aria-pressed={standardise === "fish"} className={clsx("min-w-0 flex-1 rounded-lg px-2 py-2 text-xs font-black transition", standardise === "fish" ? "bg-cyan-500 text-white" : "text-slate-500")}>One fish</button>
                    <button onClick={() => setStandardise("mean")} aria-pressed={standardise === "mean"} className={clsx("min-w-0 flex-1 rounded-lg px-2 py-2 text-xs font-black transition", standardise === "mean" ? "bg-blue-600 text-white" : "text-slate-500")}>Sample mean</button>
                  </div>
                  <p className="mt-3 text-[10px] font-black uppercase tracking-wider text-blue-600 dark:text-blue-300">Standardise to Z</p>
                  <div className="mt-2 min-w-0 overflow-x-auto rounded-xl bg-white px-2 py-3 text-center dark:bg-slate-900">
                    <InlineMath math={standardise === "fish" ? `z=\\frac{${value(chosenFish)}-${populationMean}}{${populationSd}}=${zScore.toFixed(2)}` : `z=\\frac{${value(sampleMean)}-${populationMean}}{${populationSd}/\\sqrt{${sampleSize}}}=${zScore.toFixed(2)}`} />
                  </div>
                  <p className="mt-2 text-xs leading-5 text-slate-600 dark:text-slate-300">This result is <b>{Math.abs(zScore).toFixed(2)} {standardise === "fish" ? "standard deviations" : "standard errors"}</b> {zScore >= 0 ? "above" : "below"} μ.</p>
                </div>
              </motion.div>}
            </AnimatePresence>

            <AnimatePresence initial={false}>
              {stage >= 3 && <motion.div key="sampling" initial={reducedMotion ? false : { opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mt-4 overflow-hidden rounded-[1.5rem] border border-emerald-200 bg-emerald-50/45 p-4 dark:border-emerald-900 dark:bg-emerald-950/15 sm:p-5">
                <div className="flex flex-wrap items-start justify-between gap-3"><div><p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[.18em] text-emerald-600 dark:text-emerald-300"><Waves size={14} />The “mean again”</p><p className="mt-1 max-w-2xl text-sm leading-6 text-slate-600 dark:text-slate-300">Repeat the catch 300 times. Each bar counts sample means, not individual fish. Their average should settle near μ.</p></div><button onClick={() => setSeed((current) => current + 101)} className="secondary-button shrink-0"><Sparkles size={15} />Repeat 300</button></div>
                <div className="mt-4 h-[280px] min-w-0 overflow-hidden rounded-2xl border border-emerald-100 bg-white p-2 dark:border-emerald-900 dark:bg-slate-950 sm:h-[330px] sm:p-4">
                  <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 850, height: 330 }}>
                    <BarChart data={samplingData.bins} margin={{ top: 24, right: 18, bottom: 18, left: 2 }} barCategoryGap="5%">
                      <defs><linearGradient id="fishMeanBars" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#22d3ee" /><stop offset="100%" stopColor="#2563eb" /></linearGradient></defs>
                      <CartesianGrid vertical={false} strokeDasharray="4 7" stroke="#94a3b838" />
                      <XAxis dataKey="x" type="number" domain={["dataMin", "dataMax"]} tickFormatter={(entry) => Number(entry).toFixed(0)} tick={{ fontSize: 10 }} tickLine={false} axisLine={false} minTickGap={24} />
                      <YAxis tick={{ fontSize: 10 }} tickLine={false} axisLine={false} width={34} />
                      <Tooltip labelFormatter={(entry) => `Sample mean ≈ ${Number(entry).toFixed(1)} g`} formatter={(entry) => [`${entry} samples`, "Frequency"]} contentStyle={{ borderRadius: 14, border: "1px solid #a7f3d0" }} />
                      <ReferenceLine x={populationMean} stroke="#10b981" strokeWidth={2.5} strokeDasharray="6 5" label={{ value: "μ", position: "insideTopRight", fill: "#059669", fontWeight: 900 }} />
                      <ReferenceLine x={sampleMean} stroke="#f59e0b" strokeWidth={2} label={{ value: "today's x̄", position: "insideTopLeft", fill: "#d97706", fontSize: 10, fontWeight: 800 }} />
                      <Bar dataKey="count" fill="url(#fishMeanBars)" radius={[5, 5, 1, 1]} maxBarSize={36} isAnimationActive={!reducedMotion} animationDuration={1200} animationEasing="ease-in-out" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  <div className="soft-card min-w-0 overflow-hidden p-3"><p className="truncate text-[10px] font-black uppercase text-slate-400">Population mean</p><p className="numeric-value font-black text-emerald-600">μ = {value(populationMean)}</p></div>
                  <div className="soft-card min-w-0 overflow-hidden p-3"><p className="truncate text-[10px] font-black uppercase text-slate-400">Mean of 300 means</p><p className="numeric-value font-black text-blue-600">{value(samplingData.empiricalMean)}</p></div>
                  <div className="soft-card min-w-0 overflow-hidden p-3"><p className="truncate text-[10px] font-black uppercase text-slate-400">Spread of means</p><p className="numeric-value font-black text-violet-600">σ/√n = {value(standardError)}</p></div>
                </div>
                <p className="mt-3 flex items-start gap-2 rounded-xl bg-white p-3 text-xs font-semibold leading-5 text-slate-600 dark:bg-slate-900 dark:text-slate-300"><ArrowRight className="mt-0.5 shrink-0 text-emerald-500" size={15} /><span><b>So yes:</b> you find each sample mean, then the mean of those sample means. That second mean estimates μ. You do <b>not</b> calculate two means when standardising one observation.</span></p>
              </motion.div>}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
