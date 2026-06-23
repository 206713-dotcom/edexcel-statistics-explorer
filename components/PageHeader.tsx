import type { LucideIcon } from "lucide-react";

export function PageHeader({ eyebrow, title, description, icon: Icon, children }: { eyebrow: string; title: string; description: string; icon: LucideIcon; children?: React.ReactNode }) {
  return (
    <header className="relative overflow-hidden border-b bg-white px-5 py-12 sm:px-8 lg:py-16 dark:bg-slate-900">
      <div className="math-grid absolute inset-0 bg-grid opacity-70 [mask-image:linear-gradient(to_right,black,transparent)]" />
      <div className="absolute -right-20 -top-28 h-72 w-72 rounded-full bg-blue-400/15 blur-3xl" />
      <div className="relative mx-auto max-w-7xl">
        <div className="flex max-w-4xl items-start gap-4">
          <span className="hidden rounded-2xl bg-gradient-to-br from-blue-600 to-emerald-400 p-4 text-white shadow-glow sm:block"><Icon size={28} /></span>
          <div><p className="eyebrow">{eyebrow}</p><h1 className="page-title">{title}</h1><p className="mt-4 max-w-3xl text-base leading-7 text-slate-600 sm:text-lg dark:text-slate-300">{description}</p>{children && <div className="mt-6">{children}</div>}</div>
        </div>
      </div>
    </header>
  );
}
