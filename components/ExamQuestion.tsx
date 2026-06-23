"use client";

import { useState } from "react";
import { BlockMath } from "react-katex";
import {
  CheckCircle2,
  ChevronRight,
  Eye,
  Lightbulb,
  Send,
  XCircle,
} from "lucide-react";
import clsx from "clsx";
import type { GeneratedQuestion } from "@/lib/examQuestions";

const formatAnswer = (question: GeneratedQuestion) => {
  const magnitude = Math.abs(question.answer);
  return magnitude >= 1_000_000 || (magnitude > 0 && magnitude < 0.0001)
    ? question.answer.toExponential(Math.min(4, question.answerDigits))
    : question.answer.toFixed(question.answerDigits);
};

export function ExamQuestion({
  question,
  onResult,
}: {
  question: GeneratedQuestion;
  onResult: (correct: boolean) => void;
}) {
  const [answer, setAnswer] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [correct, setCorrect] = useState(false);
  const [hintCount, setHintCount] = useState(0);
  const [showSolution, setShowSolution] = useState(false);

  const submit = () => {
    const value = Number(answer);
    if (!Number.isFinite(value) || submitted) return;
    const isCorrect = Math.abs(value - question.answer) <= question.tolerance;
    setCorrect(isCorrect);
    setSubmitted(true);
    onResult(isCorrect);
  };

  return (
    <div className="card min-w-0 overflow-hidden">
      <div className="flex min-w-0 flex-wrap items-center gap-3 border-b bg-gradient-to-r from-blue-50 to-emerald-50 px-5 py-4 dark:from-blue-950/40 dark:to-emerald-950/30">
        <span className="max-w-full break-words rounded-full bg-blue-600 px-3 py-1 text-xs font-extrabold text-white">
          {question.topic}
        </span>
        <span className="shrink-0 text-xs font-bold text-slate-500">
          {question.marks} marks
        </span>
        <span className="ml-auto shrink-0 text-xs font-bold text-slate-400">
          {question.id.toUpperCase()}
        </span>
      </div>

      <div className="min-w-0 p-5 sm:p-8">
        <p className="whitespace-pre-line break-words text-base font-semibold leading-8 text-slate-800 sm:text-lg dark:text-slate-100">
          {question.prompt}
        </p>

        <div className="mt-6 flex min-w-0 flex-col items-stretch gap-3 sm:flex-row sm:items-end">
          <label className="min-w-0 flex-1 text-xs font-bold text-slate-500">
            {question.answerLabel}
            <input
              aria-label={question.answerLabel}
              type="number"
              step="any"
              value={answer}
              disabled={submitted}
              onChange={(event) => setAnswer(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") submit();
              }}
              className="mt-1.5 h-12 w-full min-w-0 rounded-xl border bg-white px-4 text-base font-bold text-slate-800 dark:bg-slate-900 dark:text-white"
              placeholder="Enter a numerical answer"
            />
          </label>
          <button
            onClick={submit}
            disabled={submitted || answer === ""}
            className="primary-button h-12 shrink-0"
          >
            <Send size={17} />
            Check answer
          </button>
        </div>

        {submitted && (
          <div
            className={clsx(
              "mt-5 min-w-0 overflow-hidden rounded-2xl p-4",
              correct
                ? "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"
                : "bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-200",
            )}
          >
            <p className="flex min-w-0 items-start gap-2 font-extrabold">
              {correct ? (
                <CheckCircle2 className="mt-0.5 shrink-0" size={20} />
              ) : (
                <XCircle className="mt-0.5 shrink-0" size={20} />
              )}
              <span className="min-w-0 break-words">
                {correct
                  ? "Correct—nicely done."
                  : `Not quite. The answer is ${formatAnswer(question)}.`}
              </span>
            </p>
          </div>
        )}

        <div className="mt-6 flex min-w-0 flex-wrap gap-3">
          <button
            onClick={() =>
              setHintCount((value) =>
                Math.min(question.hints.length, value + 1),
              )
            }
            disabled={hintCount >= question.hints.length}
            className="secondary-button"
          >
            <Lightbulb size={17} />
            {hintCount ? "Next hint" : "Reveal a hint"}
          </button>
          <button
            onClick={() => setShowSolution((value) => !value)}
            className="secondary-button"
          >
            <Eye size={17} />
            {showSolution ? "Hide solution" : "Full worked solution"}
          </button>
        </div>

        {hintCount > 0 && (
          <div className="mt-5 min-w-0 space-y-2">
            {question.hints.slice(0, hintCount).map((hint, index) => (
              <div
                key={`${index}-${hint}`}
                className="flex min-w-0 gap-3 rounded-xl bg-amber-50 p-3 text-sm leading-6 text-amber-900 dark:bg-amber-950/30 dark:text-amber-100"
              >
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-amber-200 text-xs font-black text-amber-900">
                  {index + 1}
                </span>
                <span className="min-w-0 break-words">{hint}</span>
              </div>
            ))}
          </div>
        )}

        {showSolution && (
          <div className="mt-5 min-w-0 rounded-2xl border border-blue-200 bg-blue-50/70 p-5 dark:border-blue-900 dark:bg-blue-950/30">
            <p className="mb-4 font-extrabold text-blue-800 dark:text-blue-200">
              Worked solution
            </p>
            <div className="min-w-0 space-y-3">
              {question.solution.map((line, index) => (
                <div
                  key={`${index}-${line}`}
                  className="flex min-w-0 items-start gap-2 text-sm"
                >
                  <ChevronRight
                    className="mt-1 shrink-0 text-blue-500"
                    size={16}
                  />
                  <div className="min-w-0 overflow-x-auto">
                    <BlockMath math={line} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

