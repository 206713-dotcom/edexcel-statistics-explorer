"use client";

import { useState } from "react";
import { BlockMath } from "react-katex";
import { ArrowRight, Network, Sparkles } from "lucide-react";
import clsx from "clsx";

const connections = [
  { id: "bin-po", from: "Binomial", bridge: "rare events", to: "Poisson", explanation: "When n is large and p is small, keep the Binomial mean np as the Poisson rate.", formula: "B(n,p)\\approx Po(np)" },
  { id: "bin-normal", from: "Binomial", bridge: "many trials", to: "Normal", explanation: "When np and n(1−p) are sufficiently large, use a Normal model and a continuity correction.", formula: "B(n,p)\\approx N(np,np(1-p))" },
  { id: "normal-z", from: "Normal", bridge: "standardise", to: "Standard Normal", explanation: "Subtract the mean and divide by the standard deviation. The location and measurement units disappear.", formula: "Z=\\frac{X-\\mu}{\\sigma}\\sim N(0,1)" },
  { id: "z-chi", from: "Standard Normals", bridge: "square and add", to: "Chi-squared", explanation: "The sum of squares of v independent Standard Normal variables has a χ² distribution with v degrees of freedom.", formula: "\\sum_{i=1}^{v}Z_i^2\\sim\\chi^2(v)" },
  { id: "normal-t", from: "Normal mean", bridge: "estimate σ", to: "t", explanation: "Replacing an unknown population standard deviation by the sample standard deviation creates heavier tails.", formula: "\\frac{\\bar X-\\mu}{S/\\sqrt n}\\sim t(n-1)" },
  { id: "chi-f", from: "Two variances", bridge: "take a ratio", to: "F", explanation: "A ratio of independent scaled χ² variables produces the F distribution.", formula: "\\frac{U/v_1}{V/v_2}\\sim F(v_1,v_2)" },
  { id: "poi-sum", from: "Independent Poissons", bridge: "add", to: "Poisson", explanation: "Independent event counts combine by adding their rates, which can also be proved by multiplying PGFs.", formula: "X+Y\\sim Po(\\lambda_X+\\lambda_Y)" },
  { id: "pgf", from: "PGF", bridge: "differentiate", to: "Moments", explanation: "Differentiate at s=1 to recover the mean and factorial second moment.", formula: "G'_X(1)=E(X),\\quad G''_X(1)=E[X(X-1)]" },
];

export function FormulaConnectionsMap() {
  const [active, setActive] = useState(connections[2].id);
  const selected = connections.find(item => item.id === active)!;
  return (
    <section className="card mb-8 overflow-hidden">
      <div className="flex items-start gap-3 border-b bg-gradient-to-r from-blue-50 via-white to-violet-50 p-5 sm:p-6 dark:from-blue-950/30 dark:via-slate-900 dark:to-violet-950/25"><div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-violet-500 text-white"><Network size={21} /></div><div><p className="eyebrow">Formula connections</p><h2 className="mt-1 text-xl font-black text-ink dark:text-white">See how the course fits together</h2><p className="mt-1 text-sm leading-6 text-slate-500">Select a pathway to reveal the mathematical bridge between models.</p></div></div>
      <div className="p-4 sm:p-6">
        <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-4">{connections.map(item => <button key={item.id} onClick={() => setActive(item.id)} aria-pressed={active === item.id} className={clsx("min-w-0 rounded-2xl border p-3 text-left transition", active === item.id ? "border-blue-400 bg-blue-50 shadow-md dark:bg-blue-950/30" : "bg-white hover:border-blue-200 dark:bg-slate-900")}><span className="block truncate text-xs font-black text-slate-500">{item.from}</span><span className="my-1 flex items-center gap-1 text-[10px] font-black uppercase tracking-wider text-blue-500"><span className="truncate">{item.bridge}</span><ArrowRight className="shrink-0" size={13} /></span><span className="block truncate text-sm font-black text-ink dark:text-white">{item.to}</span></button>)}</div>
        <div className="mt-4 grid min-w-0 gap-4 rounded-2xl bg-[#071a2f] p-5 text-white lg:grid-cols-[1fr_1.1fr] lg:items-center"><div className="min-w-0"><p className="flex items-center gap-2 text-xs font-black uppercase tracking-[.18em] text-cyan-300"><Sparkles size={15} />{selected.from} → {selected.to}</p><p className="mt-3 text-sm leading-6 text-slate-200">{selected.explanation}</p></div><div className="min-w-0 overflow-x-auto rounded-xl bg-white/10 px-3 text-sm"><BlockMath math={selected.formula} /></div></div>
      </div>
    </section>
  );
}
