"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { BlockMath } from "react-katex";
import { BookOpen, CheckCircle2, ChevronLeft, ChevronRight, ScanSearch, Sparkles, TriangleAlert, XCircle } from "lucide-react";
import clsx from "clsx";
import { diagnoseDistributionWorking, distributionLessons } from "@/lib/distributionLessons";

const stepNames = ["Situation", "Define X", "Predict", "Calculate", "Interpret"];

export function DistributionGuidedLesson({ distributionId }: { distributionId: string }) {
  const lesson = distributionLessons[distributionId];
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState(0);
  const [working, setWorking] = useState("");
  const [checked, setChecked] = useState(false);
  const reduceMotion = useReducedMotion();
  const feedback = useMemo(() => checked ? diagnoseDistributionWorking(distributionId, working) : [], [checked, distributionId, working]);

  if (!lesson) return null;

  return (
    <section className="overflow-hidden rounded-[1.5rem] border border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-cyan-50 dark:border-indigo-900 dark:from-indigo-950/30 dark:via-slate-900 dark:to-cyan-950/20">
      <div className="flex flex-wrap items-center gap-3 p-4 sm:p-5">
        <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-indigo-600 to-cyan-500 text-white shadow-lg shadow-indigo-500/20"><BookOpen size={21} /></div>
        <div className="min-w-0 flex-1"><p className="text-[10px] font-black uppercase tracking-[.18em] text-indigo-600 dark:text-indigo-300">5-minute guided lesson</p><h3 className="mt-1 break-words font-black text-ink dark:text-white">{lesson.title}</h3></div>
        <button onClick={() => setOpen(value => !value)} className="secondary-button shrink-0" aria-expanded={open}>{open ? "Close lesson" : "Start lesson"}<ChevronRight size={16} className={clsx("transition-transform", open && "rotate-90")} /></button>
      </div>

      {open && <div className="border-t border-indigo-100 p-4 sm:p-5 dark:border-indigo-900/70">
        <div className="grid grid-cols-5 gap-1 rounded-2xl bg-white/80 p-1.5 shadow-sm dark:bg-slate-900/70" role="tablist" aria-label="Lesson steps">
          {stepNames.map((name, index) => <button key={name} role="tab" aria-selected={step === index} onClick={() => setStep(index)} className={clsx("min-w-0 rounded-xl px-1 py-2 text-[10px] font-extrabold transition sm:text-xs", step === index ? "bg-indigo-600 text-white shadow" : "text-slate-500 hover:bg-indigo-50 dark:hover:bg-slate-800")}><span className="block sm:hidden">{index + 1}</span><span className="hidden truncate sm:block">{index + 1}. {name}</span></button>)}
        </div>

        <AnimatePresence mode="wait" initial={false}>
          <motion.div key={step} initial={reduceMotion ? false : { opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} exit={reduceMotion ? undefined : { opacity: 0, x: -18 }} transition={{ duration: 0.2 }} className="mt-4 min-w-0 rounded-2xl border bg-white p-4 sm:p-5 dark:bg-slate-900">
            {step === 0 && <div><p className="eyebrow">The situation</p><p className="mt-2 text-sm font-bold leading-6 text-slate-700 dark:text-slate-200">{lesson.scenario}</p><p className="mt-4 text-xs font-black uppercase tracking-wider text-slate-400">Model assumptions</p><ul className="mt-2 space-y-2 text-sm text-slate-600 dark:text-slate-300">{lesson.assumptions.map(item => <li key={item} className="flex gap-2"><CheckCircle2 className="mt-0.5 shrink-0 text-emerald-500" size={16} />{item}</li>)}</ul></div>}
            {step === 1 && <div><p className="eyebrow">Define before calculating</p><p className="mt-2 text-sm font-bold leading-6 text-slate-700 dark:text-slate-200">{lesson.defineVariable}</p><div className="mt-4 min-w-0 overflow-x-auto rounded-xl bg-indigo-50 p-3 text-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-100"><BlockMath math={lesson.model} /></div></div>}
            {step === 2 && <div><p className="eyebrow">Make a prediction</p><div className="mt-3 flex gap-3 rounded-2xl bg-amber-50 p-4 text-sm font-semibold leading-6 text-amber-900 dark:bg-amber-950/30 dark:text-amber-100"><Sparkles className="mt-0.5 shrink-0 text-amber-500" size={19} /><p>{lesson.prediction}</p></div><p className="mt-4 text-sm font-black text-slate-800 dark:text-white">{lesson.question}</p></div>}
            {step === 3 && <div><p className="eyebrow">Edexcel-style worked example</p><p className="mt-2 text-sm font-black text-slate-800 dark:text-white">{lesson.question}</p><div className="mt-4 space-y-3">{lesson.markScheme.map((point, index) => <div key={`${point.code}-${index}`} className="grid min-w-0 gap-2 rounded-xl border p-3 sm:grid-cols-[42px_minmax(0,1fr)]"><span className="h-fit rounded-lg bg-blue-100 px-2 py-1 text-center text-xs font-black text-blue-700 dark:bg-blue-950 dark:text-blue-200">{point.code}</span><div className="min-w-0"><p className="text-sm font-bold text-slate-700 dark:text-slate-200">{point.text}</p>{point.maths && <div className="mt-1 overflow-x-auto text-sm"><BlockMath math={point.maths} /></div>}</div></div>)}</div></div>}
            {step === 4 && <div><p className="eyebrow">Interpret and check</p><p className="mt-2 text-sm font-bold leading-6 text-slate-700 dark:text-slate-200">{lesson.interpretation}</p><div className="mt-4 rounded-xl bg-rose-50 p-3 dark:bg-rose-950/25"><p className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-rose-700 dark:text-rose-300"><TriangleAlert size={16} />Common traps</p><ul className="mt-2 space-y-1 text-sm text-rose-800 dark:text-rose-200">{lesson.commonErrors.map(error => <li key={error}>• {error}</li>)}</ul></div><div className="mt-5 border-t pt-5 dark:border-slate-700"><p className="flex items-center gap-2 font-black"><ScanSearch className="text-indigo-500" size={18} />Mistake detector</p><p className="mt-1 text-xs leading-5 text-slate-500">Paste or type your own working. This rule-based checker flags common exam errors; it does not send your work anywhere.</p><textarea value={working} onChange={event => { setWorking(event.target.value); setChecked(false); }} rows={5} placeholder="Example: X ~ B(10, 0.2), so P(X=2) = … Therefore…" className="mt-3 w-full resize-y rounded-xl border bg-white p-3 text-sm leading-6 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 dark:bg-slate-950 dark:focus:ring-indigo-950" aria-label="Your probability working" /><button onClick={() => setChecked(true)} className="primary-button mt-3" disabled={!working.trim()}><ScanSearch size={17} />Check my working</button>{checked && <div className="mt-4 space-y-2" aria-live="polite">{feedback.map((item, index) => <div key={`${item.text}-${index}`} className={clsx("flex gap-2 rounded-xl p-3 text-sm font-semibold leading-5", item.tone === "good" ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-200" : item.tone === "warning" ? "bg-amber-50 text-amber-900 dark:bg-amber-950/30 dark:text-amber-100" : "bg-rose-50 text-rose-800 dark:bg-rose-950/30 dark:text-rose-200")}>{item.tone === "good" ? <CheckCircle2 className="mt-0.5 shrink-0" size={17} /> : <XCircle className="mt-0.5 shrink-0" size={17} />}<span>{item.text}</span></div>)}</div>}</div></div>}
          </motion.div>
        </AnimatePresence>

        <div className="mt-4 flex items-center justify-between gap-3"><button onClick={() => setStep(value => Math.max(0, value - 1))} disabled={step === 0} className="secondary-button"><ChevronLeft size={16} />Back</button><span className="text-xs font-bold text-slate-400">Step {step + 1} of 5</span><button onClick={() => setStep(value => Math.min(4, value + 1))} disabled={step === 4} className="primary-button">Next<ChevronRight size={16} /></button></div>
      </div>}
    </section>
  );
}
