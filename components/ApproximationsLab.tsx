"use client";

import { useEffect, useMemo, useState } from "react";
import { useReducedMotion } from "framer-motion";
import { BlockMath, InlineMath } from "react-katex";
import {
  Area,
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  ArrowRight,
  Dices,
  Layers3,
  Plus,
  RefreshCw,
  Sigma,
  Sparkles,
} from "lucide-react";
import { CalculatorPanel } from "@/components/CalculatorPanel";
import { ParameterSlider } from "@/components/ParameterSlider";
import { binomialPmf, poissonPmf } from "@/lib/distributions";
import { normalCdf, normalPdf } from "@/lib/maths";

const chartTooltipStyle = {
  borderRadius: 16,
  border: "1px solid #dbeafe",
  boxShadow: "0 14px 35px rgba(15,23,42,0.16)",
  maxWidth: 250,
};

const compactNumber = (value: number) => {
  if (Number.isNaN(value)) return "undefined";
  if (!Number.isFinite(value)) return "∞";
  const magnitude = Math.abs(value);
  return magnitude >= 100_000 || (magnitude > 0 && magnitude < 0.0001)
    ? value.toExponential(3)
    : value.toLocaleString(undefined, { maximumFractionDigits: 4 });
};

function lcg(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

function ExplorerChart({
  data,
  barKey,
  barName,
  lineKey,
  lineName,
  lineColour = "#10b981",
}: {
  data: Array<Record<string, number>>;
  barKey: string;
  barName: string;
  lineKey: string;
  lineName: string;
  lineColour?: string;
}) {
  const fillId = `${barKey}-${lineKey}-fill`;
  const reducedMotion = useReducedMotion();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const animateUpdates = ready && !reducedMotion;

  return (
    <div className="mt-4 h-[330px] min-w-0 overflow-hidden rounded-[1.5rem] border border-blue-100 bg-[radial-gradient(circle_at_top_left,_rgba(37,99,235,0.10),_transparent_44%),linear-gradient(to_bottom,_rgba(255,255,255,0.96),_rgba(239,246,255,0.72))] p-2 shadow-inner sm:h-[380px] sm:p-4 dark:border-slate-700 dark:bg-[radial-gradient(circle_at_top_left,_rgba(37,99,235,0.18),_transparent_44%),linear-gradient(to_bottom,_rgba(15,23,42,0.98),_rgba(2,6,23,0.82))]">
      <ResponsiveContainer
        width="100%"
        height="100%"
        initialDimension={{ width: 860, height: 380 }}
      >
        <ComposedChart
          data={data}
          margin={{ left: 8, right: 22, top: 24, bottom: 18 }}
          barCategoryGap="14%"
        >
          <defs>
            <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563eb" stopOpacity={0.92} />
              <stop offset="100%" stopColor="#60a5fa" stopOpacity={0.38} />
            </linearGradient>
          </defs>
          <CartesianGrid
            vertical={false}
            strokeDasharray="5 6"
            stroke="#94a3b840"
          />
          <XAxis
            dataKey="x"
            tick={{ fontSize: 11, fill: "#64748b" }}
            tickLine={false}
            axisLine={false}
            minTickGap={22}
          />
          <YAxis
            tick={{ fontSize: 11, fill: "#64748b" }}
            tickLine={false}
            axisLine={false}
            tickCount={6}
            width={54}
          />
          <Tooltip
            formatter={(value) => Number(value).toPrecision(6)}
            contentStyle={chartTooltipStyle}
            cursor={{ fill: "rgba(37,99,235,0.06)" }}
          />
          <Legend
            iconType="circle"
            wrapperStyle={{ paddingTop: 14, fontSize: 12 }}
          />
          <Bar
            dataKey={barKey}
            name={barName}
            fill={`url(#${fillId})`}
            radius={[5, 5, 0, 0]}
            maxBarSize={34}
            isAnimationActive={animateUpdates}
            animationDuration={1100}
            animationEasing="ease-in-out"
          />
          <Line
            dataKey={lineKey}
            stroke={lineColour}
            strokeWidth={10}
            strokeOpacity={0.1}
            dot={false}
            legendType="none"
            isAnimationActive={false}
          />
          <Line
            dataKey={lineKey}
            name={lineName}
            stroke={lineColour}
            strokeWidth={3.5}
            dot={false}
            activeDot={{ r: 5, strokeWidth: 3, fill: "white" }}
            isAnimationActive={animateUpdates}
            animationDuration={1250}
            animationEasing="ease-in-out"
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

export function ApproximationsLab() {
  const reducedMotion = useReducedMotion();
  const [chartsReady, setChartsReady] = useState(false);
  useEffect(() => setChartsReady(true), []);
  const [n, setN] = useState(40);
  const [p, setP] = useState(0.1);
  const [cltN, setCltN] = useState(8);
  const [seed, setSeed] = useState(42);
  const [mu1, setMu1] = useState(4);
  const [sigma1, setSigma1] = useState(2);
  const [mu2, setMu2] = useState(7);
  const [sigma2, setSigma2] = useState(1.5);
  const [a, setA] = useState(2);
  const [b, setB] = useState(-1);
  const [lambda1, setLambda1] = useState(3);
  const [lambda2, setLambda2] = useState(5);
  const [pgf, setPgf] = useState<
    "binomial" | "poisson" | "geometric" | "negative"
  >("binomial");

  const approximationData = useMemo(() => {
    const lambda = n * p;
    const high = Math.min(
      n,
      Math.max(12, Math.ceil(lambda + 5 * Math.sqrt(lambda + 1))),
    );
    return Array.from({ length: high + 1 }, (_, x) => ({
      x,
      binomial: binomialPmf(x, n, p),
      poisson: poissonPmf(x, lambda),
      normal:
        normalCdf(x + 0.5, n * p, Math.sqrt(n * p * (1 - p))) -
        normalCdf(x - 0.5, n * p, Math.sqrt(n * p * (1 - p))),
    }));
  }, [n, p]);

  const cltData = useMemo(() => {
    const random = lcg(seed);
    const means = Array.from({ length: 2500 }, () => {
      let total = 0;
      for (let j = 0; j < cltN; j += 1) total += random();
      return total / cltN;
    });
    const bins = 28;
    const width = 1 / bins;
    const counts = Array(bins).fill(0) as number[];
    means.forEach((value) => {
      counts[Math.min(bins - 1, Math.floor(value / width))] += 1;
    });
    return counts.map((count, index) => {
      const x = (index + 0.5) * width;
      return {
        x: Number(x.toFixed(3)),
        density: count / means.length / width,
        normal: normalPdf(x, 0.5, Math.sqrt(1 / (12 * cltN))),
      };
    });
  }, [cltN, seed]);

  const pgfConfig = {
    binomial: {
      label: "Binomial",
      formula: "G_X(s)=(1-p+ps)^n",
      fn: (s: number) => (1 - p + p * s) ** n,
    },
    poisson: {
      label: "Poisson",
      formula: "G_X(s)=e^{\\lambda(s-1)}",
      fn: (s: number) => Math.exp(lambda1 * (s - 1)),
    },
    geometric: {
      label: "Geometric",
      formula: "G_X(s)=\\frac{ps}{1-(1-p)s}",
      fn: (s: number) => (p * s) / (1 - (1 - p) * s),
    },
    negative: {
      label: "Negative binomial",
      formula: "G_X(s)=\\left(\\frac{ps}{1-(1-p)s}\\right)^r",
      fn: (s: number) => ((p * s) / (1 - (1 - p) * s)) ** 4,
    },
  }[pgf];
  const pgfData = Array.from({ length: 51 }, (_, index) => {
    const s = index / 50;
    return { s, value: pgfConfig.fn(s) };
  });

  const combinationMean = a * mu1 + b * mu2;
  const combinationVariance =
    a * a * sigma1 * sigma1 + b * b * sigma2 * sigma2;

  return (
    <div className="grid min-w-0 gap-6 2xl:grid-cols-2">
      <CalculatorPanel
        title="Poisson approximation to Binomial"
        description="Compare B(n,p) with Po(np). It is strongest when n is large, p is small, and np is moderate."
        icon={Layers3}
      >
        <div className="grid min-w-0 gap-3 sm:grid-cols-2">
          <ParameterSlider
            label="Trials n"
            value={n}
            min={10}
            max={200}
            step={1}
            onChange={setN}
          />
          <ParameterSlider
            label="Success probability p"
            value={p}
            min={0.01}
            max={0.5}
            step={0.01}
            onChange={setP}
          />
        </div>
        <p
          className={`mt-3 rounded-xl p-3 text-sm font-semibold ${p <= 0.1 && n >= 20 ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-200" : "bg-amber-50 text-amber-800 dark:bg-amber-950/40 dark:text-amber-200"}`}
        >
          {p <= 0.1 && n >= 20
            ? "Good conditions: p is small and n is reasonably large."
            : "Use caution: p is not especially small, so the shapes may differ."}
        </p>
        <ExplorerChart
          data={approximationData}
          barKey="binomial"
          barName="B(n,p)"
          lineKey="poisson"
          lineName="Po(np)"
        />
        <div className="soft-card mt-3 min-w-0 overflow-x-auto p-3 text-center">
          <InlineMath
            math={`B(${n},${p})\\approx Po(${(n * p).toFixed(2)})`}
          />
        </div>
      </CalculatorPanel>

      <CalculatorPanel
        title="Normal approximation to Binomial"
        description="The curve shows continuity-corrected masses Φ((x+½−μ)/σ) − Φ((x−½−μ)/σ)."
        icon={Sparkles}
      >
        <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-3">
          {[
            ["np", n * p],
            ["n(1−p)", n * (1 - p)],
            ["σ", Math.sqrt(n * p * (1 - p))],
          ].map(([label, value]) => (
            <div
              key={label as string}
              className="soft-card min-w-0 overflow-hidden p-3 text-center"
            >
              <p className="truncate text-[10px] font-bold uppercase text-slate-400">
                {label as string}
              </p>
              <p
                className="numeric-value font-black text-blue-700 dark:text-blue-300"
                title={compactNumber(Number(value))}
              >
                {compactNumber(Number(value))}
              </p>
            </div>
          ))}
        </div>
        <ExplorerChart
          data={approximationData}
          barKey="binomial"
          barName="Exact Binomial"
          lineKey="normal"
          lineName="Normal + CC"
          lineColour="#f59e0b"
        />
        <p className="rounded-xl bg-blue-50 p-3 text-sm text-blue-800 dark:bg-blue-950/40 dark:text-blue-200">
          <b>Continuity correction:</b> for example, P(X ≤ k) becomes P(Y ≤ k
          + 0.5).
        </p>
      </CalculatorPanel>

      <CalculatorPanel
        title="Central Limit Theorem simulator"
        description="Each bar is a sample mean from Uniform(0,1). Increase n and the sampling distribution becomes Normal."
        icon={Dices}
      >
        <ParameterSlider
          label="Sample size n"
          value={cltN}
          min={1}
          max={60}
          step={1}
          onChange={setCltN}
        />
        <ExplorerChart
          data={cltData}
          barKey="density"
          barName="2,500 sample means"
          lineKey="normal"
          lineName="N(½, 1/12n)"
        />
        <div className="mt-3 flex min-w-0 flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="min-w-0 overflow-x-auto text-sm text-slate-500">
            <InlineMath
              math={`\\bar X\\approx N(0.5,${(1 / (12 * cltN)).toFixed(5)})`}
            />
          </p>
          <button
            className="secondary-button shrink-0"
            onClick={() => setSeed((value) => value + 1)}
          >
            <RefreshCw size={16} />
            Resample
          </button>
        </div>
      </CalculatorPanel>

      <CalculatorPanel
        title="Linear combinations of independent Normals"
        description="Means combine linearly; independent variances use squared coefficients—even when a coefficient is negative."
        icon={Sigma}
      >
        <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
          {[
            ["μ₁", mu1, setMu1],
            ["σ₁", sigma1, setSigma1],
            ["μ₂", mu2, setMu2],
            ["σ₂", sigma2, setSigma2],
            ["coefficient a", a, setA],
            ["coefficient b", b, setB],
          ].map(([label, value, setter]) => (
            <label
              key={label as string}
              className="min-w-0 text-xs font-bold text-slate-500"
            >
              {label as string}
              <input
                type="number"
                step="0.5"
                value={value as number}
                onChange={(event) =>
                  (setter as (next: number) => void)(Number(event.target.value))
                }
                className="mt-1 h-10 w-full min-w-0 rounded-xl border bg-white px-3 text-slate-800 dark:bg-slate-900 dark:text-white"
              />
            </label>
          ))}
        </div>
        <div className="mt-5 min-w-0 overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 p-5 text-center text-white shadow-lg shadow-blue-500/15">
          <p className="text-xs font-bold uppercase tracking-wider text-blue-100">
            aX + bY is Normal with
          </p>
          <div className="mt-3 overflow-x-auto">
            <BlockMath
              math={`N(${compactNumber(combinationMean)},\;${compactNumber(combinationVariance)})`}
            />
          </div>
        </div>
        <p className="mt-3 break-words text-sm leading-6 text-slate-500">
          <b>Key idea:</b> Var(aX+bY) = a²Var(X)+b²Var(Y) for independent
          variables. The sign of b disappears after squaring.
        </p>
      </CalculatorPanel>

      <CalculatorPanel
        title="Sum of independent Poisson variables"
        description="Independent Poisson rates add. This is exact—not merely an approximation."
        icon={Plus}
      >
        <div className="grid min-w-0 gap-3 sm:grid-cols-2">
          <ParameterSlider
            label="Rate λ₁"
            value={lambda1}
            min={0.1}
            max={30}
            step={0.1}
            onChange={setLambda1}
          />
          <ParameterSlider
            label="Rate λ₂"
            value={lambda2}
            min={0.1}
            max={30}
            step={0.1}
            onChange={setLambda2}
          />
        </div>
        <div className="mt-6 flex min-w-0 flex-wrap items-center justify-center gap-3 text-lg font-black">
          <span className="max-w-full overflow-hidden text-ellipsis whitespace-nowrap rounded-xl bg-blue-100 px-4 py-3 text-blue-700 dark:bg-blue-950 dark:text-blue-200">
            Po({compactNumber(lambda1)})
          </span>
          <Plus className="shrink-0" />
          <span className="max-w-full overflow-hidden text-ellipsis whitespace-nowrap rounded-xl bg-emerald-100 px-4 py-3 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-200">
            Po({compactNumber(lambda2)})
          </span>
          <ArrowRight className="shrink-0" />
          <span className="max-w-full overflow-hidden text-ellipsis whitespace-nowrap rounded-xl bg-[#071a2f] px-4 py-3 text-white">
            Po({compactNumber(lambda1 + lambda2)})
          </span>
        </div>
        <div className="mt-5 min-w-0 overflow-x-auto">
          <BlockMath math="X\\perp Y,\ X\\sim Po(\\lambda_1),\ Y\\sim Po(\\lambda_2)\\implies X+Y\\sim Po(\\lambda_1+\\lambda_2)" />
        </div>
      </CalculatorPanel>

      <CalculatorPanel
        title="Probability generating functions"
        description="For non-negative integer X, Gₓ(s)=E(sˣ). Differentiate at s=1 to recover moments."
        icon={Sigma}
      >
        <label className="block min-w-0 text-xs font-bold text-slate-500">
          Distribution
          <select
            value={pgf}
            onChange={(event) => setPgf(event.target.value as typeof pgf)}
            className="mt-1 h-11 w-full min-w-0 truncate rounded-xl border bg-white px-3 text-sm dark:bg-slate-900"
          >
            <option value="binomial">Binomial</option>
            <option value="poisson">Poisson</option>
            <option value="geometric">Geometric</option>
            <option value="negative">Negative binomial (r=4)</option>
          </select>
        </label>
        <div className="my-4 min-w-0 overflow-x-auto rounded-xl bg-blue-50 p-3 text-blue-900 dark:bg-blue-950/40 dark:text-blue-100">
          <BlockMath math={pgfConfig.formula} />
        </div>
        <div className="h-[310px] min-w-0 overflow-hidden rounded-[1.5rem] border border-blue-100 bg-[radial-gradient(circle_at_top_left,_rgba(37,99,235,0.10),_transparent_44%),linear-gradient(to_bottom,_rgba(255,255,255,0.96),_rgba(239,246,255,0.72))] p-2 shadow-inner sm:h-[360px] sm:p-4 dark:border-slate-700 dark:bg-[radial-gradient(circle_at_top_left,_rgba(37,99,235,0.18),_transparent_44%),linear-gradient(to_bottom,_rgba(15,23,42,0.98),_rgba(2,6,23,0.82))]">
          <ResponsiveContainer
            width="100%"
            height="100%"
            initialDimension={{ width: 860, height: 360 }}
          >
            <ComposedChart
              data={pgfData}
              margin={{ left: 8, right: 22, top: 24, bottom: 18 }}
            >
              <defs>
                <linearGradient id="pgfFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#2563eb" stopOpacity={0.42} />
                  <stop offset="100%" stopColor="#2563eb" stopOpacity={0.04} />
                </linearGradient>
              </defs>
              <CartesianGrid
                vertical={false}
                strokeDasharray="5 6"
                stroke="#94a3b840"
              />
              <XAxis
                dataKey="s"
                tick={{ fontSize: 11, fill: "#64748b" }}
                tickLine={false}
                axisLine={false}
                tickCount={6}
              />
              <YAxis
                domain={[0, 1]}
                tick={{ fontSize: 11, fill: "#64748b" }}
                tickLine={false}
                axisLine={false}
                tickCount={6}
                width={54}
              />
              <Tooltip
                formatter={(value) => Number(value).toPrecision(6)}
                contentStyle={chartTooltipStyle}
              />
              <Area
                dataKey="value"
                type="monotone"
                stroke="#2563eb"
                strokeWidth={3.5}
                fill="url(#pgfFill)"
                isAnimationActive={chartsReady && !reducedMotion}
                animationDuration={1200}
                animationEasing="ease-in-out"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
        <div className="mt-3 grid min-w-0 grid-cols-1 gap-3 text-center sm:grid-cols-2">
          <div className="soft-card min-w-0 overflow-hidden p-3">
            <p className="text-[10px] font-bold text-slate-400">G(1)</p>
            <p className="numeric-value font-black">1</p>
          </div>
          <div className="soft-card min-w-0 overflow-hidden p-3">
            <p className="text-[10px] font-bold text-slate-400">G′(1)</p>
            <p className="numeric-value font-black">E(X)</p>
          </div>
        </div>
      </CalculatorPanel>
    </div>
  );
}
