"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, FlaskConical, MapPin, Play, Sparkles, X } from "lucide-react";
import clsx from "clsx";
import type { ScenarioPreset } from "@/lib/scenarios";

const tones = {
  blue: "from-blue-500/15 to-cyan-400/5 border-blue-200 hover:border-blue-400 dark:border-blue-900/80",
  green: "from-emerald-500/15 to-teal-400/5 border-emerald-200 hover:border-emerald-400 dark:border-emerald-900/80",
  violet: "from-violet-500/15 to-blue-400/5 border-violet-200 hover:border-violet-400 dark:border-violet-900/80",
  amber: "from-amber-500/15 to-orange-400/5 border-amber-200 hover:border-amber-400 dark:border-amber-900/80",
};

type Prediction = "less" | "similar" | "more";
interface CoachPrompt { action: string; answer: Prediction; reason: string }

const coaches: Record<string, CoachPrompt> = {
  "fair-game": { action: "Change the largest face from 6 to 10 while keeping ‘at least 5’.", answer: "more", reason: "Six of the ten outcomes now qualify, instead of two of the six." },
  "random-seat": { action: "Increase the total seats from 30 to 60 but keep seats 10–15 selected.", answer: "less", reason: "The six favourable seats become a smaller fraction of a wider equally likely set." },
  "quality-control": { action: "Raise the defect probability from 0.03 to 0.08.", answer: "less", reason: "More defects are expected, so seeing at most one becomes less likely." },
  "treatment-response": { action: "Raise the treatment success probability from 0.65 to 0.75.", answer: "more", reason: "The centre np moves right, placing more mass beyond 55 responses." },
  "emergency-calls": { action: "Raise the average call rate from 4.5 to 7.", answer: "more", reason: "The Poisson mass shifts right, towards and beyond seven calls." },
  "website-errors": { action: "Raise the error rate from 2 to 4 per hour.", answer: "less", reason: "A busier error process makes zero or one error less common." },
  "first-conversion": { action: "Raise the conversion probability from 0.18 to 0.35.", answer: "more", reason: "A success is more likely on every attempt, so the first sale arrives sooner." },
  "free-throw": { action: "Lower the scoring probability from 0.75 to 0.50.", answer: "more", reason: "Missing early attempts becomes more likely, stretching the waiting-time tail." },
  "sales-target": { action: "Raise the closing probability from 0.22 to 0.35.", answer: "more", reason: "Five successes are more likely to arrive within the first 30 leads." },
  "bus-arrival": { action: "Widen the possible wait from 12 to 20 minutes.", answer: "less", reason: "The first four minutes occupy a smaller fraction of the full uniform interval." },
  "delivery-window": { action: "Extend the upper limit from 40 to 55 minutes.", answer: "less", reason: "The fixed 25–32 minute slice becomes a smaller part of the wider rectangle." },
  "fill-volume": { action: "Double the standard deviation from 4 ml to 8 ml.", answer: "less", reason: "The bell spreads out, leaving less area inside the fixed 492–508 ml band." },
  "exam-scores": { action: "Raise the mean score from 65 to 72 while keeping the spread fixed.", answer: "more", reason: "The whole bell shifts right, placing more area beyond 80." },
  "rare-z-score": { action: "Move the boundary from z = 1.96 to z = 2.58.", answer: "less", reason: "The farther-right Standard Normal tail contains less area." },
  "variance-audit": { action: "Raise the degrees of freedom from 20 to 35.", answer: "more", reason: "The chi-squared centre moves from 20 to 35, so 31.41 is no longer as far into the right tail." },
  "battery-trial": { action: "Raise the degrees of freedom from 10 to 60.", answer: "less", reason: "The t tails become lighter and move closer to the Standard Normal tails." },
  "machine-precision": { action: "Raise both degrees of freedom substantially.", answer: "less", reason: "The F distribution concentrates more tightly near 1, making 2.4 more extreme." },
};

