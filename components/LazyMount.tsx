"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export function LazyMount({
  children,
  minHeight = 360,
  label = "Interactive learning tool",
}: {
  children: ReactNode;
  minHeight?: number;
  label?: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const element = host.current;
    if (!element || ready) return;
    if (!("IntersectionObserver" in window)) {
      setReady(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setReady(true);
          observer.disconnect();
        }
      },
      { rootMargin: "650px 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [ready]);

  return (
    <div ref={host} style={!ready ? { minHeight } : undefined}>
      {ready ? children : (
        <div
          role="status"
          aria-label={`Loading ${label}`}
          className="flex h-full min-h-[inherit] items-center justify-center rounded-[1.5rem] border border-dashed border-slate-200 bg-slate-50/60 text-sm font-bold text-slate-400 dark:border-slate-700 dark:bg-slate-900/30"
        >
          <span className="animate-pulse">Preparing {label.toLowerCase()}…</span>
        </div>
      )}
    </div>
  );
}
