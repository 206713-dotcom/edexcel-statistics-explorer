"use client";

import { BlockMath } from "react-katex";
import { FunctionSquare } from "lucide-react";

export function FormulaBox({ title = "Formula card", formulas }: { title?: string; formulas: string[] }) {
  return (
    <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50 to-cyan-50 p-5 dark:border-blue-900 dark:from-blue-950/60 dark:to-cyan-950/30">
      <div className="mb-4 flex items-center gap-2 text-sm font-extrabold text-blue-800 dark:text-blue-200"><FunctionSquare size={18} />{title}</div>
      <div className="space-y-4 text-sm text-slate-800 dark:text-slate-100">
        {formulas.map((formula, index) => <BlockMath key={index} math={formula} />)}
      </div>
    </div>
  );
}
