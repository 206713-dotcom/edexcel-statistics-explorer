"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  Atom, BarChart3, Beaker, BookOpenCheck, CheckCircle2, ChevronRight, Compass,
  FlaskConical, Home, Layers3, Menu, Moon, Search, Sigma, Sun, TestTube2, X,
} from "lucide-react";
import clsx from "clsx";
import { useExplorer } from "@/components/ExplorerProvider";
import { distributions } from "@/lib/distributions";

const homeItem = { href: "/", label: "Lab home", icon: Home };

const distributionItems = [
  ...distributions.filter(item => item.kind === "discrete").map(item => ({ href: `/discrete/${item.id}`, label: item.name, icon: BarChart3 })),
  { href: "/continuous/general-continuous", label: "General Continuous", icon: Beaker },
  ...distributions.filter(item => item.kind === "continuous").map(item => ({ href: `/continuous/${item.id}`, label: item.name, icon: Beaker })),
];

const toolItems = [
  { href: "/model-chooser", label: "Find a model", icon: Compass },
  { href: "/approximations", label: "Approximations", icon: Layers3 },
  { href: "/hypothesis-tests", label: "Hypothesis tests", icon: TestTube2 },
  { href: "/compare", label: "Compare", icon: Atom },
  { href: "/playground", label: "Playground", icon: FlaskConical },
  { href: "/formula-sheet", label: "Formula sheet", icon: Sigma },
  { href: "/progress", label: "Revision progress", icon: BookOpenCheck },
];

