import type { LucideIcon } from "lucide-react";

export function CalculatorPanel({ title, description, icon: Icon, children }: { title: string; description?: string; icon: LucideIcon; children: React.ReactNode }) {
  return (
    <section className="card min-w-0 p-5 sm:p-6">
      <div className="mb-5 flex min-w-0 items-start gap-3">
        <span className="shrink-0 rounded-xl bg-blue-100 p-2.5 text-blue-600 dark:bg-blue-950 dark:text-blue-300"><Icon size={21} /></span>
        <div className="min-w-0"><h2 className="break-words font-black text-ink dark:text-white">{title}</h2>{description && <p className="mt-1 break-words text-sm leading-6 text-slate-500 dark:text-slate-400">{description}</p>}</div>
      </div>
      {children}
    </section>
  );
}
