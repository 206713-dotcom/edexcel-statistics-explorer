import Link from "next/link";
import { InlineMath } from "react-katex";
import { ArrowRight, BarChart3, Beaker, SlidersHorizontal } from "lucide-react";
import type { DistributionDefinition } from "@/lib/distributions";

export interface DirectoryModel {
  id: string;
  name: string;
  notation: string;
  when: string;
  example: string;
  parameterCount: number;
  kind: "discrete" | "continuous";
}

export function DistributionDirectory({ models }: { models: DirectoryModel[] }) {
  return (
    <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
      {models.map((model, index) => {
        const Icon = model.kind === "discrete" ? BarChart3 : Beaker;
        return <Link key={model.id} href={`/${model.kind}/${model.id}`} className="group card relative flex min-w-0 flex-col overflow-hidden p-5 transition duration-300 hover:-translate-y-1 hover:border-blue-300 hover:shadow-xl sm:p-6">
          <span className="absolute right-5 top-4 text-5xl font-black text-slate-100 transition group-hover:text-blue-100 dark:text-slate-800/70 dark:group-hover:text-blue-950">{String(index + 1).padStart(2, "0")}</span>
          <div className={`relative flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${model.kind === "discrete" ? "from-blue-600 to-cyan-500" : "from-emerald-500 to-teal-600"} text-white shadow-lg`}><Icon size={23} /></div>
          <div className="relative mt-6 min-w-0"><p className="text-[10px] font-black uppercase tracking-[.18em] text-slate-400">{model.kind} model</p><h2 className="mt-1 break-words text-xl font-black text-ink dark:text-white">{model.name}</h2><div className="mt-2 w-fit max-w-full overflow-x-auto rounded-lg bg-blue-50 px-2.5 py-1 text-sm font-bold text-blue-700 dark:bg-blue-950/50 dark:text-blue-200"><InlineMath math={model.notation} /></div></div>
          <p className="relative mt-4 flex-1 text-sm leading-6 text-slate-600 dark:text-slate-300">{model.when}</p>
          <div className="relative mt-5 rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-500 dark:bg-slate-800/60"><strong className="text-slate-700 dark:text-slate-200">Real situation:</strong> {model.example}</div>
          <div className="relative mt-5 flex items-center justify-between gap-3"><span className="flex items-center gap-1.5 text-xs font-bold text-slate-400"><SlidersHorizontal size={14} />{model.parameterCount ? `${model.parameterCount} adjustable parameter${model.parameterCount === 1 ? "" : "s"}` : "Fixed parameters"}</span><span className="flex shrink-0 items-center gap-1 text-sm font-black text-blue-600">Open lab<ArrowRight className="transition-transform group-hover:translate-x-1" size={16} /></span></div>
        </Link>;
      })}
    </div>
  );
}

export function toDirectoryModel(distribution: DistributionDefinition): DirectoryModel {
  return {
    id: distribution.id,
    name: distribution.name,
    notation: distribution.notation,
    when: distribution.when,
    example: distribution.example,
    parameterCount: distribution.parameters.length,
    kind: distribution.kind,
  };
}
