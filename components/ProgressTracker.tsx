"use client";

import Link from "next/link";
import { Bookmark, BookOpenCheck, CheckCircle2, Circle, Compass, RotateCcw } from "lucide-react";
import { distributions } from "@/lib/distributions";
import { useExplorer } from "@/components/ExplorerProvider";

export function ProgressTracker() {
  const { completed, toggleCompleted, favourites, resetProgress } = useExplorer();
  const percent = Math.round(completed.length / distributions.length * 100);
  return <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
    <section className="card p-5 sm:p-7">
      <div className="mb-5 flex items-center justify-between gap-4"><div><p className="eyebrow">Module checklist</p><h2 className="mt-1 text-2xl font-black">{completed.length} of {distributions.length} mastered</h2></div><div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-blue-100 text-lg font-black text-blue-700 dark:bg-blue-950 dark:text-blue-200">{percent}%</div></div>
      <div className="mb-6 h-3 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"><div className="h-full rounded-full bg-gradient-to-r from-blue-500 to-emerald-400 transition-all" style={{ width: `${percent}%` }} /></div>
      <div className="grid gap-3 sm:grid-cols-2">{distributions.map(item => <button key={item.id} onClick={() => toggleCompleted(item.id)} className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition ${completed.includes(item.id) ? "border-emerald-300 bg-emerald-50 dark:bg-emerald-950/30" : "hover:border-blue-300 hover:bg-blue-50 dark:hover:bg-slate-800"}`}>{completed.includes(item.id) ? <CheckCircle2 className="shrink-0 text-emerald-500" /> : <Circle className="shrink-0 text-slate-300" />}<div className="min-w-0"><p className="truncate text-sm font-extrabold">{item.name}</p><p className="mt-0.5 text-xs capitalize text-slate-500">{item.kind}</p></div>{favourites.includes(item.id) && <Bookmark className="ml-auto shrink-0 text-amber-500" fill="currentColor" size={16} />}</button>)}</div>
    </section>
    <aside className="space-y-5">
      <div className="card bg-gradient-to-br from-[#071a2f] to-blue-900 p-6 text-white"><BookOpenCheck className="text-emerald-300" size={27} /><p className="mt-5 text-xs font-bold uppercase tracking-wider text-blue-200">Your revision map</p><p className="mt-2 text-3xl font-black">{distributions.length - completed.length} left</p><p className="mt-3 text-sm leading-6 text-blue-100">Open one focused model page at a time, complete its quick check, then mark it mastered.</p><Link href="/model-chooser" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2 text-sm font-extrabold text-blue-800"><Compass size={16} />Choose a model</Link></div>
      <div className="card p-5"><p className="font-extrabold">Saved models</p>{favourites.length ? <ul className="mt-3 space-y-2">{favourites.map(id => { const item = distributions.find(value => value.id === id); return item && <li key={id}><Link className="text-sm font-semibold text-blue-600 hover:underline" href={`/${item.kind}/${id}`}>{item.name}</Link></li>; })}</ul> : <p className="mt-2 text-sm leading-6 text-slate-500">Tap “Save” inside a model lab to build a quick revision list.</p>}</div>
      <button onClick={() => { if (window.confirm("Reset the module checklist?")) resetProgress(); }} className="secondary-button w-full"><RotateCcw size={16} />Reset revision checklist</button>
    </aside>
  </div>;
}
