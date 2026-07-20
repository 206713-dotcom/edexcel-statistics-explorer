"use client";

import { useMemo, useState } from "react";
import { BlockMath } from "react-katex";
import { CheckCircle2, Scale, ShieldQuestion, Sigma, TriangleAlert } from "lucide-react";
import { binomialCdf, chiSquareCdf, fCdf, negativeBinomialCdf, poissonCdf, tCdf } from "@/lib/distributions";
import { clampProbability, sampleMean, sampleVariance } from "@/lib/maths";
import { HypothesisTestChooser } from "@/components/HypothesisTestChooser";

type Alternative = "less" | "greater" | "two";
type Values = Record<string, number | string>;

const tests = [
  { id: "binomial", name: "Binomial test", summary: "Exact test for a Bernoulli success probability.", formula: "X\\sim B(n,p_0)" },
  { id: "poisson", name: "Poisson test", summary: "Exact test for an event rate in a fixed interval.", formula: "X\\sim Po(\\lambda_0)" },
  { id: "geometric", name: "Geometric parameter test", summary: "Use the sum of trial counts from independent geometric observations.", formula: "\\sum X_i\\sim NB(n,p_0)" },
  { id: "goodness", name: "χ² goodness-of-fit", summary: "Compare observed category counts with expected frequencies.", formula: "X^2=\\sum\\frac{(O_i-E_i)^2}{E_i}" },
  { id: "variance", name: "Normal variance χ² test", summary: "Test a Normal population variance against σ₀².", formula: "X^2=\\frac{(n-1)S^2}{\\sigma_0^2}" },
  { id: "fvariance", name: "F-test for equal variances", summary: "Compare two independent Normal population variances.", formula: "F=\\frac{S_1^2}{S_2^2}" },
  { id: "one-t", name: "One-sample t-test", summary: "Test one Normal mean when population variance is unknown.", formula: "t=\\frac{\\bar x-\\mu_0}{s/\\sqrt n}" },
  { id: "paired-t", name: "Paired t-test", summary: "Run a one-sample t-test on within-pair differences.", formula: "t=\\frac{\\bar d}{s_d/\\sqrt n}" },
  { id: "pooled-t", name: "Two-sample pooled t-test", summary: "Compare means assuming independent Normal samples with a common variance.", formula: "t=\\frac{\\bar x-\\bar y}{s_p\\sqrt{1/n_1+1/n_2}}" },
  { id: "correlation", name: "Correlation hypothesis test", summary: "Test whether the population product-moment correlation is zero.", formula: "t=\\frac{r\\sqrt{n-2}}{\\sqrt{1-r^2}}" },
] as const;

const initialValues: Values = {
  n: 20, observed: 10, p0: 0.3, lambda0: 6, sum: 35,
  observedList: "18, 22, 20, 15, 25", expectedList: "20, 20, 20, 20, 20", estimated: 0,
  s: 2.4, variance0: 4, n1: 14, n2: 12, s1: 2.5, s2: 1.7,
  mean: 12.4, mu0: 10, differences: "1.2, 0.8, -0.3, 1.5, 0.6, 1.1, 0.4, 0.9",
  mean1: 14.2, mean2: 12.5, r: 0.55, alpha: 0.05,
};

function discretePValue(cdfAt: number, cdfBefore: number, alternative: Alternative) {
  const lower = cdfAt;
  const upper = 1 - cdfBefore;
  return alternative === "less" ? lower : alternative === "greater" ? upper : Math.min(1, 2 * Math.min(lower, upper));
}

function continuousPValue(cdf: number, alternative: Alternative) {
  return alternative === "less" ? cdf : alternative === "greater" ? 1 - cdf : Math.min(1, 2 * Math.min(cdf, 1 - cdf));
}

interface TestResult { statistic: number; pValue: number; df?: string; note?: string; error?: string }

function parseList(value: string) {
  return value.split(/[,\s]+/).filter(Boolean).map(Number);
}