export function ScenarioDeck({ distributionId, scenarios, activeId, onSelect }: { distributionId: string; scenarios: ScenarioPreset[]; activeId: string | null; onSelect: (scenario: ScenarioPreset) => void }) {
  const reducedMotion = useReducedMotion();
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const activeScenario = scenarios.find((scenario) => scenario.id === activeId);
  const coach = activeScenario ? coaches[activeScenario.id] : undefined;

  const selectScenario = (scenario: ScenarioPreset) => {
    setPrediction(null);
    onSelect(scenario);
  };

  return (
    <section className="border-b bg-gradient-to-r from-slate-50 via-white to-blue-50/50 px-5 py-5 sm:px-7 dark:from-slate-950/30 dark:via-slate-900 dark:to-blue-950/20" data-model={distributionId}>
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div><p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[.2em] text-emerald-600 dark:text-emerald-300"><Sparkles size={14} />Reality mode</p><h3 className="mt-1 text-lg font-black text-ink dark:text-white">Put this distribution to work</h3></div>
        <p className="max-w-md text-xs leading-5 text-slate-500 dark:text-slate-400">Load a realistic model, predict a change, then test your idea on the live graph.</p>
      </div>
      <div className={clsx("grid gap-3", scenarios.length > 1 && "lg:grid-cols-2")}>
        {scenarios.map((scenario) => {
          const active = activeId === scenario.id;
          return (
            <motion.button
              layout
              whileHover={reducedMotion ? undefined : { y: -4, scale: 1.008 }}
              whileTap={reducedMotion ? undefined : { scale: 0.985 }}
              key={scenario.id}
              data-testid={`scenario-${scenario.id}`}
              aria-label={`Load scenario: ${scenario.title}`}
              onClick={() => selectScenario(scenario)}
              aria-pressed={active}
              className={clsx("group relative overflow-hidden rounded-2xl border bg-gradient-to-br p-4 text-left transition duration-300 hover:shadow-lg", tones[scenario.tone], active && "ring-2 ring-blue-500 ring-offset-2 dark:ring-offset-slate-900")}
            >
              <div aria-hidden="true" className="absolute -right-5 -top-7 text-7xl opacity-[.08] transition duration-500 group-hover:rotate-6 group-hover:scale-125 group-hover:opacity-[.16]">{scenario.emoji}</div>
              <div className="relative flex gap-3">
                <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-white/80 bg-white/90 text-2xl shadow-sm dark:border-slate-700 dark:bg-slate-900">{scenario.emoji}</span>
                <div className="min-w-0 flex-1"><p className="flex items-center gap-1 text-[9px] font-black uppercase tracking-[.16em] text-slate-400"><MapPin size={11} />{scenario.sector}</p><p className="mt-1 break-words font-black text-ink dark:text-white">{scenario.title}</p><p className="mt-1 break-words text-xs leading-5 text-slate-600 dark:text-slate-300">{scenario.description}</p></div>
                <span className={clsx("flex h-8 w-8 shrink-0 items-center justify-center rounded-xl transition", active ? "bg-emerald-500 text-white" : "bg-white text-blue-600 shadow-sm group-hover:bg-blue-600 group-hover:text-white dark:bg-slate-800")}>
                  {active ? <Check size={16} /> : <Play size={14} fill="currentColor" />}
                </span>
              </div>
              <div className="relative mt-3 rounded-xl border border-white/70 bg-white/65 px-3 py-2 text-xs font-bold leading-5 text-slate-700 backdrop-blur dark:border-white/10 dark:bg-black/15 dark:text-slate-200"><span className="mr-1 text-blue-500">Question:</span>{scenario.question}</div>
            </motion.button>
          );
        })}
      </div>

      <AnimatePresence initial={false}>
        {activeScenario && coach && (
          <motion.div
            key={activeScenario.id}
            initial={reducedMotion ? false : { opacity: 0, height: 0, y: -8 }}
            animate={{ opacity: 1, height: "auto", y: 0 }}
            exit={reducedMotion ? undefined : { opacity: 0, height: 0 }}
            className="overflow-hidden"
          >
            <div className="mt-4 rounded-[1.4rem] border border-blue-200 bg-gradient-to-br from-blue-600 to-indigo-700 p-4 text-white shadow-lg shadow-blue-500/15 sm:p-5">
              <div className="flex items-start gap-3"><FlaskConical className="mt-0.5 shrink-0 text-cyan-300" size={20} /><div className="min-w-0"><p className="text-[10px] font-black uppercase tracking-[.18em] text-cyan-200">Predict before you test</p><p className="mt-1 break-words text-sm font-bold leading-6">{coach.action} What happens to the highlighted probability?</p></div></div>
              <div className="mt-4 grid grid-cols-3 gap-2" role="group" aria-label="Choose your probability prediction">
                {(["less", "similar", "more"] as const).map((choice) => <button key={choice} onClick={() => setPrediction(choice)} aria-pressed={prediction === choice} className={clsx("rounded-xl border px-2 py-2.5 text-xs font-black capitalize transition hover:-translate-y-0.5", prediction === choice ? "border-white bg-white text-blue-700 shadow-md" : "border-white/25 bg-white/10 text-white hover:bg-white/20")}>{choice}</button>)}
              </div>
              <AnimatePresence mode="wait" initial={false}>
                {prediction && <motion.div key={prediction} initial={reducedMotion ? false : { opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} className={clsx("mt-3 flex items-start gap-2 rounded-xl px-3 py-2.5 text-xs leading-5", prediction === coach.answer ? "bg-emerald-400/20 text-emerald-50" : "bg-amber-300/20 text-amber-50")}>
                  {prediction === coach.answer ? <Check className="mt-0.5 shrink-0" size={15} /> : <X className="mt-0.5 shrink-0" size={15} />}
                  <p><span className="font-black">{prediction === coach.answer ? "Good prediction." : `The probability should become ${coach.answer}.`}</span> {coach.reason} Now use the Movement Lab to test it.</p>
                </motion.div>}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
