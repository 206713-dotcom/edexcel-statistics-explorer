"use client";

import { useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, GitBranch, RotateCcw } from "lucide-react";

type Branch = "counts" | "categories" | "means" | "spread" | "relationship";

const branches = [
  { id: "counts" as const, label: "Counts, successes or waiting times", hint: "Exact discrete tests" },
  { id: "categories" as const, label: "Observed counts across categories", hint: "Fit to expected frequencies" },
  { id: "means" as const, label: "One or two population means", hint: "Unknown variance" },
  { id: "spread" as const, label: "One or two population variances", hint: "Normal populations" },
  { id: "relationship" as const, label: "Linear association between two variables", hint: "Product-moment correlation" },
];

const leaves = {
  counts: [
    { id: "binomial", label: "A success probability from a fixed number of trials", test: "Binomial test", assumptions: "Independent Bernoulli trials with constant p under H₀." },
    { id: "poisson", label: "An event rate in a fixed interval", test: "Poisson test", assumptions: "Independent events at a constant rate under H₀." },
    { id: "geometric", label: "A success probability from waiting times", test: "Geometric parameter test", assumptions: "Independent Geometric observations with constant p under H₀." },
  ],
  categories: [
    { id: "goodness", label: "Compare observed and expected category frequencies", test: "χ² goodness-of-fit test", assumptions: "Independent observations and sufficiently large expected frequencies." },
  ],
  means: [
    { id: "one-t", label: "One sample mean versus a claimed value", test: "One-sample t-test", assumptions: "Independent Normal sample; population variance unknown." },
    { id: "paired-t", label: "Before/after or naturally matched measurements", test: "Paired t-test", assumptions: "The within-pair differences are independent and approximately Normal." },
    { id: "pooled-t", label: "Two independent means with equal unknown variances", test: "Two-sample pooled t-test", assumptions: "Independent Normal samples with equal population variances." },
  ],
  spread: [
    { id: "variance", label: "One variance versus a claimed value", test: "Normal variance χ² test", assumptions: "An independent random sample from a Normal population." },
    { id: "fvariance", label: "Compare two population variances", test: "F-test for equal variances", assumptions: "Independent random samples from two Normal populations." },
  ],
  relationship: [
    { id: "correlation", label: "Test whether population correlation is zero", test: "Correlation hypothesis test", assumptions: "A random sample from a bivariate Normal population." },
  ],
};

export function HypothesisTestChooser({ onSelect }: { onSelect: (id: string) => void }) {
  const [branch, setBranch] = useState<Branch | null>(null);
  const [chosen, setChosen] = useState<number | null>(null);
  const result = branch !== null && chosen !== null ? leaves[branch][chosen] : null;
  const reset = () => { setBranch(null); setChosen(null); };

  return (
    <section className="card mb-6 overflow-hidden">
      <div className="flex flex-wrap items-center gap-3 border-b bg-gradient-to-r from-violet-50 via-white to-blue-50 p-5 dark:from-violet-950/30 dark:via-slate-900 dark:to-blue-950/25"><div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-blue-500 text-white"><GitBranch size={21} /></div><div className="min-w-0 flex-1"><p className="eyebrow">Test decision tree</p><h2 className="mt-1 text-xl font-black text-ink dark:text-white">Which hypothesis test should I use?</h2></div>{branch && <button onClick={reset} className="secondary-button"><RotateCcw size={16} />Reset</button>}</div>
      <div className="p-5">
        {!branch && <div><p className="mb-3 text-sm font-black">What is the parameter or relationship being tested?</p><div className="grid gap-2 md:grid-cols-2">{branches.map(item => <button key={item.id} onClick={() => setBranch(item.id)} className="group flex min-w-0 items-center gap-3 rounded-2xl border bg-white p-3.5 text-left transition hover:border-violet-300 hover:bg-violet-50/50 dark:bg-slate-900 dark:hover:bg-violet-950/20"><span className="min-w-0 flex-1"><span className="block break-words text-sm font-black text-slate-800 dark:text-white">{item.label}</span><span className="mt-0.5 block text-xs text-slate-500">{item.hint}</span></span><ArrowRight className="shrink-0 text-violet-500 transition-transform group-hover:translate-x-1" size={17} /></button>)}</div></div>}
        {branch && chosen === null && <div><button onClick={() => setBranch(null)} className="mb-3 inline-flex items-center gap-1 text-xs font-black text-violet-600 hover:underline"><ArrowLeft size={14} />Back</button><p className="mb-3 text-sm font-black">Which design describes your evidence?</p><div className="grid gap-2">{leaves[branch].map((item, index) => <button key={item.id} onClick={() => setChosen(index)} className="group flex items-center gap-3 rounded-2xl border bg-white p-3.5 text-left transition hover:border-violet-300 dark:bg-slate-900"><span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-violet-100 text-xs font-black text-violet-700 dark:bg-violet-950 dark:text-violet-200">{index + 1}</span><span className="min-w-0 flex-1 text-sm font-bold text-slate-700 dark:text-slate-200">{item.label}</span><ArrowRight className="shrink-0 text-violet-500" size={17} /></button>)}</div></div>}
        {result && <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 dark:border-emerald-900 dark:bg-emerald-950/25"><p className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-emerald-600 dark:text-emerald-300"><CheckCircle2 size={16} />Recommended test</p><h3 className="mt-2 text-2xl font-black text-ink dark:text-white">{result.test}</h3><p className="mt-2 text-sm leading-6 text-slate-700 dark:text-slate-200"><strong>Check:</strong> {result.assumptions}</p><div className="mt-4 flex flex-wrap gap-3"><button onClick={() => { onSelect(result.id); document.getElementById("test-calculator")?.scrollIntoView({ behavior: "smooth", block: "start" }); }} className="primary-button">Open this calculator<ArrowRight size={16} /></button><button onClick={() => setChosen(null)} className="secondary-button"><ArrowLeft size={16} />Choose another</button></div></div>}
      </div>
    </section>
  );
}
