"use client";

import { useEffect, useMemo, useState } from "react";
import { useReducedMotion } from "framer-motion";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import clsx from "clsx";
import { distributions, type DistributionKind } from "@/lib/distributions";

const colours = ["#2563eb", "#10b981", "#f59e0b"];

const tooltipStyle = {
  borderRadius: 16,
  border: "1px solid #dbeafe",
  boxShadow: "0 14px 35px rgba(15,23,42,0.16)",
  maxWidth: 250,
};

export function CompareTool() {
  const reducedMotion = useReducedMotion();
  const [chartReady, setChartReady] = useState(false);
  useEffect(() => setChartReady(true), []);
  const [kind, setKind] = useState<DistributionKind>("continuous");
  const [selected, setSelected] = useState<string[]>([
    "normal",
    "standard-normal",
    "t",
  ]);
  const choices = distributions.filter((item) => item.kind === kind);
  const current = selected
    .map((id) => distributions.find((item) => item.id === id))
    .filter(
      (item): item is NonNullable<typeof item> => !!item && item.kind === kind,
    );
  const params = (id: string) =>
    Object.fromEntries(
      distributions
        .find((item) => item.id === id)!
        .parameters.map((parameter) => [parameter.key, parameter.default]),
    );

  const data = useMemo(() => {
    if (!current.length) return [];
    if (kind === "discrete") {
      const low = Math.min(
        ...current.map((item) => item.domain(params(item.id))[0]),
      );
      const high = Math.max(
        ...current.map((item) => item.domain(params(item.id))[1]),
      );
      return Array.from(
        { length: Math.min(81, Math.ceil(high - low + 1)) },
        (_, index) => {
          const x = Math.ceil(low) + index;
          return Object.fromEntries([
            ["x", x],
            ...current.map((item) => [
              item.name,
              item.value(x, params(item.id)),
            ]),
          ]);
        },
      );
    }

    const low = Math.min(
      ...current.map((item) => item.domain(params(item.id))[0]),
    );
    const high = Math.max(
      ...current.map((item) => item.domain(params(item.id))[1]),
    );
    return Array.from({ length: 181 }, (_, index) => {
      const x = low + (index / 180) * (high - low);
      return Object.fromEntries([
        ["x", x],
        ...current.map((item) => [
          item.name,
          item.value(x, params(item.id)),
        ]),
      ]);
    });
    // selected is deliberately included because it changes current.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selected, kind]);

  const switchKind = (next: DistributionKind) => {
    setKind(next);
    setSelected(
      next === "continuous"
        ? ["normal", "standard-normal", "t"]
        : ["binomial", "poisson"],
    );
  };

  const toggle = (id: string) =>
    setSelected((values) =>
      values.includes(id)
        ? values.filter((value) => value !== id)
        : values.length < 3
          ? [...values, id]
          : values,
    );

  return (
    <div className="grid min-w-0 gap-6 2xl:grid-cols-[300px_minmax(0,1fr)]">
      <aside className="card min-w-0 h-fit p-5">
        <p className="text-sm font-extrabold">Distribution type</p>
        <div className="mt-3 flex rounded-xl bg-slate-100 p-1 dark:bg-slate-800">
          {(["continuous", "discrete"] as const).map((option) => (
            <button
              key={option}
              onClick={() => switchKind(option)}
              className={clsx(
                "min-w-0 flex-1 truncate rounded-lg px-3 py-2 text-xs font-extrabold capitalize",
                kind === option
                  ? "bg-white text-blue-700 shadow dark:bg-slate-700 dark:text-blue-200"
                  : "text-slate-500",
              )}
            >
              {option}
            </button>
          ))}
        </div>

        <p className="mt-6 text-sm font-extrabold">Overlay up to 3</p>
        <div className="mt-2 min-w-0 space-y-2">
          {choices.map((choice) => (
            <label
              key={choice.id}
              className={clsx(
                "flex min-w-0 cursor-pointer items-center gap-3 rounded-xl border p-3 text-sm font-semibold transition",
                selected.includes(choice.id)
                  ? "border-blue-300 bg-blue-50 text-blue-800 dark:bg-blue-950/40 dark:text-blue-200"
                  : "hover:border-blue-200",
              )}
            >
              <input
                className="shrink-0"
                type="checkbox"
                checked={selected.includes(choice.id)}
                disabled={!selected.includes(choice.id) && selected.length >= 3}
                onChange={() => toggle(choice.id)}
              />
              <span className="min-w-0 break-words">{choice.name}</span>
            </label>
          ))}
        </div>
        <p className="mt-4 break-words text-xs leading-5 text-slate-500">
          Curves use each model’s default parameters. Open its full lab to tune
          parameters and shade probabilities.
        </p>
      </aside>

      <section className="card min-w-0 p-5 sm:p-7 lg:p-8">
        <div className="mb-5">
          <p className="eyebrow">Shared axes</p>
          <h2 className="mt-1 break-words text-2xl font-black">
            Shape comparison
          </h2>
        </div>

        {current.length ? (
          <div className="h-[410px] min-w-0 overflow-hidden rounded-[1.5rem] border border-blue-100 bg-[radial-gradient(circle_at_top_left,_rgba(37,99,235,0.10),_transparent_44%),linear-gradient(to_bottom,_rgba(255,255,255,0.96),_rgba(239,246,255,0.72))] p-2 shadow-inner sm:h-[510px] sm:p-4 dark:border-slate-700 dark:bg-[radial-gradient(circle_at_top_left,_rgba(37,99,235,0.18),_transparent_44%),linear-gradient(to_bottom,_rgba(15,23,42,0.98),_rgba(2,6,23,0.82))]">
            <ResponsiveContainer
              width="100%"
              height="100%"
              initialDimension={{ width: 900, height: 510 }}
            >
              {kind === "continuous" ? (
                <LineChart
                  data={data}
                  margin={{ left: 8, right: 24, top: 26, bottom: 18 }}
                >
                  <CartesianGrid
                    vertical={false}
                    strokeDasharray="5 6"
                    stroke="#94a3b840"
                  />
                  <XAxis
                    dataKey="x"
                    type="number"
                    domain={["dataMin", "dataMax"]}
                    tickFormatter={(value) => Number(value).toFixed(1)}
                    tick={{ fontSize: 11, fill: "#64748b" }}
                    tickLine={false}
                    axisLine={false}
                    tickCount={6}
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
                    formatter={(value) => Number(value).toPrecision(5)}
                    contentStyle={tooltipStyle}
                  />
                  <Legend
                    iconType="circle"
                    wrapperStyle={{ paddingTop: 14, fontSize: 12 }}
                  />
                  {current.map((item, index) => (
                    <Line
                      key={`${item.id}-glow`}
                      dataKey={item.name}
                      stroke={colours[index]}
                      strokeWidth={9}
                      strokeOpacity={0.1}
                      dot={false}
                      legendType="none"
                      isAnimationActive={false}
                    />
                  ))}
                  {current.map((item, index) => (
                    <Line
                      key={item.id}
                      dataKey={item.name}
                      stroke={colours[index]}
                      strokeWidth={3.5}
                      dot={false}
                      activeDot={{ r: 5, strokeWidth: 3, fill: "white" }}
                      isAnimationActive={chartReady && !reducedMotion}
                      animationDuration={1250}
                      animationEasing="ease-in-out"
                    />
                  ))}
                </LineChart>
              ) : (
                <BarChart
                  data={data}
                  margin={{ left: 8, right: 24, top: 26, bottom: 18 }}
                  barGap={2}
                >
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
                    minTickGap={20}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: "#64748b" }}
                    tickLine={false}
                    axisLine={false}
                    tickCount={6}
                    width={54}
                  />
                  <Tooltip
                    formatter={(value) => Number(value).toPrecision(5)}
                    contentStyle={tooltipStyle}
                    cursor={{ fill: "rgba(37,99,235,0.06)" }}
                  />
                  <Legend
                    iconType="circle"
                    wrapperStyle={{ paddingTop: 14, fontSize: 12 }}
                  />
                  {current.map((item, index) => (
                    <Bar
                      key={item.id}
                      dataKey={item.name}
                      fill={colours[index]}
                      fillOpacity={0.72}
                      radius={[5, 5, 0, 0]}
                      maxBarSize={32}
                      isAnimationActive={chartReady && !reducedMotion}
                      animationDuration={1100}
                      animationEasing="ease-in-out"
                    />
                  ))}
                </BarChart>
              )}
            </ResponsiveContainer>
          </div>
        ) : (
          <p className="rounded-[1.5rem] bg-slate-50 py-28 text-center text-slate-500 dark:bg-slate-900/40">
            Select at least one distribution to begin.
          </p>
        )}
      </section>
    </div>
  );
}
