"use client";

import { useId } from "react";
import { Minus, Plus } from "lucide-react";

interface ParameterSliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
  description?: string;
  onInteractionStart?: () => void;
  onInteractionEnd?: () => void;
}

export function ParameterSlider({ label, value, min, max, step, onChange, description, onInteractionStart, onInteractionEnd }: ParameterSliderProps) {
  const sliderId = useId();
  const decimals = step < 1 ? Math.min(3, Math.ceil(-Math.log10(step))) : 0;
  const progress = ((value - min) / (max - min)) * 100;
  const update = (next: number) => onChange(Math.min(max, Math.max(min, Number(next.toFixed(decimals)))));
  return (
    <div className="soft-card p-4 transition hover:border-blue-200 hover:shadow-sm dark:hover:border-blue-800">
      <div className="mb-3 flex items-center justify-between gap-3">
        <label className="text-sm font-bold text-slate-700 dark:text-slate-200" htmlFor={sliderId}>{label}</label>
        <input aria-label={`${label} numeric value`} className="w-24 max-w-[45%] rounded-xl border border-blue-200 bg-white px-2.5 py-1.5 text-right text-sm font-black text-blue-700 shadow-sm dark:border-blue-900 dark:bg-slate-900 dark:text-blue-300" type="number" value={value} min={min} max={max} step={step} onFocus={onInteractionStart} onBlur={onInteractionEnd} onChange={event => update(Number(event.target.value))} />
      </div>
      {description && <p className="mb-3 break-words text-[11px] font-medium leading-5 text-slate-500 dark:text-slate-400">{description}</p>}
      <div className="flex items-center gap-3">
        <button className="rounded-xl border bg-white p-2 text-slate-500 transition hover:scale-110 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 active:scale-95 dark:bg-slate-900" onClick={() => { onInteractionStart?.(); update(value - step); onInteractionEnd?.(); }} aria-label={`Decrease ${label}`}><Minus size={14} /></button>
        <input id={sliderId} className="parameter-range h-3 min-w-0 flex-1 cursor-pointer appearance-none rounded-full transition-[filter] active:brightness-110" style={{ background: `linear-gradient(90deg,#2563eb 0%,#06b6d4 ${progress}%,#dbe5f1 ${progress}%,#dbe5f1 100%)` }} type="range" min={min} max={max} step={step} value={value} onPointerDown={onInteractionStart} onPointerUp={onInteractionEnd} onPointerCancel={onInteractionEnd} onBlur={onInteractionEnd} onKeyDown={event => { if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End"].includes(event.key)) onInteractionStart?.(); }} onKeyUp={onInteractionEnd} onChange={event => update(Number(event.target.value))} aria-valuemin={min} aria-valuemax={max} aria-valuenow={value} aria-valuetext={`${label}: ${value}`} />
        <button className="rounded-xl border bg-white p-2 text-slate-500 transition hover:scale-110 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-600 active:scale-95 dark:bg-slate-900" onClick={() => { onInteractionStart?.(); update(value + step); onInteractionEnd?.(); }} aria-label={`Increase ${label}`}><Plus size={14} /></button>
      </div>
      <div className="mt-2 flex justify-between text-[10px] font-bold text-slate-400"><span>{min}</span><span className="rounded-full bg-blue-50 px-2 py-0.5 text-blue-500 dark:bg-blue-950/50">step {step}</span><span>{max}</span></div>
    </div>
  );
}
