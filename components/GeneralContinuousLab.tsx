"use client";

import { useEffect, useMemo, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Check, Clipboard, Code2, Info, Lightbulb, RotateCcw, TriangleAlert } from "lucide-react";
import { integrateSimpson } from "@/lib/maths";
import { FormulaBox } from "@/components/FormulaBox";
import { DistributionGuidedLesson } from "@/components/DistributionGuidedLesson";

const allowedNames = new Set(["x", "exp", "sin", "cos", "tan", "sqrt", "abs", "pow", "log", "PI", "E"]);

function compileExpression(expression: string): (x: number) => number {
  if (!/^[0-9A-Za-z_+\-*/^().,\s]+$/.test(expression)) throw new Error("Use only numbers, x, arithmetic, and the listed functions.");
  const names = expression.match(/[A-Za-z_]+/g) ?? [];
  if (names.some(name => !allowedNames.has(name))) throw new Error("Allowed functions: exp, sin, cos, tan, sqrt, abs, pow and log.");
  const source = expression.replace(/\^/g, "**").replace(/\b(exp|sin|cos|tan|sqrt|abs|pow|log)\b/g, "Math.$1").replace(/\bPI\b/g, "Math.PI").replace(/\bE\b/g, "Math.E");
  // This local expression is restricted above and receives only x.
  const fn = new Function("x", `"use strict"; return (${source});`) as (x: number) => number;
  return (x: number) => {
    const value = fn(x);
    return Number.isFinite(value) ? value : NaN;
  };
}

