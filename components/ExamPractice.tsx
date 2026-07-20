"use client";

import { useState } from "react";
import { BookOpenCheck, Flame, RefreshCw, Star, Trophy } from "lucide-react";
import clsx from "clsx";
import { ExamQuestion } from "@/components/ExamQuestion";
import { useExplorer } from "@/components/ExplorerProvider";
import {
  buildExamQuestion,
  EXAM_QUESTION_COUNT,
  examQuestionCounts,
  getExamQuestionIndex,
  type Difficulty,
} from "@/lib/examQuestions";

export function ExamPractice() {
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [seed, setSeed] = useState(24817);
  const [attempted, setAttempted] = useState(0);
  const { examScore, examStreak, recordExamAnswer } = useExplorer();

  const question = buildExamQuestion(difficulty, seed);
  const questionIndex = getExamQuestionIndex(difficulty, seed);
  const difficultyCount = examQuestionCounts[difficulty];

  // 7919 is coprime to every bank size, so repeated clicks visit every
  // question at the selected difficulty before the sequence can repeat.
  const next = () => setSeed((value) => value + 7919);

  const chooseDifficulty = (value: Difficulty) => {
    setDifficulty(value);
    setSeed((current) =>
      current + (value === "easy" ? 17 : value === "medium" ? 31 : 47),
    );
  };

  return (
    <div className="min-w-0">
      <div className="mb-4 flex min-w-0 flex-wrap items-center justify-between gap-3 rounded-2xl border border-blue-100 bg-blue-50/70 px-4 py-3 text-sm dark:border-blue-900 dark:bg-blue-950/30">
        <p className="flex min-w-0 items-center gap-2 font-bold text-blue-800 dark:text-blue-200">
          <BookOpenCheck className="shrink-0" size={18} />
          <span className="break-words">
            {EXAM_QUESTION_COUNT} distinct questions across the complete bank
          </span>
        </p>
        <span className="shrink-0 text-xs font-extrabold text-blue-600 dark:text-blue-300">
          Question {questionIndex + 1} of {difficultyCount}
        </span>
      </div>

      <div className="mb-6 grid min-w-0 gap-4 sm:grid-cols-[minmax(0,1fr)_auto]">
        <div className="card flex min-w-0 flex-wrap items-center gap-2 p-3 sm:gap-3">
          <span className="px-2 text-xs font-extrabold uppercase tracking-wider text-slate-400">
            Difficulty
          </span>
          {(["easy", "medium", "hard"] as const).map((value) => (
            <button
              key={value}
              onClick={() => chooseDifficulty(value)}
              className={clsx(
                "min-w-0 flex-1 rounded-xl px-3 py-2 text-sm font-extrabold capitalize transition sm:flex-none sm:px-4",
                difficulty === value
                  ? value === "easy"
                    ? "bg-emerald-500 text-white"
                    : value === "medium"
                      ? "bg-blue-600 text-white"
                      : "bg-violet-600 text-white"
                  : "hover:bg-slate-100 dark:hover:bg-slate-800",
              )}
            >
              {value}
              <span className="ml-1 text-[10px] opacity-75">
                ({examQuestionCounts[value]})
              </span>
            </button>
          ))}
        </div>

        <div className="grid min-w-0 grid-cols-2 gap-3">
          <div className="card flex min-w-0 items-center gap-2 px-4 py-3">
            <Trophy className="shrink-0 text-amber-500" size={20} />
            <div className="min-w-0">
              <p className="truncate text-[10px] font-bold uppercase text-slate-400">
                Score
              </p>
              <p className="numeric-value font-black">{examScore}</p>
            </div>
          </div>
          <div className="card flex min-w-0 items-center gap-2 px-4 py-3">
            <Flame className="shrink-0 text-rose-500" size={20} />
            <div className="min-w-0">
              <p className="truncate text-[10px] font-bold uppercase text-slate-400">
                Streak
              </p>
              <p className="numeric-value font-black">{examStreak}</p>
            </div>
          </div>
        </div>
      </div>

      <ExamQuestion
        key={question.id}
        question={question}
        onNext={next}
        onResult={(correct) => {
          recordExamAnswer(correct);
          setAttempted((value) => value + 1);
        }}
      />

      <div className="mt-6 flex min-w-0 flex-wrap items-center justify-between gap-3">
        <p className="flex min-w-0 items-center gap-2 text-sm font-semibold text-slate-500">
          <Star className="shrink-0 text-amber-400" fill="currentColor" size={17} />
          <span className="break-words">
            Correct answers earn 10 points · attempted this visit: {attempted}
          </span>
        </p>
        <button onClick={next} className="primary-button shrink-0">
          <RefreshCw size={17} />
          Generate another
        </button>
      </div>
    </div>
  );
}
