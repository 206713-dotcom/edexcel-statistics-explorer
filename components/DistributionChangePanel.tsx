"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Expand, MoveHorizontal, Waves } from "lucide-react";
import type { DistributionDefinition, Params } from "@/lib/distributions";

const number = (value: number) => {
  if (!Number.isFinite(value)) return "∞";
  if (Math.abs(value) >= 10_000 || (Math.abs(value) > 0 && Math.abs(value) < 0.001)) return value.toExponential(2);
  return value.toLocaleString(undefined, { maximumFractionDigits: 3 });
};

function direction(before: number, after: number) {
  const tolerance = Math.max(1e-8, Math.abs(before) * 1e-7);
  if (after > before + tolerance) return "increased";
  if (after < before - tolerance) return "decreased";
  return "stayed the same";
}

function shapeStory(distribution: DistributionDefinition, key: string, before: Params, after: Params) {
  const rose = after[key] > before[key];
  switch (distribution.id) {
    case "discrete-uniform":
      return key === "a" ? `${rose ? "Removing low values" : "Adding low values"} changes the support and pulls the centre ${rose ? "right" : "left"}.` : `A ${rose ? "wider" : "narrower"} set of equally likely values makes every bar ${rose ? "shorter" : "taller"}.`;
    case "binomial":
      return key === "p" ? `The success mass moves ${rose ? "right" : "left"}; the shape is most balanced when p is near 0.5.` : `${rose ? "More" : "Fewer"} trials ${rose ? "extend the support and smooth the shape" : "compress the support into fewer bars"}.`;
    case "poisson":
      return `${rose ? "A higher rate moves mass right and reduces relative skew" : "A lower rate piles mass near zero and increases right-skew"}.`;
    case "geometric":
      return `${rose ? "Success happens sooner, so the first bar grows and the tail collapses" : "Success takes longer, so probability stretches into the right tail"}.`;
    case "negative-binomial":
      return key === "p" ? `${rose ? "Greater success chance shortens the wait and lightens the tail" : "Lower success chance stretches the waiting-time tail"}.` : `${rose ? "More required successes move the distribution right" : "Fewer required successes bring it left"}.`;
    case "continuous-uniform":
      return key === "a" ? `${rose ? "Raising the lower bound narrows and lifts the rectangle" : "Lowering the bound widens and lowers the rectangle"}.` : `${rose ? "Raising the upper bound widens and lowers the rectangle" : "Lowering the upper bound narrows and lifts the rectangle"}.`;
    case "normal":
      return key === "mu" ? `The entire bell translates ${rose ? "right" : "left"} without changing its basic shape.` : `The bell becomes ${rose ? "wider and flatter, with more visible tail area" : "narrower and taller, concentrating near the mean"}.`;
    case "chi-squared":
      return `${rose ? "More degrees of freedom move the peak right and make the curve less skewed" : "Fewer degrees of freedom sharpen the right-skew and heavy tail"}.`;
    case "t":
      return `${rose ? "More degrees of freedom pull the heavy tails toward the Standard Normal" : "Fewer degrees of freedom make extreme values much more visible"}.`;
    case "f":
      return `${rose ? "Changing this degree of freedom concentrates more mass near 1 and alters the right tail" : "Lower degrees of freedom make the positive curve more skewed and tail-heavy"}.`;
    default:
      return "Compare the amber reference with the blue curve to track the change in support, peak and tails.";
  }
}

