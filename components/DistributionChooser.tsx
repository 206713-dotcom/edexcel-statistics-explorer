"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, BarChart3, Beaker, CheckCircle2, Compass, RotateCcw, Scale } from "lucide-react";

type Family = "count" | "measurement" | "statistic";

const families = [
  { id: "count" as const, label: "A count or trial number", example: "Faults, arrivals, attempts or successes", icon: BarChart3, tone: "from-blue-600 to-cyan-500" },
  { id: "measurement" as const, label: "A continuous measurement", example: "Mass, time, length or a modelled density", icon: Beaker, tone: "from-emerald-500 to-teal-600" },
  { id: "statistic" as const, label: "A standardised or test statistic", example: "z, χ², t or a variance ratio", icon: Scale, tone: "from-violet-600 to-indigo-500" },
];

const choices = {
  count: [
    { question: "A fixed set of equally likely integers", name: "Discrete Uniform", href: "/discrete#discrete-uniform", why: "Every integer in a finite range has the same probability.", checks: ["Finite integer support", "All values equally likely"] },
    { question: "Successes in a fixed number of independent trials", name: "Binomial", href: "/discrete#binomial", why: "There are n trials, two outcomes per trial and a constant success probability p.", checks: ["Fixed n", "Independent trials", "Constant p"] },
    { question: "Events occurring in a fixed time or space interval", name: "Poisson", href: "/discrete#poisson", why: "It models independent events at an approximately constant average rate.", checks: ["Count in an interval", "Constant rate", "Independent events"] },
    { question: "The trial number of the first success", name: "Geometric", href: "/discrete#geometric", why: "It models how long you wait until the first success.", checks: ["Independent trials", "Constant p", "Count starts at 1"] },
    { question: "The trial number of the rth success", name: "Negative Binomial", href: "/discrete#negative-binomial", why: "It extends the Geometric model to waiting for several successes.", checks: ["Wait for r successes", "Independent trials", "Constant p"] },
  ],
  measurement: [
    { question: "Every value in a finite interval is equally likely", name: "Continuous Uniform", href: "/continuous#continuous-uniform", why: "Probability depends only on interval length inside [a,b].", checks: ["Bounded interval", "Constant density"] },
    { question: "Values cluster symmetrically around a mean", name: "Normal", href: "/continuous#normal", why: "A bell-shaped model is appropriate for many measurements produced by many small effects.", checks: ["Continuous variable", "Roughly symmetric", "Tails plausible"] },
    { question: "The value is already measured in standard deviations", name: "Standard Normal", href: "/continuous#standard-normal", why: "A z-score describes signed distance from the mean in standard-deviation units.", checks: ["Mean 0", "Variance 1", "Value is a z-score"] },
    { question: "A custom non-negative density is given", name: "General continuous random variable", href: "/continuous#general-continuous", why: "Use the supplied PDF and integrate it to obtain probabilities and moments.", checks: ["Density is non-negative", "Total area is 1"] },
  ],
  statistic: [
    { question: "A sum of squared standardised discrepancies", name: "Chi-squared", href: "/continuous#chi-squared", why: "χ² models squared Normal components and appears in goodness-of-fit and variance tests.", checks: ["Positive statistic", "Correct degrees of freedom", "Usually a right tail"] },
    { question: "A mean divided by an estimated standard error", name: "t distribution", href: "/continuous#t", why: "Use t when population variance is unknown, especially for a small Normal sample.", checks: ["σ unknown", "Use n−1 df", "Normal/large-sample justification"] },
    { question: "A ratio of two independent sample variances", name: "F distribution", href: "/continuous#f", why: "F models an ordered ratio of independent variance estimates.", checks: ["Two independent samples", "Normal populations", "df order matches ratio"] },
  ],
};