function calculate(id: string, values: Values, alternative: Alternative): TestResult {
  const num = (key: string) => Number(values[key]);
  try {
    if (id === "binomial") {
      const n = num("n"), k = num("observed"), p0 = num("p0");
      if (!Number.isInteger(n) || !Number.isInteger(k) || k < 0 || k > n || p0 <= 0 || p0 >= 1) throw new Error("Use integer counts with 0 ≤ x ≤ n and 0 < p₀ < 1.");
      return { statistic: k, pValue: discretePValue(binomialCdf(k, n, p0), binomialCdf(k - 1, n, p0), alternative) };
    }
    if (id === "poisson") {
      const k = num("observed"), lambda = num("lambda0");
      if (!Number.isInteger(k) || k < 0 || lambda <= 0) throw new Error("The count must be a non-negative integer and λ₀ positive.");
      return { statistic: k, pValue: discretePValue(poissonCdf(k, lambda), poissonCdf(k - 1, lambda), alternative) };
    }
    if (id === "geometric") {
      const n = num("n"), sum = num("sum"), p0 = num("p0");
      if (!Number.isInteger(n) || !Number.isInteger(sum) || sum < n || p0 <= 0 || p0 >= 1) throw new Error("For n geometric trial counts, their sum must be an integer at least n.");
      return { statistic: sum, pValue: discretePValue(negativeBinomialCdf(sum, n, p0), negativeBinomialCdf(sum - 1, n, p0), alternative), note: "The sum is negative binomial under H₀." };
    }
    if (id === "goodness") {
      const observed = parseList(String(values.observedList));
      const expected = parseList(String(values.expectedList));
      if (observed.length < 2 || observed.length !== expected.length || [...observed, ...expected].some(v => !Number.isFinite(v) || v < 0) || expected.some(v => v === 0)) throw new Error("Provide matching comma-separated non-negative observed and positive expected frequencies.");
      const statistic = observed.reduce((sum, value, i) => sum + (value - expected[i]) ** 2 / expected[i], 0);
      const df = observed.length - 1 - num("estimated");
      if (df < 1) throw new Error("Degrees of freedom must be positive after subtracting estimated parameters.");
      return { statistic, pValue: 1 - chiSquareCdf(statistic, df), df: String(df), note: expected.some(v => v < 5) ? "Warning: combine sensible adjacent categories where expected frequencies are below 5." : "Expected-frequency condition looks reasonable." };
    }
    if (id === "variance") {
      const n = num("n"), s = num("s"), variance0 = num("variance0"), df = n - 1;
      if (n < 2 || s < 0 || variance0 <= 0) throw new Error("Use n ≥ 2, s ≥ 0 and σ₀² > 0.");
      const statistic = df * s * s / variance0;
      return { statistic, pValue: continuousPValue(chiSquareCdf(statistic, df), alternative), df: String(df) };
    }
    if (id === "fvariance") {
      const n1 = num("n1"), n2 = num("n2"), s1 = num("s1"), s2 = num("s2");
      if (n1 < 2 || n2 < 2 || s1 < 0 || s2 <= 0) throw new Error("Both samples need at least 2 values and positive standard deviations.");
      const statistic = s1 * s1 / (s2 * s2);
      return { statistic, pValue: continuousPValue(fCdf(statistic, n1 - 1, n2 - 1), alternative), df: `${n1 - 1}, ${n2 - 1}`, note: "If you reverse the variance ratio, reverse the degrees of freedom too." };
    }
    if (id === "one-t") {
      const n = num("n"), mean = num("mean"), mu0 = num("mu0"), s = num("s");
      if (n < 2 || s <= 0) throw new Error("Use n ≥ 2 and a positive sample standard deviation.");
      const statistic = (mean - mu0) / (s / Math.sqrt(n));
      return { statistic, pValue: continuousPValue(tCdf(statistic, n - 1), alternative), df: String(n - 1) };
    }
    if (id === "paired-t") {
      const diffs = parseList(String(values.differences));
      if (diffs.length < 2 || diffs.some(value => !Number.isFinite(value))) throw new Error("Enter at least two valid paired differences.");
      const mean = sampleMean(diffs), s = Math.sqrt(sampleVariance(diffs));
      const statistic = mean / (s / Math.sqrt(diffs.length));
      return { statistic, pValue: continuousPValue(tCdf(statistic, diffs.length - 1), alternative), df: String(diffs.length - 1), note: `n = ${diffs.length}, d̄ = ${mean.toFixed(4)}, sᵈ = ${s.toFixed(4)}` };
    }
    if (id === "pooled-t") {
      const n1 = num("n1"), n2 = num("n2"), mean1 = num("mean1"), mean2 = num("mean2"), s1 = num("s1"), s2 = num("s2");
      if (n1 < 2 || n2 < 2 || s1 < 0 || s2 < 0) throw new Error("Both samples need n ≥ 2 and valid sample standard deviations.");
      const df = n1 + n2 - 2;
      const sp2 = ((n1 - 1) * s1 ** 2 + (n2 - 1) * s2 ** 2) / df;
      const statistic = (mean1 - mean2) / Math.sqrt(sp2 * (1 / n1 + 1 / n2));
      return { statistic, pValue: continuousPValue(tCdf(statistic, df), alternative), df: String(df), note: `Pooled variance sₚ² = ${sp2.toFixed(5)}` };
    }
    if (id === "correlation") {
      const n = num("n"), r = num("r");
      if (n < 3 || Math.abs(r) >= 1) throw new Error("Use n ≥ 3 and −1 < r < 1.");
      const statistic = r * Math.sqrt((n - 2) / (1 - r * r));
      return { statistic, pValue: continuousPValue(tCdf(statistic, n - 2), alternative), df: String(n - 2) };
    }
    throw new Error("Unknown test.");
  } catch (error) { return { statistic: NaN, pValue: NaN, error: error instanceof Error ? error.message : "Check the inputs." }; }
}

