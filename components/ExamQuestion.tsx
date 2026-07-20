"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { BlockMath } from "react-katex";
import { BarChart3, CheckCircle2, ChevronRight, Eye, Lightbulb, RefreshCw, Send, Target, XCircle } from "lucide-react";
import clsx from "clsx";
import type { GeneratedQuestion } from "@/lib/examQuestions";

const formatAnswer = (question: GeneratedQuestion) => {
  const magnitude = Math.abs(question.answer);
  return magnitude >= 1_000_000 || (magnitude > 0 && magnitude < 0.0001)
    ? question.answer.toExponential(Math.min(4, question.answerDigits))
    : question.answer.toFixed(question.answerDigits);
};

function reviewLink(topic: string) {
  const value = topic.toLowerCase();
  if (value.includes("negative binomial")) return { href: "/discrete#negative-binomial", label: "Negative Binomial lab" };
  if (value.includes("binomial")) return { href: value.includes("approximation") ? "/approximations" : "/discrete#binomial", label: value.includes("approximation") ? "Approximations lab" : "Binomial lab" };
  if (value.includes("poisson")) return { href: value.includes("sum") || value.includes("approximation") ? "/approximations" : "/discrete#poisson", label: value.includes("sum") ? "Poisson combinations lab" : "Poisson lab" };
  if (value.includes("geometric")) return { href: "/discrete#geometric", label: "Geometric lab" };
  if (value.includes("uniform")) return { href: "/continuous#continuous-uniform", label: "Continuous Uniform lab" };
  if (value.includes("chi") || value.includes("variance test")) return { href: value.includes("test") ? "/hypothesis-tests" : "/continuous#chi-squared", label: value.includes("test") ? "Hypothesis test studio" : "Chi-squared lab" };
  if (value.includes("t-test") || value.includes("correlation")) return { href: "/hypothesis-tests", label: "Hypothesis test studio" };
  if (value.includes("student") || value.includes(" t ")) return { href: "/continuous#t", label: "t distribution lab" };
  if (value.includes("f-test") || value.includes("f distribution")) return { href: value.includes("test") ? "/hypothesis-tests" : "/continuous#f", label: value.includes("test") ? "F-test calculator" : "F distribution lab" };
  if (value.includes("central limit") || value.includes("combination")) return { href: "/approximations", label: "Approximations lab" };
  return { href: "/continuous#normal", label: "Normal distribution lab" };
}

