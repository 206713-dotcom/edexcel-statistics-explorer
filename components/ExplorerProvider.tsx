"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

interface ExplorerContextValue {
  dark: boolean;
  toggleDark: () => void;
  favourites: string[];
  toggleFavourite: (id: string) => void;
  completed: string[];
  toggleCompleted: (id: string) => void;
  examScore: number;
  examStreak: number;
  recordExamAnswer: (correct: boolean) => void;
  resetProgress: () => void;
}

const ExplorerContext = createContext<ExplorerContextValue | null>(null);

function readList(key: string) {
  try { return JSON.parse(localStorage.getItem(key) ?? "[]") as string[]; } catch { return []; }
}

export function ExplorerProvider({ children }: { children: React.ReactNode }) {
  const [dark, setDark] = useState(false);
  const [favourites, setFavourites] = useState<string[]>([]);
  const [completed, setCompleted] = useState<string[]>([]);
  const [examScore, setExamScore] = useState(0);
  const [examStreak, setExamStreak] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem("edx-theme");
    const nextDark = savedTheme ? savedTheme === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
    setDark(nextDark);
    setFavourites(readList("edx-favourites"));
    setCompleted(readList("edx-completed"));
    setExamScore(Number(localStorage.getItem("edx-score") ?? 0));
    setExamStreak(Number(localStorage.getItem("edx-streak") ?? 0));
    setReady(true);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    if (ready) localStorage.setItem("edx-theme", dark ? "dark" : "light");
  }, [dark, ready]);
  useEffect(() => { if (ready) localStorage.setItem("edx-favourites", JSON.stringify(favourites)); }, [favourites, ready]);
  useEffect(() => { if (ready) localStorage.setItem("edx-completed", JSON.stringify(completed)); }, [completed, ready]);
  useEffect(() => {
    if (ready) {
      localStorage.setItem("edx-score", String(examScore));
      localStorage.setItem("edx-streak", String(examStreak));
    }
  }, [examScore, examStreak, ready]);

  const value = useMemo<ExplorerContextValue>(() => ({
    dark,
    toggleDark: () => setDark(value => !value),
    favourites,
    toggleFavourite: id => setFavourites(values => values.includes(id) ? values.filter(value => value !== id) : [...values, id]),
    completed,
    toggleCompleted: id => setCompleted(values => values.includes(id) ? values.filter(value => value !== id) : [...values, id]),
    examScore,
    examStreak,
    recordExamAnswer: correct => {
      setExamScore(score => score + (correct ? 10 : 0));
      setExamStreak(streak => correct ? streak + 1 : 0);
    },
    resetProgress: () => { setCompleted([]); setExamScore(0); setExamStreak(0); },
  }), [dark, favourites, completed, examScore, examStreak]);

  return <ExplorerContext.Provider value={value}>{children}</ExplorerContext.Provider>;
}

export function useExplorer() {
  const value = useContext(ExplorerContext);
  if (!value) throw new Error("useExplorer must be used within ExplorerProvider");
  return value;
}