export function GeneralContinuousLab() {
  const reducedMotion = useReducedMotion();
  const [chartReady, setChartReady] = useState(false);
  useEffect(() => setChartReady(true), []);
  const defaults = { expression: "0.75*x*(2-x)", a: 0, b: 2, lower: 0.5, upper: 1.5 };
  const [expression, setExpression] = useState(defaults.expression);
  const [a, setA] = useState(defaults.a);
  const [b, setB] = useState(defaults.b);
  const [lower, setLower] = useState(defaults.lower);
  const [upper, setUpper] = useState(defaults.upper);
  const [view, setView] = useState<"pdf" | "cdf">("pdf");
  const [copied, setCopied] = useState(false);

  const result = useMemo(() => {
    try {
      if (b <= a) throw new Error("The upper bound must be greater than the lower bound.");
      const fn = compileExpression(expression);
      const samples = Array.from({ length: 161 }, (_, index) => {
        const x = a + (index / 160) * (b - a);
        return { x, y: fn(x) };
      });
      if (samples.some(point => !Number.isFinite(point.y))) throw new Error("The expression is not finite throughout the chosen interval.");
      if (samples.some(point => point.y < -1e-10)) throw new Error("A PDF cannot be negative. Adjust the expression or bounds.");
      const area = integrateSimpson(fn, a, b);
      const mean = integrateSimpson(x => x * fn(x), a, b);
      const second = integrateSimpson(x => x * x * fn(x), a, b);
      const lo = Math.max(a, Math.min(lower, upper));
      const hi = Math.min(b, Math.max(lower, upper));
      const probability = lo < hi ? integrateSimpson(fn, lo, hi) : 0;
      const data = samples.map(point => ({
        x: Number(point.x.toPrecision(7)),
        value: view === "pdf" ? point.y : integrateSimpson(fn, a, point.x, 120),
        selected: view === "pdf" && point.x >= lo && point.x <= hi ? point.y : 0,
      }));
      return { fn, area, mean, variance: second - mean * mean, probability, data, error: "" };
    } catch (error) {
      return { area: NaN, mean: NaN, variance: NaN, probability: NaN, data: [], error: error instanceof Error ? error.message : "That expression could not be evaluated." };
    }
  }, [expression, a, b, lower, upper, view]);

  const reset = () => { setExpression(defaults.expression); setA(defaults.a); setB(defaults.b); setLower(defaults.lower); setUpper(defaults.upper); setView("pdf"); };
  const format = (value: number) => Number.isFinite(value) ? value.toFixed(6) : "—";

  return (
    <motion.article id="general-continuous" initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="card scroll-mt-28 overflow-hidden">
      <div className="border-b bg-gradient-to-br from-white to-cyan-50 p-5 sm:p-7 dark:from-slate-900 dark:to-cyan-950/20">
        <p className="eyebrow">Build your own model</p><h2 className="mt-2 text-2xl font-black text-ink sm:text-3xl dark:text-white">General continuous random variable</h2>
        <div className="mt-5 grid gap-3 lg:grid-cols-2"><div className="flex gap-3 rounded-2xl border bg-white/80 p-4 dark:bg-slate-900/60"><Info className="shrink-0 text-blue-500" size={20} /><p className="text-sm leading-6"><b>When to use it:</b> when a problem defines its own density f(x) rather than naming a standard distribution.</p></div><div className="flex gap-3 rounded-2xl border bg-white/80 p-4 dark:bg-slate-900/60"><Lightbulb className="shrink-0 text-emerald-500" size={20} /><p className="text-sm leading-6"><b>Example:</b> a component’s scaled lifetime has density ¾x(2−x) on 0 ≤ x ≤ 2.</p></div></div>
      </div>
      <div className="grid min-w-0 gap-7 p-5 sm:p-7 2xl:grid-cols-[320px_minmax(0,1fr)]">
        <div className="min-w-0 space-y-4">
          <div className="soft-card p-4"><label className="text-sm font-extrabold" htmlFor="pdf-expression">PDF expression in x</label><input id="pdf-expression" value={expression} onChange={event => setExpression(event.target.value)} className="mt-2 h-11 w-full rounded-xl border bg-white px-3 font-mono text-sm dark:bg-slate-900" placeholder="e.g. 0.75*x*(2-x)" /><p className="mt-2 text-xs leading-5 text-slate-500">Functions: exp, sin, cos, tan, sqrt, abs, pow, log. Use ^ or ** for powers.</p></div>
          <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">{[["Lower bound a", a, setA], ["Upper bound b", b, setB], ["Region start", lower, setLower], ["Region end", upper, setUpper]].map(([label, value, setter]) => <label key={label as string} className="min-w-0 text-xs font-bold text-slate-500">{label as string}<input type="number" step="any" value={value as number} onChange={event => (setter as (n: number) => void)(Number(event.target.value))} className="mt-1 h-10 w-full min-w-0 rounded-xl border bg-white px-3 text-sm text-slate-800 dark:bg-slate-900 dark:text-white" /></label>)}</div>
          <button onClick={reset} className="secondary-button w-full"><RotateCcw size={16} />Reset example</button>
          {result.error && <div role="alert" className="flex gap-2 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700 dark:bg-rose-950/40 dark:text-rose-200"><TriangleAlert className="shrink-0" size={18} />{result.error}</div>}
          {!result.error && Math.abs(result.area - 1) > 0.005 && <div role="alert" className="rounded-xl bg-amber-50 p-3 text-sm text-amber-800 dark:bg-amber-950/40 dark:text-amber-200"><b>Check normalisation:</b> total area is {result.area.toFixed(5)}, but a PDF needs area 1.</div>}
          <FormulaBox formulas={["f(x)\\ge 0,\\qquad \\int_a^b f(x)\\,dx=1", "F(x)=\\int_a^x f(t)\\,dt", "E(X)=\\int_a^b xf(x)\\,dx"]} />
        </div>
        <div className="min-w-0">
          <div className="mb-3 flex items-center justify-between"><div><h3 className="font-extrabold">Numerical explorer</h3><p className="text-xs text-slate-500">Simpson’s rule · 600 subintervals</p></div><div className="flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">{(["pdf", "cdf"] as const).map(option => <button key={option} onClick={() => setView(option)} className={`rounded-lg px-3 py-1.5 text-xs font-extrabold uppercase ${view === option ? "bg-white text-blue-600 shadow dark:bg-slate-700" : "text-slate-500"}`}>{option}</button>)}</div></div>
          <div className="h-[390px] min-w-0 overflow-hidden rounded-[1.5rem] border border-blue-100 bg-[radial-gradient(circle_at_top_left,_rgba(37,99,235,0.10),_transparent_44%),linear-gradient(to_bottom,_rgba(255,255,255,0.96),_rgba(239,246,255,0.72))] p-2 shadow-inner sm:h-[440px] sm:p-4 dark:border-slate-700 dark:bg-[radial-gradient(circle_at_top_left,_rgba(37,99,235,0.18),_transparent_44%),linear-gradient(to_bottom,_rgba(15,23,42,0.98),_rgba(2,6,23,0.82))]"><ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 900, height: 440 }}><AreaChart data={result.data} margin={{ left: 8, right: 22, top: 26, bottom: 16 }}><defs><linearGradient id="customPdfFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#2563eb" stopOpacity={0.38} /><stop offset="100%" stopColor="#2563eb" stopOpacity={0.04} /></linearGradient><linearGradient id="customSelectedFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#10b981" stopOpacity={0.78} /><stop offset="100%" stopColor="#10b981" stopOpacity={0.18} /></linearGradient></defs><CartesianGrid vertical={false} strokeDasharray="5 6" stroke="#94a3b840" /><XAxis dataKey="x" type="number" domain={[a, b]} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#64748b" }} tickCount={6} minTickGap={22} /><YAxis domain={view === "cdf" ? [0, 1] : [0, "auto"]} tickLine={false} axisLine={false} tick={{ fontSize: 11, fill: "#64748b" }} width={54} tickCount={6} /><Tooltip formatter={(value) => Number(value).toPrecision(5)} contentStyle={{ borderRadius: 16, border: "1px solid #dbeafe", boxShadow: "0 14px 35px rgba(15,23,42,0.16)", maxWidth: 220 }} /><Area dataKey="value" type="monotone" stroke="#2563eb" strokeWidth={3.8} fill="url(#customPdfFill)" isAnimationActive={chartReady && !reducedMotion} animationDuration={1200} animationEasing="ease-in-out" /><Area dataKey="selected" type="monotone" stroke="#059669" strokeWidth={2.4} fill="url(#customSelectedFill)" isAnimationActive={chartReady && !reducedMotion} animationDuration={950} animationEasing="ease-in-out" /></AreaChart></ResponsiveContainer></div>
          <div className="mt-4 grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">{[["Total area", result.area], ["Mean", result.mean], ["Variance", result.variance], ["Selected P", result.probability]].map(([label, value]) => <div key={label as string} className="soft-card min-w-0 overflow-hidden p-3"><p className="truncate text-[10px] font-bold uppercase tracking-wider text-slate-400">{label as string}</p><p className="numeric-value mt-1 font-black text-blue-700 dark:text-blue-300" title={format(value as number)}>{format(value as number)}</p></div>)}</div>
          <button disabled={!!result.error} onClick={async () => { await navigator.clipboard.writeText(`Custom PDF P(${lower}≤X≤${upper})=${format(result.probability)}`); setCopied(true); setTimeout(() => setCopied(false), 1300); }} className="secondary-button mt-4 w-full">{copied ? <Check size={17} /> : <Clipboard size={17} />}{copied ? "Copied" : "Copy result"}</button>
          <div className="mt-5 grid gap-3 sm:grid-cols-2"><div className="soft-card p-4"><p className="flex items-center gap-2 text-sm font-extrabold"><TriangleAlert className="text-amber-500" size={17} />Common mistakes</p><p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Do not forget to find a normalising constant, and never treat P(X = x) as an area.</p></div><div className="soft-card p-4"><p className="flex items-center gap-2 text-sm font-extrabold"><Code2 className="text-emerald-500" size={17} />Quick check</p><p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">Why must f(x) never be negative? Because probability is represented by area under its curve.</p></div></div>
        </div>
      </div>
      <div className="border-t bg-slate-50/60 p-5 sm:p-7 dark:bg-slate-950/25"><DistributionGuidedLesson distributionId="general-continuous" /></div>
    </motion.article>
  );
}
