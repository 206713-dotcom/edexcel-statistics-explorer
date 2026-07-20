"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Gauge, Play, Zap } from "lucide-react";
import type { ParameterDefinition, Params } from "@/lib/distributions";

interface ParameterMotionLabProps {
  parameters: ParameterDefinition[];
  params: Params;
  onBeforeChange: () => void;
  onChange: (key: string, value: number) => void;
  onAnimationChange?: (active: boolean) => void;
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

function roundToStep(value: number, parameter: ParameterDefinition) {
  const decimals = parameter.step < 1 ? Math.min(5, Math.ceil(-Math.log10(parameter.step))) : 0;
  const stepped = Math.round((value - parameter.min) / parameter.step) * parameter.step + parameter.min;
  return Number(clamp(stepped, parameter.min, parameter.max).toFixed(decimals));
}

function pointOnRange(parameter: ParameterDefinition, ratio: number) {
  return roundToStep(parameter.min + (parameter.max - parameter.min) * ratio, parameter);
}

export function ParameterMotionLab({ parameters, params, onBeforeChange, onChange, onAnimationChange }: ParameterMotionLabProps) {
  const reducedMotion = useReducedMotion();
  const [selectedKey, setSelectedKey] = useState(parameters[0]?.key ?? "");
  const [animating, setAnimating] = useState(false);
  const frameRef = useRef<number | null>(null);
  const parameter = useMemo(
    () => parameters.find((item) => item.key === selectedKey) ?? parameters[0],
    [parameters, selectedKey],
  );

  useEffect(() => {
    if (!parameters.some((item) => item.key === selectedKey)) setSelectedKey(parameters[0]?.key ?? "");
  }, [parameters, selectedKey]);

  useEffect(() => () => {
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
  }, []);

  if (!parameter) return null;

  const keepOrderedBoundsValid = (value: number) => {
    if (parameter.key === "a" && Number.isFinite(params.b)) return roundToStep(Math.min(value, params.b - parameter.step), parameter);
    if (parameter.key === "b" && Number.isFinite(params.a)) return roundToStep(Math.max(value, params.a + parameter.step), parameter);
    return roundToStep(value, parameter);
  };

  const stopAnimation = () => {
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    frameRef.current = null;
    setAnimating(false);
    onAnimationChange?.(false);
  };

  const setQuickValue = (ratio: number | "default") => {
    stopAnimation();
    onBeforeChange();
    onChange(parameter.key, keepOrderedBoundsValid(ratio === "default" ? parameter.default : pointOnRange(parameter, ratio)));
  };

  const animateContrast = () => {
    stopAnimation();
    const start = params[parameter.key];
    const supportWidth = Number.isFinite(params.a) && Number.isFinite(params.b) ? Math.max(parameter.step, params.b - params.a) : 1;
    const sigma = Math.max(0.1, params.sigma ?? 1);
    let lowCandidate = pointOnRange(parameter, 0.08);
    let highCandidate = pointOnRange(parameter, 0.92);

    // Teaching contrasts are deliberately large, but keep both shapes visible on one set of axes.
    if (parameter.key === "mu") [lowCandidate, highCandidate] = [start - 4 * sigma, start + 4 * sigma];
    else if (parameter.key === "sigma") [lowCandidate, highCandidate] = [start * 0.3, start * 3];
    else if (parameter.key === "n") [lowCandidate, highCandidate] = [start * 0.35, Math.max(start * 3, start + 20)];
    else if (parameter.key === "lambda") [lowCandidate, highCandidate] = [start * 0.25, start * 4];
    else if (["v", "v1", "v2"].includes(parameter.key)) [lowCandidate, highCandidate] = [Math.max(1, start * 0.2), Math.max(40, start * 4)];
    else if (parameter.key === "r") [lowCandidate, highCandidate] = [Math.max(1, start * 0.4), Math.max(start * 3, start + 5)];
    else if (parameter.key === "a" && Number.isFinite(params.b)) [lowCandidate, highCandidate] = [start - 2 * supportWidth, params.b - parameter.step];
    else if (parameter.key === "b" && Number.isFinite(params.a)) [lowCandidate, highCandidate] = [params.a + parameter.step, start + 2 * supportWidth];

    const low = keepOrderedBoundsValid(clamp(lowCandidate, parameter.min, parameter.max));
    const high = keepOrderedBoundsValid(clamp(highCandidate, parameter.min, parameter.max));
    const target = Math.abs(start - low) > Math.abs(start - high) ? low : high;
    onBeforeChange();

    if (reducedMotion) {
      onChange(parameter.key, target);
      onAnimationChange?.(false);
      return;
    }

    const startedAt = performance.now();
    const duration = 1500;
    setAnimating(true);
    onAnimationChange?.(true);
    const tick = (now: number) => {
      const t = Math.min(1, (now - startedAt) / duration);
      // An emphatic ease makes the change easy to track without endlessly looping.
      const eased = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
      onChange(parameter.key, keepOrderedBoundsValid(start + (target - start) * eased));
      if (t < 1) frameRef.current = requestAnimationFrame(tick);
      else {
        frameRef.current = null;
        setAnimating(false);
        onAnimationChange?.(false);
      }
    };
    frameRef.current = requestAnimationFrame(tick);
  };

  return (
    <motion.div
      layout
      className="overflow-hidden rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50 via-white to-cyan-50 p-4 shadow-sm dark:border-indigo-900/80 dark:from-indigo-950/35 dark:via-slate-900 dark:to-cyan-950/25"
    >
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-lg shadow-indigo-500/25">
          <Zap size={18} fill="currentColor" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-black uppercase tracking-[.18em] text-indigo-600 dark:text-indigo-300">Movement lab</p>
          <p className="mt-1 text-xs leading-5 text-slate-600 dark:text-slate-300">Make one parameter move dramatically, then compare the old shape with the new one.</p>
        </div>
      </div>

      <label className="mt-4 block text-[10px] font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        Parameter to explore
        <select
          value={parameter.key}
          onChange={(event) => { stopAnimation(); setSelectedKey(event.target.value); }}
          className="mt-1.5 h-10 w-full min-w-0 rounded-xl border border-indigo-200 bg-white px-3 text-sm font-bold text-slate-700 dark:border-indigo-900 dark:bg-slate-950 dark:text-white"
        >
          {parameters.map((item) => <option value={item.key} key={item.key}>{item.label}</option>)}
        </select>
      </label>

      <div className="mt-3 grid grid-cols-3 gap-2" aria-label={`Quick values for ${parameter.label}`}>
        <button onClick={() => setQuickValue(0.08)} className="rounded-xl border border-slate-200 bg-white px-2 py-2 text-xs font-extrabold text-slate-600 transition hover:-translate-y-0.5 hover:border-blue-300 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">Low</button>
        <button onClick={() => setQuickValue("default")} className="rounded-xl border border-slate-200 bg-white px-2 py-2 text-xs font-extrabold text-slate-600 transition hover:-translate-y-0.5 hover:border-blue-300 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">Typical</button>
        <button onClick={() => setQuickValue(0.92)} className="rounded-xl border border-slate-200 bg-white px-2 py-2 text-xs font-extrabold text-slate-600 transition hover:-translate-y-0.5 hover:border-blue-300 hover:text-blue-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200">High</button>
      </div>

      <button
        onClick={animateContrast}
        disabled={animating}
        className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 px-3 text-sm font-black text-white shadow-lg shadow-blue-500/20 transition hover:-translate-y-0.5 hover:shadow-blue-500/30 disabled:cursor-wait disabled:opacity-80"
      >
        {animating ? <Gauge className="animate-pulse" size={17} /> : <Play size={16} fill="currentColor" />}
        {animating ? `Moving ${parameter.label}…` : "Animate a big contrast"}
      </button>
    </motion.div>
  );
}
