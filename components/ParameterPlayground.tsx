"use client";

import { useMemo, useState } from "react";
import { ArrowRight, BrainCircuit } from "lucide-react";
import { distributions, type Params } from "@/lib/distributions";
import { ParameterSlider } from "@/components/ParameterSlider";
import { ParameterMotionLab } from "@/components/ParameterMotionLab";
import { ProbabilityGraph } from "@/components/ProbabilityGraph";
import { DistributionChangePanel } from "@/components/DistributionChangePanel";
import { DistributionUnderstandingLab } from "@/components/DistributionUnderstandingLab";
import { getParameterMeaning } from "@/lib/distributionPedagogy";

const compactNumber = (value: number) => {
  if (Number.isNaN(value)) return "undefined";
  if (!Number.isFinite(value)) return "∞";

  const magnitude = Math.abs(value);
  if (magnitude >= 100_000 || (magnitude > 0 && magnitude < 0.0001)) {
    return value.toExponential(3);
  }

  return value.toLocaleString(undefined, { maximumFractionDigits: 4 });
};

export function ParameterPlayground() {
  const [id, setId] = useState("normal");
  const distribution = distributions.find((item) => item.id === id)!;
  const defaults = useMemo(
    () =>
      Object.fromEntries(
        distribution.parameters.map((item) => [item.key, item.default]),
      ),
    [distribution],
  );
  const [valuesById, setValuesById] = useState<Record<string, Params>>({});
  const [baselineById, setBaselineById] = useState<Record<string, Params>>({});
  const [motionInProgress, setMotionInProgress] = useState(false);
  const params = valuesById[id] ?? defaults;
  const baselineParams = baselineById[id] ?? null;

  const captureBaseline = () => setBaselineById((current) => ({ ...current, [id]: { ...params } }));
  const beginInteraction = () => { captureBaseline(); setMotionInProgress(true); };

  const setParam = (key: string, value: number) =>
    setValuesById((current) => ({
      ...current,
      [id]: { ...params, [key]: value },
    }));

  const explanation = (() => {
    if (id === "normal") {
      return `The centre sits at μ = ${params.mu}. Increasing σ spreads the same total area across a wider, lower curve; variance is σ² = ${(params.sigma ** 2).toFixed(2)}.`;
    }
    if (id === "binomial") {
      return `The balance point is np = ${(params.n * params.p).toFixed(2)}. The model becomes more symmetric as p approaches 0.5 and n grows.`;
    }
    if (id === "poisson") {
      return `Both mean and variance equal λ = ${params.lambda}. Larger rates shift the mass right and make the shape less skewed.`;
    }
    if (id === "geometric") {
      return `Every extra trial multiplies the probability by 1−p = ${(1 - params.p).toFixed(2)}. A larger p makes the tail collapse quickly.`;
    }
    if (id === "t") {
      return `With v = ${params.v} degrees of freedom, the tails are ${params.v < 10 ? "noticeably heavier than Normal" : "already approaching the standard Normal"}.`;
    }
    if (id === "chi-squared" || id === "f") {
      return "Degrees of freedom control skew and tail weight. As they grow, the distribution concentrates and becomes less right-skewed.";
    }
    return "Move a parameter and track how the support, centre and spread change together.";
  })();

  const mean = compactNumber(distribution.mean(params));
  const variance = compactNumber(distribution.variance(params));

  return (
    <div className="grid min-w-0 gap-6 2xl:grid-cols-[340px_minmax(0,1fr)]">
      <aside className="card min-w-0 h-fit p-5">
        <label className="block min-w-0 text-sm font-extrabold">
          Choose a distribution
          <select
            value={id}
            onChange={(event) => setId(event.target.value)}
            className="mt-2 h-12 w-full min-w-0 truncate rounded-xl border bg-white px-3 text-sm dark:bg-slate-900"
          >
            {distributions.map((item) => (
              <option value={item.id} key={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>

        <div className="my-5 min-w-0 space-y-3">
          {distribution.parameters.length ? (
            distribution.parameters.map((parameter) => (
              <ParameterSlider
                key={parameter.key}
                label={parameter.label}
                description={getParameterMeaning(distribution.id, parameter.key)}
                value={params[parameter.key]}
                min={parameter.min}
                max={parameter.max}
                step={parameter.step}
                onInteractionStart={beginInteraction}
                onInteractionEnd={() => setMotionInProgress(false)}
                onChange={(value) => setParam(parameter.key, value)}
              />
            ))
          ) : (
            <p className="soft-card p-4 text-sm">
              This model’s parameters are fixed.
            </p>
          )}
        </div>

        <div className="mb-5">
          <ParameterMotionLab parameters={distribution.parameters} params={params} onBeforeChange={captureBaseline} onChange={setParam} onAnimationChange={setMotionInProgress} />
        </div>

        <div className="min-w-0 overflow-hidden rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 p-5 text-white shadow-lg shadow-blue-500/15">
          <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-blue-100">
            <BrainCircuit className="shrink-0" size={17} />
            What changed?
          </p>
          <p className="mt-3 break-words text-sm leading-6">{explanation}</p>
        </div>
      </aside>

      <section className="card min-w-0 p-5 sm:p-7 lg:p-8">
        <p className="eyebrow">Instant feedback</p>
        <h2 className="mt-1 break-words text-2xl font-black">
          {distribution.name} shape
        </h2>

        <div className="mt-6 min-w-0">
          <ProbabilityGraph
            distribution={distribution}
            params={params}
            baselineParams={baselineParams}
            motionInProgress={motionInProgress}
            view="density"
            interval={[Number.NaN, Number.NaN]}
          />
        </div>

        <div className="mt-5">
          <DistributionChangePanel distribution={distribution} before={baselineParams} after={params} />
        </div>

        <div className="mt-5">
          <DistributionUnderstandingLab distribution={distribution} params={params} />
        </div>

        <div className="mt-5 grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="soft-card min-w-0 overflow-hidden p-4">
            <p className="truncate text-xs font-bold text-slate-400">Mean</p>
            <p
              className="numeric-value mt-1 font-black text-blue-700 dark:text-blue-300"
              title={mean}
            >
              {mean}
            </p>
          </div>
          <div className="soft-card min-w-0 overflow-hidden p-4">
            <p className="truncate text-xs font-bold text-slate-400">Variance</p>
            <p
              className="numeric-value mt-1 font-black text-emerald-600"
              title={variance}
            >
              {variance}
            </p>
          </div>
        </div>

        <a
          href={`/${distribution.kind === "discrete" ? "discrete" : "continuous"}#${distribution.id}`}
          className="secondary-button mt-5 w-full min-w-0 text-center"
        >
          <span className="truncate">Open the full lab</span>
          <ArrowRight className="shrink-0" size={16} />
        </a>
      </section>
    </div>
  );
}