const searchItems = [
  homeItem,
  ...distributionItems,
  ...toolItems,
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { dark, toggleDark, completed } = useExplorer();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [hash, setHash] = useState("");

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(value => !value);
      }
      if (event.key === "Escape") { setSearchOpen(false); setMenuOpen(false); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const updateHash = () => setHash(window.location.hash);
    updateHash();
    window.addEventListener("hashchange", updateHash);
    return () => window.removeEventListener("hashchange", updateHash);
  }, [pathname]);

  useEffect(() => setMenuOpen(false), [pathname, hash]);

  const filtered = useMemo(() => searchItems.filter(item => item.label.toLowerCase().includes(query.toLowerCase())).slice(0, 9), [query]);
  const active = (href: string) => {
    const [path, anchor] = href.split("#");
    if (anchor) return pathname === path && hash === `#${anchor}`;
    return href === "/" ? pathname === "/" : pathname.startsWith(href);
  };

  return (
    <div className="min-h-screen">
      <a href="#main-content" className="fixed left-3 top-3 z-[100] -translate-y-20 rounded-lg bg-blue-600 px-4 py-2 font-bold text-white transition focus:translate-y-0">Skip to content</a>

      <aside className={clsx(
        "fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r bg-[#071a2f] text-white transition-transform duration-300 lg:translate-x-0",
        menuOpen ? "translate-x-0" : "-translate-x-full",
      )}>
        <div className="flex h-20 items-center gap-3 border-b border-white/10 px-5">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-emerald-400 shadow-lg shadow-blue-500/20"><Sigma size={24} /></div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[.18em] text-cyan-300">Edexcel FM</p>
            <p className="font-extrabold leading-tight">Distribution Lab</p>
          </div>
          <button className="ml-auto rounded-lg p-2 text-slate-300 hover:bg-white/10 lg:hidden" onClick={() => setMenuOpen(false)} aria-label="Close navigation"><X size={20} /></button>
        </div>

        <nav className="flex-1 overflow-y-auto p-3" aria-label="Main navigation">
          <Link href={homeItem.href} className={clsx(
            "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition",
            active(homeItem.href) ? "bg-blue-500 text-white shadow-lg shadow-blue-950/30" : "text-slate-300 hover:bg-white/10 hover:text-white",
          )}>
            <Home size={19} /><span>{homeItem.label}</span><ChevronRight className="ml-auto opacity-0 transition group-hover:opacity-100" size={16} />
          </Link>

          <p className="mb-2 mt-5 px-3 text-[10px] font-black uppercase tracking-[.2em] text-cyan-300/75">Distributions</p>
          <div className="space-y-1">
          {distributionItems.map(item => {
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className={clsx(
                "group flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold transition",
                active(item.href) ? "bg-blue-500 text-white shadow-lg shadow-blue-950/30" : "text-slate-300 hover:bg-white/10 hover:text-white",
              )}>
                <Icon size={17} /><span>{item.label}</span><ChevronRight className="ml-auto opacity-0 transition group-hover:opacity-100" size={14} />
              </Link>
            );
          })}
          </div>

          <p className="mb-2 mt-5 px-3 text-[10px] font-black uppercase tracking-[.2em] text-cyan-300/75">Tools & practice</p>
          <div className="space-y-1">
          {toolItems.map(item => {
            const Icon = item.icon;
            return (
              <Link key={item.href} href={item.href} className={clsx(
                "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition",
                active(item.href) ? "bg-blue-500 text-white shadow-lg shadow-blue-950/30" : "text-slate-300 hover:bg-white/10 hover:text-white",
              )}>
                <Icon size={18} /><span>{item.label}</span><ChevronRight className="ml-auto opacity-0 transition group-hover:opacity-100" size={15} />
              </Link>
            );
          })}
          </div>
        </nav>
        <div className="m-3 rounded-2xl border border-white/10 bg-white/5 p-4">
          <div className="mb-2 flex items-center justify-between text-xs font-bold"><span>Revision progress</span><span className="text-emerald-300">{completed.length}/11</span></div>
          <div className="h-2 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-blue-400 to-emerald-400 transition-all" style={{ width: `${Math.min(100, completed.length / 11 * 100)}%` }} /></div>
        </div>
      </aside>

      {menuOpen && <button className="fixed inset-0 z-40 bg-slate-950/60 lg:hidden" onClick={() => setMenuOpen(false)} aria-label="Close navigation overlay" />}

      <div className="lg:pl-72">
        <header className="sticky top-0 z-30 flex h-20 items-center gap-3 border-b bg-[#f4f8fc]/90 px-4 backdrop-blur-xl sm:px-7 dark:bg-[#061321]/90">
          <button className="icon-button lg:hidden" onClick={() => setMenuOpen(true)} aria-label="Open navigation"><Menu size={20} /></button>
          <button onClick={() => setSearchOpen(true)} className="flex h-11 min-w-0 flex-1 items-center gap-3 rounded-xl border bg-white px-3 text-left text-sm text-slate-500 shadow-sm transition hover:border-blue-300 sm:max-w-xl dark:bg-slate-900 dark:text-slate-400" aria-label="Search the explorer">
            <Search size={18} /><span className="truncate">Search distributions, tests and formulas…</span><kbd className="ml-auto hidden rounded-md border bg-slate-50 px-2 py-1 text-[10px] font-bold sm:block dark:bg-slate-800">⌘ K</kbd>
          </button>
          <div className="ml-auto hidden items-center gap-2 rounded-xl border bg-white px-3 py-2 text-xs font-bold text-slate-600 sm:flex dark:bg-slate-900 dark:text-slate-300"><CheckCircle2 size={16} className="text-emerald-500" />{completed.length} mastered</div>
          <button className="icon-button" onClick={toggleDark} aria-label={dark ? "Use light mode" : "Use dark mode"}>{dark ? <Sun size={19} /> : <Moon size={19} />}</button>
        </header>

        <main id="main-content" className="min-h-[calc(100vh-5rem)]">{children}</main>
        <footer className="border-t px-5 py-8 text-center text-sm text-slate-500 dark:text-slate-400">Built for Pearson Edexcel A Level Further Mathematics · Further Statistics 2</footer>
      </div>

      {searchOpen && (
        <div className="fixed inset-0 z-[80] flex items-start justify-center bg-slate-950/55 px-4 pt-[12vh] backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Search">
          <div className="card w-full max-w-2xl overflow-hidden shadow-2xl">
            <div className="flex items-center gap-3 border-b px-5"><Search className="text-blue-500" size={20} /><input autoFocus value={query} onChange={event => setQuery(event.target.value)} placeholder="Try ‘Poisson’ or ‘F-test’" className="h-16 flex-1 bg-transparent text-base outline-none" /><button onClick={() => setSearchOpen(false)} className="rounded-lg p-2 hover:bg-slate-100 dark:hover:bg-slate-800" aria-label="Close search"><X size={20} /></button></div>
            <div className="max-h-[55vh] overflow-y-auto p-2">
              {filtered.length ? filtered.map((item, index) => {
                const Icon = item.icon;
                return <button key={`${item.href}-${index}`} onClick={() => { router.push(item.href); setSearchOpen(false); setQuery(""); }} className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left font-semibold hover:bg-blue-50 hover:text-blue-700 dark:hover:bg-slate-800"><span className="rounded-lg bg-blue-100 p-2 text-blue-600 dark:bg-blue-950"><Icon size={18} /></span>{item.label}<ChevronRight className="ml-auto" size={17} /></button>;
              }) : <p className="p-8 text-center text-slate-500">No matching lab yet. Try a shorter search.</p>}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