export function DistributionChangePanel({ distribution, before, after }: { distribution: DistributionDefinition; before?: Params | null; after: Params }) {
  const reducedMotion = useReducedMotion();
  const changed = distribution.parameters
    .map((parameter) => ({
      ...parameter,
      score: before ? Math.abs(after[parameter.key] - before[parameter.key]) / Math.max(parameter.max - parameter.min, 1e-12) : 0,
    }))
    .sort((a, b) => b.score - a.score)[0];
  const hasComparison = Boolean(before && changed && changed.score > 1e-10);
  const beforeMean = before ? distribution.mean(before) : distribution.mean(after);
  const afterMean = distribution.mean(after);
  const beforeSd = before ? Math.sqrt(distribution.variance(before)) : Math.sqrt(distribution.variance(after));
  const afterSd = Math.sqrt(distribution.variance(after));
  const comparisonKey = hasComparison && before ? `${changed.key}-${before[changed.key]}-${after[changed.key]}` : "waiting";

  return (
    <section className="overflow-hidden rounded-[1.5rem] border border-slate-200 bg-white shadow-sm dark:border-slate-700 dark:bg-slate-900/70" aria-live="polite">
      <div className="flex flex-wrap items-center gap-3 border-b border-slate-100 bg-gradient-to-r from-amber-50 via-white to-blue-50 px-4 py-3 dark:border-slate-800 dark:from-amber-950/20 dark:via-slate-900 dark:to-blue-950/25 sm:px-5">
        <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-950 text-white dark:bg-blue-600"><Waves size={17} /></span>
        <div className="min-w-0 flex-1"><p className="text-[10px] font-black uppercase tracking-[.18em] text-blue-600 dark:text-blue-300">Movement lens</p><p className="truncate text-sm font-black text-slate-800 dark:text-white">What actually changed?</p></div>
        {hasComparison && before && <span className="max-w-full rounded-full bg-blue-100 px-3 py-1 text-[10px] font-black text-blue-700 dark:bg-blue-950 dark:text-blue-200">{changed.label}: {number(before[changed.key])} → {number(after[changed.key])}</span>}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={comparisonKey}
          initial={reducedMotion ? false : { opacity: 0, y: 10, scale: 0.985 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reducedMotion ? undefined : { opacity: 0, y: -8 }}
          transition={{ type: "spring", stiffness: 260, damping: 24 }}
          className="p-4 sm:p-5"
        >
          {!hasComparison || !before ? (
            <div className="flex items-start gap-3 rounded-2xl border border-dashed border-blue-200 bg-blue-50/55 p-4 dark:border-blue-900 dark:bg-blue-950/20">
              <MoveHorizontal className="mt-0.5 shrink-0 text-blue-500" size={20} />
              <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">Move a slider, choose Low/High, or run the big contrast. The old shape will stay in amber while the new shape moves in blue.</p>
            </div>
          ) : (
            <>
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { label: "Centre (mean)", icon: ArrowRight, before: beforeMean, after: afterMean, detail: `Centre ${direction(beforeMean, afterMean)}` },
                  { label: "Spread (SD)", icon: Expand, before: beforeSd, after: afterSd, detail: `Spread ${direction(beforeSd, afterSd)}` },
                  { label: "Shape & tails", icon: Waves, before: before[changed.key], after: after[changed.key], detail: shapeStory(distribution, changed.key, before, after) },
                ].map((item) => (
                  <div key={item.label} className="min-w-0 overflow-hidden rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/40">
                    <p className="flex items-center gap-2 text-[10px] font-black uppercase tracking-wider text-slate-400"><item.icon size={13} />{item.label}</p>
                    <p className="mt-2 min-w-0 break-words text-sm font-black tabular-nums text-slate-800 dark:text-white"><span className="text-amber-600 dark:text-amber-300">{number(item.before)}</span><ArrowRight className="mx-1 inline" size={13} /><span className="text-blue-600 dark:text-blue-300">{number(item.after)}</span></p>
                    <p className="mt-2 break-words text-xs leading-5 text-slate-600 dark:text-slate-300">{item.detail}</p>
                  </div>
                ))}
              </div>
              <p className="mt-3 rounded-xl bg-slate-950 px-4 py-3 text-xs font-semibold leading-5 text-white dark:bg-blue-950"><span className="font-black text-cyan-300">Notice:</span> {shapeStory(distribution, changed.key, before, after)}</p>
            </>
          )}
        </motion.div>
      </AnimatePresence>
    </section>
  );
}
