"use client";

import { useState } from "react";
import { CheckCircle2, CircleHelp, RotateCcw, XCircle } from "lucide-react";
import clsx from "clsx";
import type { Params, QuizDefinition } from "@/lib/distributions";

export function QuizCard({ quiz, params }: { quiz: QuizDefinition; params: Params }) {
  const [selected, setSelected] = useState<number | null>(null);
  const options = quiz.options(params);
  const correct = selected === quiz.answer;
  return (
    <div className="soft-card p-5">
      <div className="mb-3 flex items-center gap-2 text-sm font-extrabold"><CircleHelp className="text-emerald-500" size={19} />Quick check</div>
      <p className="mb-4 text-sm font-semibold leading-6">{quiz.question(params)}</p>
      <div className="grid gap-2 sm:grid-cols-2">
        {options.map((option, index) => (
          <button key={`${option}-${index}`} disabled={selected !== null} onClick={() => setSelected(index)} className={clsx(
            "rounded-xl border px-3 py-2.5 text-left text-sm font-semibold transition",
            selected === null && "bg-white hover:border-blue-400 hover:bg-blue-50 dark:bg-slate-900 dark:hover:bg-slate-800",
            selected !== null && index === quiz.answer && "border-emerald-400 bg-emerald-50 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200",
            selected === index && !correct && "border-rose-400 bg-rose-50 text-rose-800 dark:bg-rose-950/50 dark:text-rose-200",
          )}>{option}</button>
        ))}
      </div>
      {selected !== null && (
        <div className={clsx("mt-4 rounded-xl p-3 text-sm", correct ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200" : "bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-200")}>
          <p className="flex items-center gap-2 font-extrabold">{correct ? <CheckCircle2 size={17} /> : <XCircle size={17} />}{correct ? "Exactly right." : "Not quite—have another look at the formula."}</p>
          <p className="mt-1 leading-5">{quiz.explanation}</p>
          <button onClick={() => setSelected(null)} className="mt-2 inline-flex items-center gap-1 font-bold underline"><RotateCcw size={14} />Try again</button>
        </div>
      )}
    </div>
  );
}