function answerFeedback(question: GeneratedQuestion, value: number) {
  if (/probability|P\(/i.test(question.answerLabel) && (value < 0 || value > 1)) return "A probability must lie between 0 and 1.";
  const error = Math.abs(value - question.answer);
  if (error <= Math.max(question.tolerance * 10, 0.001)) return "Your method may be right, but the final rounding is outside the accepted accuracy.";
  if (Math.abs(value + question.answer) <= Math.max(question.tolerance * 3, 0.001)) return "Check the sign or tail direction; your magnitude is very close.";
  if (question.answer !== 0 && Math.abs(value / question.answer - 100) < 0.02) return "You entered a percentage where the question expects a decimal probability.";
  if (question.answer !== 0 && Math.abs(value / question.answer - 0.01) < 0.0002) return "You entered a decimal where the question may expect a percentage.";
  return "Check the model, event notation and substitution against the mark scheme below.";
}

export function ExamQuestion({ question, onResult, onNext }: { question: GeneratedQuestion; onResult: (correct: boolean) => void; onNext?: () => void }) {
  const [answer, setAnswer] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [correct, setCorrect] = useState(false);
  const [hintCount, setHintCount] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [selfAwarded, setSelfAwarded] = useState<boolean[]>(() => Array(question.marks).fill(false));

  const markPoints = useMemo(() => Array.from({ length: question.marks }, (_, index) => {
    const isLast = index === question.marks - 1;
    const code = isLast ? "A1" : index === 0 ? "B1" : "M1";
    const text = isLast ? "Obtain the required answer to the stated accuracy." : index === 0 ? "State the model, formula or key fact." : "Use a correct method and substitute consistently.";
    const maths = question.solution[Math.min(index, question.solution.length - 1)];
    return { code, text, maths };
  }), [question]);
  const marksEarned = correct ? question.marks : selfAwarded.filter(Boolean).length;
  const parsedAnswer = Number(answer);
  const review = reviewLink(question.topic);

  const submit = () => {
    const value = Number(answer);
    if (!Number.isFinite(value) || submitted) return;
    const isCorrect = Math.abs(value - question.answer) <= question.tolerance;
    setCorrect(isCorrect);
    setSubmitted(true);
    if (isCorrect) setSelfAwarded(Array(question.marks).fill(true));
    onResult(isCorrect);
  };

  return (
    <div className="card min-w-0 overflow-hidden">
      <div className="flex min-w-0 flex-wrap items-center gap-3 border-b bg-gradient-to-r from-blue-50 to-emerald-50 px-5 py-4 dark:from-blue-950/40 dark:to-emerald-950/30"><span className="max-w-full break-words rounded-full bg-blue-600 px-3 py-1 text-xs font-extrabold text-white">{question.topic}</span><span className="shrink-0 text-xs font-bold text-slate-500">{question.marks} marks</span><span className="ml-auto shrink-0 text-xs font-bold text-slate-400">{question.id.toUpperCase()}</span></div>

      <div className="min-w-0 p-5 sm:p-8">
        <p className="whitespace-pre-line break-words text-base font-semibold leading-8 text-slate-800 sm:text-lg dark:text-slate-100">{question.prompt}</p>
        <div className="mt-6 flex min-w-0 flex-col items-stretch gap-3 sm:flex-row sm:items-end"><label className="min-w-0 flex-1 text-xs font-bold text-slate-500">{question.answerLabel}<input aria-label={question.answerLabel} type="number" step="any" value={answer} disabled={submitted} onChange={event => setAnswer(event.target.value)} onKeyDown={event => { if (event.key === "Enter") submit(); }} className="mt-1.5 h-12 w-full min-w-0 rounded-xl border bg-white px-4 text-base font-bold text-slate-800 dark:bg-slate-900 dark:text-white" placeholder="Enter a numerical answer" /></label><button onClick={submit} disabled={submitted || answer === ""} className="primary-button h-12 shrink-0"><Send size={17} />Check answer</button></div>

        {submitted && <div className={clsx("mt-5 min-w-0 overflow-hidden rounded-2xl p-4", correct ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200" : "bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-200")}><p className="flex min-w-0 items-start gap-2 font-extrabold">{correct ? <CheckCircle2 className="mt-0.5 shrink-0" size={20} /> : <XCircle className="mt-0.5 shrink-0" size={20} />}<span className="min-w-0 break-words">{correct ? "Correct—nicely done." : `Not quite. The answer is ${formatAnswer(question)}.`}</span></p>{!correct && <p className="mt-2 pl-7 text-sm font-semibold leading-6">{answerFeedback(question, parsedAnswer)}</p>}</div>}

        <div className="mt-6 flex min-w-0 flex-wrap gap-3"><button onClick={() => setHintCount(value => Math.min(question.hints.length, value + 1))} disabled={hintCount >= question.hints.length} className="secondary-button"><Lightbulb size={17} />{hintCount ? "Next hint" : "Reveal a hint"}</button><button onClick={() => setShowSolution(value => !value)} className="secondary-button"><Eye size={17} />{showSolution ? "Hide solution" : "Full worked solution"}</button></div>

        {hintCount > 0 && <div className="mt-5 min-w-0 space-y-2">{question.hints.slice(0, hintCount).map((hint, index) => <div key={`${index}-${hint}`} className="flex min-w-0 gap-3 rounded-xl bg-amber-50 p-3 text-sm leading-6 text-amber-900 dark:bg-amber-950/30 dark:text-amber-100"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-200 text-xs font-black text-amber-900">{index + 1}</span><span className="min-w-0 break-words">{hint}</span></div>)}</div>}

        {showSolution && <div className="mt-5 min-w-0 rounded-2xl border border-blue-200 bg-blue-50/70 p-5 dark:border-blue-900 dark:bg-blue-950/30"><p className="mb-4 font-extrabold text-blue-800 dark:text-blue-200">Worked solution</p><div className="min-w-0 space-y-3">{question.solution.map((line, index) => <div key={`${index}-${line}`} className="flex min-w-0 items-start gap-2 text-sm"><ChevronRight className="mt-1 shrink-0 text-blue-500" size={16} /><div className="min-w-0 overflow-x-auto"><BlockMath math={line} /></div></div>)}</div></div>}

        {submitted && <section className="mt-6 overflow-hidden rounded-2xl border" aria-live="polite"><div className="grid gap-3 bg-[#071a2f] p-4 text-white sm:grid-cols-3"><div><p className="text-[10px] font-black uppercase tracking-wider text-cyan-300">Marks earned</p><p className="mt-1 text-2xl font-black tabular-nums">{marksEarned}/{question.marks}</p></div><div><p className="text-[10px] font-black uppercase tracking-wider text-rose-300">Marks lost</p><p className="mt-1 text-2xl font-black tabular-nums">{question.marks - marksEarned}</p></div><div><p className="text-[10px] font-black uppercase tracking-wider text-emerald-300">Percentage</p><p className="mt-1 text-2xl font-black tabular-nums">{Math.round(100 * marksEarned / question.marks)}%</p></div></div><div className="p-4 sm:p-5"><div className="flex flex-wrap items-center justify-between gap-2"><div><p className="flex items-center gap-2 font-black"><Target className="text-blue-500" size={18} />Self-mark guide</p><p className="mt-1 text-xs leading-5 text-slate-500">This is a learning guide, not an official Edexcel mark scheme. If your final answer was wrong, tick only steps clearly shown in your working.</p></div></div><div className="mt-4 space-y-2">{markPoints.map((point, index) => <label key={`${point.code}-${index}`} className="grid min-w-0 cursor-pointer gap-2 rounded-xl border p-3 sm:grid-cols-[32px_42px_minmax(0,1fr)]"><input type="checkbox" checked={correct || selfAwarded[index]} disabled={correct} onChange={event => setSelfAwarded(current => current.map((value, itemIndex) => itemIndex === index ? event.target.checked : value))} className="mt-1 h-4 w-4 accent-blue-600" aria-label={`Award ${point.code} for mark point ${index + 1}`} /><span className="h-fit rounded-lg bg-blue-100 px-2 py-1 text-center text-xs font-black text-blue-700 dark:bg-blue-950 dark:text-blue-200">{point.code}</span><span className="min-w-0"><span className="block text-sm font-bold text-slate-700 dark:text-slate-200">{point.text}</span><span className="block min-w-0 overflow-x-auto text-xs"><BlockMath math={point.maths} /></span></span></label>)}</div><div className="mt-5 flex flex-wrap items-center gap-3 rounded-xl bg-slate-50 p-4 dark:bg-slate-800/60"><BarChart3 className="shrink-0 text-violet-500" size={20} /><div className="min-w-0 flex-1"><p className="text-xs font-black uppercase tracking-wider text-slate-400">Recommended next step</p><Link href={review.href} className="mt-1 inline-flex items-center gap-1 break-words text-sm font-black text-blue-600 hover:underline">Review the {review.label}<ChevronRight size={14} /></Link></div>{onNext && <button onClick={onNext} className="primary-button shrink-0"><RefreshCw size={16} />Next question</button>}</div></div></section>}
      </div>
    </div>
  );
}