function NumberField({ label, field, values, setValues, step = "any" }: { label: string; field: string; values: Values; setValues: React.Dispatch<React.SetStateAction<Values>>; step?: string }) {
  return <label className="text-xs font-bold text-slate-500">{label}<input type="number" step={step} value={values[field]} onChange={event => setValues(current => ({ ...current, [field]: Number(event.target.value) }))} className="mt-1 h-11 w-full rounded-xl border bg-white px-3 text-sm text-slate-800 dark:bg-slate-900 dark:text-white" /></label>;
}

export function HypothesisTestsLab() {
  const [active, setActive] = useState("binomial");
  const [values, setValues] = useState<Values>(initialValues);
  const [alternative, setAlternative] = useState<Alternative>("two");
  const test = tests.find(item => item.id === active)!;
  const result = useMemo(() => calculate(active, values, alternative), [active, values, alternative]);
  const alpha = Number(values.alpha);
  const reject = Number.isFinite(result.pValue) && result.pValue < alpha;
  const nf = (label: string, field: string, step?: string) => <NumberField label={label} field={field} values={values} setValues={setValues} step={step} />;

  const fields = (() => {
    if (active === "binomial") return <>{nf("Trials n", "n", "1")}{nf("Observed successes x", "observed", "1")}{nf("Null probability p₀", "p0")}</>;
    if (active === "poisson") return <>{nf("Observed count x", "observed", "1")}{nf("Null rate λ₀", "lambda0")}</>;
    if (active === "geometric") return <>{nf("Sample size n", "n", "1")}{nf("Sum of trial counts", "sum", "1")}{nf("Null probability p₀", "p0")}</>;
    if (active === "goodness") return <><label className="text-xs font-bold text-slate-500 sm:col-span-2">Observed frequencies<input value={values.observedList} onChange={event => setValues(current => ({ ...current, observedList: event.target.value }))} className="mt-1 h-11 w-full rounded-xl border bg-white px-3 text-sm dark:bg-slate-900" /></label><label className="text-xs font-bold text-slate-500 sm:col-span-2">Expected frequencies<input value={values.expectedList} onChange={event => setValues(current => ({ ...current, expectedList: event.target.value }))} className="mt-1 h-11 w-full rounded-xl border bg-white px-3 text-sm dark:bg-slate-900" /></label>{nf("Parameters estimated", "estimated", "1")}</>;
    if (active === "variance") return <>{nf("Sample size n", "n", "1")}{nf("Sample s", "s")}{nf("Null variance σ₀²", "variance0")}</>;
    if (active === "fvariance") return <>{nf("Sample 1 n₁", "n1", "1")}{nf("Sample 1 s₁", "s1")}{nf("Sample 2 n₂", "n2", "1")}{nf("Sample 2 s₂", "s2")}</>;
    if (active === "one-t") return <>{nf("Sample size n", "n", "1")}{nf("Sample mean x̄", "mean")}{nf("Sample s", "s")}{nf("Null mean μ₀", "mu0")}</>;
    if (active === "paired-t") return <label className="text-xs font-bold text-slate-500 sm:col-span-2">Paired differences (comma-separated)<textarea value={values.differences} onChange={event => setValues(current => ({ ...current, differences: event.target.value }))} className="mt-1 min-h-24 w-full rounded-xl border bg-white p-3 text-sm dark:bg-slate-900" /></label>;
    if (active === "pooled-t") return <>{nf("n₁", "n1", "1")}{nf("x̄₁", "mean1")}{nf("s₁", "s1")}{nf("n₂", "n2", "1")}{nf("x̄₂", "mean2")}{nf("s₂", "s2")}</>;
    return <>{nf("Sample size n", "n", "1")}{nf("Sample correlation r", "r")}</>;
  })();

  return (
    <><HypothesisTestChooser onSelect={setActive} /><div id="test-calculator" className="grid scroll-mt-28 gap-6 xl:grid-cols-[310px_minmax(0,1fr)]">
      <aside className="card h-fit p-3 xl:sticky xl:top-24"><p className="px-3 pb-2 pt-1 text-xs font-extrabold uppercase tracking-wider text-slate-400">Choose a calculator</p>{tests.map(item => <button key={item.id} onClick={() => setActive(item.id)} className={`w-full rounded-xl px-3 py-2.5 text-left text-sm font-bold transition ${active === item.id ? "bg-blue-600 text-white shadow-lg shadow-blue-500/20" : "hover:bg-blue-50 hover:text-blue-700 dark:hover:bg-slate-800"}`}>{item.name}</button>)}</aside>
      <section className="card overflow-hidden">
        <div className="border-b bg-gradient-to-br from-white to-blue-50 p-5 sm:p-7 dark:from-slate-900 dark:to-blue-950/20"><p className="eyebrow">Interactive test</p><h2 className="mt-2 text-2xl font-black text-ink dark:text-white">{test.name}</h2><p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">{test.summary}</p><div className="mt-4 overflow-x-auto rounded-xl bg-white/80 p-3 dark:bg-slate-900/60"><BlockMath math={test.formula} /></div></div>
        <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[1fr_.8fr]">
          <div>
            <h3 className="mb-4 flex items-center gap-2 font-extrabold"><Sigma className="text-blue-500" size={19} />Enter evidence</h3>
            <div className="grid gap-3 sm:grid-cols-2">{fields}</div>
            <div className="mt-4 grid gap-3 sm:grid-cols-2"><label className="text-xs font-bold text-slate-500">Alternative hypothesis<select value={alternative} onChange={event => setAlternative(event.target.value as Alternative)} className="mt-1 h-11 w-full rounded-xl border bg-white px-3 text-sm dark:bg-slate-900"><option value="two">Two-tailed (≠)</option><option value="less">Lower-tailed (&lt;)</option><option value="greater">Upper-tailed (&gt;)</option></select></label>{nf("Significance α", "alpha")}</div>
            {result.error && <div role="alert" className="mt-4 flex gap-2 rounded-xl bg-rose-50 p-3 text-sm font-semibold text-rose-700 dark:bg-rose-950/40 dark:text-rose-200"><TriangleAlert className="shrink-0" size={18} />{result.error}</div>}
          </div>
          <div>
            <h3 className="mb-4 flex items-center gap-2 font-extrabold"><Scale className="text-emerald-500" size={19} />Decision</h3>
            {!result.error && <div className="space-y-3"><div className="grid grid-cols-2 gap-3"><div className="soft-card p-4"><p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Test statistic</p><p className="mt-1 text-xl font-black">{result.statistic.toFixed(5)}</p></div><div className="rounded-2xl bg-[#071a2f] p-4 text-white"><p className="text-[10px] font-bold uppercase tracking-wider text-blue-300">p-value</p><p className="mt-1 text-xl font-black">{clampProbability(result.pValue).toFixed(6)}</p></div></div>{result.df && <p className="soft-card p-3 text-sm"><b>Degrees of freedom:</b> {result.df}</p>}{result.note && <p className="rounded-xl bg-blue-50 p-3 text-sm leading-6 text-blue-800 dark:bg-blue-950/40 dark:text-blue-200">{result.note}</p>}<div className={`rounded-2xl p-4 ${reject ? "bg-rose-50 text-rose-800 dark:bg-rose-950/40 dark:text-rose-200" : "bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-200"}`}><p className="flex items-center gap-2 font-extrabold">{reject ? <ShieldQuestion size={19} /> : <CheckCircle2 size={19} />}{reject ? "Reject H₀" : "Do not reject H₀"}</p><p className="mt-1 text-sm leading-6">At the {(alpha * 100).toFixed(1)}% level, {reject ? "there is sufficient evidence for the alternative hypothesis." : "there is insufficient evidence for the alternative hypothesis."}</p></div></div>}
          </div>
        </div>
      </section>
    </div></>
  );
}
