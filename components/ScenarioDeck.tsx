"use client";

import { Check, MapPin, Play, Sparkles } from "lucide-react";
import clsx from "clsx";
import type { ScenarioPreset } from "@/lib/scenarios";

const tones = {
  blue: "from-blue-500/15 to-cyan-400/5 border-blue-200 hover:border-blue-400 dark:border-blue-900/80",
  green: "from-emerald-500/15 to-teal-400/5 border-emerald-200 hover:border-emerald-400 dark:border-emerald-900/80",
  violet: "from-violet-500/15 to-blue-400/5 border-violet-200 hover:border-violet-400 dark:border-violet-900/80",
  amber: "from-amber-500/15 to-orange-400/5 border-amber-200 hover:border-amber-400 dark:border-amber-900/80",
};

export function ScenarioDeck({ scenarios, activeId, onSelect }: { scenarios: ScenarioPreset[]; activeId: string | null; onSelect: (scenario: ScenarioPreset) => void }) {
  return (
    <section className="border-b bg-gradient-to-r from-slate-50 via-white to-blue-50/50 px-5 py-5 sm:px-7 dark:from-slate-950/30 dark:via-slate-900 dark:to-blue-950/20">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div><p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[.2em] text-emerald-600 dark:text-emerald-300"><Sparkles size={14} />Reality mode</p><h3 className="mt-1 text-lg font-black text-ink dark:text-white">Put this distribution to work</h3></div>
        <p className="max-w-md text-xs leading-5 text-slate-500 dark:text-slate-400">Load a realistic model, then adjust its assumptions and see how the answer changes.</p>
      </div>
      <div className={clsx("grid gap-3", scenarios.length > 1 && "lg:grid-cols-2")}>
        {scenarios.map(scenario => {
          const active = activeId === scenario.id;
          return (
            <button key={scenario.id} data-testid={`scenario-${scenario.id}`} aria-label={`Load scenario: ${scenario.title}`} onClick={() => onSelect(scenario)} aria-pressed={active} className={clsx("group relative overflow-hidden rounded-2xl border bg-gradient-to-br p-4 text-left transition duration-300 hover:-translate-y-0.5 hover:shadow-lg", tones[scenario.tone], active && "ring-2 ring-blue-500 ring-offset-2 dark:ring-offset-slate-900")}>
              <div aria-hidden="true" className="absolute -right-5 -top-7 text-7xl opacity-[.08] transition group-hover:scale-110 group-hover:opacity-[.14]">{scenario.emoji}</div>
              <div className="relative flex gap-3">
                <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/80 bg-white/90 text-2xl shadow-sm dark:border-slate-700 dark:bg-slate-900">{scenario.emoji}</span>
                <div className="min-w-0 flex-1"><p className="flex items-center gap-1 text-[9px] font-black uppercase tracking-[.16em] text-slate-400"><MapPin size={11} />{scenario.sector}</p><p className="mt-1 font-black text-ink dark:text-white">{scenario.title}</p><p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">{scenario.description}</p></div>
                <span className={clsx("flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition", active ? "bg-emerald-500 text-white" : "bg-white text-blue-600 shadow-sm group-hover:bg-blue-600 group-hover:text-white dark:bg-slate-800")}>
                  {active ? <Check size={16} /> : <Play size={14} fill="currentColor" />}
                </span>
              </div>
              <div className="relative mt-3 rounded-xl border border-white/70 bg-white/65 px-3 py-2 text-xs font-bold text-slate-700 backdrop-blur dark:border-white/10 dark:bg-black/15 dark:text-slate-200"><span className="mr-1 text-blue-500">Question:</span>{scenario.question}</div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