export function DistributionChooser() {
  const [family, setFamily] = useState<Family | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const reduceMotion = useReducedMotion();
  const recommendation = family !== null && selected !== null ? choices[family][selected] : null;

  const reset = () => { setFamily(null); setSelected(null); };

  return (
    <div className="card overflow-hidden">
      <div className="border-b bg-gradient-to-r from-blue-50 via-white to-emerald-50 p-5 sm:p-7 dark:from-blue-950/35 dark:via-slate-900 dark:to-emerald-950/25">
        <div className="flex flex-wrap items-start gap-4"><div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-emerald-500 text-white shadow-lg shadow-blue-500/20"><Compass size={24} /></div><div className="min-w-0 flex-1"><p className="eyebrow">Model decision lab</p><h2 className="mt-1 text-2xl font-black text-ink sm:text-3xl dark:text-white">Which distribution should I use?</h2><p className="mt-2 max-w-3xl text-sm leading-6 text-slate-600 dark:text-slate-300">Describe what the random variable measures. The lab will suggest a model and the assumptions you must mention in an exam.</p></div>{(family || selected !== null) && <button onClick={reset} className="secondary-button"><RotateCcw size={16} />Start again</button>}</div>
      </div>

      <div className="p-5 sm:p-7">
        <div className="mb-5 flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-400"><span className={`flex h-6 w-6 items-center justify-center rounded-full ${family ? "bg-emerald-500 text-white" : "bg-blue-600 text-white"}`}>{family ? "✓" : "1"}</span><span>Variable type</span><span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" /><span className={`flex h-6 w-6 items-center justify-center rounded-full ${recommendation ? "bg-emerald-500 text-white" : family ? "bg-blue-600 text-white" : "bg-slate-200 text-slate-500 dark:bg-slate-700"}`}>{recommendation ? "✓" : "2"}</span><span>Situation</span><span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" /><span className={`flex h-6 w-6 items-center justify-center rounded-full ${recommendation ? "bg-blue-600 text-white" : "bg-slate-200 text-slate-500 dark:bg-slate-700"}`}>3</span><span className="hidden sm:inline">Recommendation</span></div>

        <AnimatePresence mode="wait" initial={false}>
          {!family && <motion.div key="families" initial={reduceMotion ? false : { opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={reduceMotion ? undefined : { opacity: 0, x: -20 }}><p className="mb-4 font-black">What kind of value does your random variable take?</p><div className="grid gap-3 md:grid-cols-3">{families.map(item => { const Icon = item.icon; return <button key={item.id} onClick={() => setFamily(item.id)} className="group min-w-0 rounded-2xl border bg-white p-4 text-left transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-lg dark:bg-slate-900"><span className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${item.tone} text-white`}><Icon size={20} /></span><span className="mt-4 block break-words font-black text-ink dark:text-white">{item.label}</span><span className="mt-1 block text-sm leading-6 text-slate-500">{item.example}</span><ArrowRight className="mt-4 text-blue-500 transition-transform group-hover:translate-x-1" size={18} /></button>; })}</div></motion.div>}

          {family && selected === null && <motion.div key={family} initial={reduceMotion ? false : { opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={reduceMotion ? undefined : { opacity: 0, x: -20 }}><button onClick={() => setFamily(null)} className="mb-4 inline-flex items-center gap-1 text-xs font-black text-blue-600 hover:underline"><ArrowLeft size={14} />Change variable type</button><p className="mb-4 font-black">Which description fits the situation best?</p><div className="grid gap-2">{choices[family].map((item, index) => <button key={item.name} onClick={() => setSelected(index)} className="group flex min-w-0 items-center gap-3 rounded-2xl border bg-white p-4 text-left transition hover:border-blue-300 hover:bg-blue-50/50 dark:bg-slate-900 dark:hover:bg-blue-950/20"><span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-black text-blue-700 dark:bg-blue-950 dark:text-blue-200">{index + 1}</span><span className="min-w-0 flex-1 break-words text-sm font-bold text-slate-700 dark:text-slate-200">{item.question}</span><ArrowRight className="shrink-0 text-blue-500 transition-transform group-hover:translate-x-1" size={17} /></button>)}</div></motion.div>}

          {recommendation && <motion.div key={recommendation.name} initial={reduceMotion ? false : { opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }}><div className="rounded-[1.5rem] border border-emerald-200 bg-gradient-to-br from-emerald-50 to-cyan-50 p-5 sm:p-7 dark:border-emerald-900 dark:from-emerald-950/30 dark:to-cyan-950/20"><p className="flex items-center gap-2 text-xs font-black uppercase tracking-[.18em] text-emerald-600 dark:text-emerald-300"><CheckCircle2 size={17} />Best starting model</p><h3 className="mt-3 text-3xl font-black tracking-tight text-ink dark:text-white">{recommendation.name}</h3><p className="mt-3 max-w-3xl leading-7 text-slate-700 dark:text-slate-200">{recommendation.why}</p><div className="mt-5 grid gap-2 sm:grid-cols-3">{recommendation.checks.map(check => <div key={check} className="flex items-start gap-2 rounded-xl bg-white/75 p-3 text-sm font-bold text-slate-700 dark:bg-slate-900/60 dark:text-slate-200"><CheckCircle2 className="mt-0.5 shrink-0 text-emerald-500" size={16} />{check}</div>)}</div><div className="mt-6 flex flex-wrap gap-3"><Link href={recommendation.href} className="primary-button">Open the interactive lab<ArrowRight size={17} /></Link><button onClick={() => setSelected(null)} className="secondary-button"><ArrowLeft size={16} />Choose another</button></div></div><p className="mt-4 text-xs leading-5 text-slate-500"><strong>Exam habit:</strong> define the random variable, state the model with its parameters, then justify the assumptions. If no listed model fits, use the general continuous PDF lab or derive a model from the question.</p></motion.div>}
        </AnimatePresence>
      </div>
    </div>
  );
}
