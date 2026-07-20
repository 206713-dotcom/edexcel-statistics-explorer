"use client";

import { useMemo, useState } from "react";
import { BlockMath } from "react-katex";
import { Check, Clipboard, Search } from "lucide-react";
import { FormulaConnectionsMap } from "@/components/FormulaConnectionsMap";

const sections = [
  { title: "Discrete distributions", formulas: [
    ["Binomial PMF", "P(X=x)=\\binom nxp^x(1-p)^{n-x},\\quad E(X)=np,\\quad Var(X)=np(1-p)"],
    ["Poisson PMF", "P(X=x)=e^{-\\lambda}\\frac{\\lambda^x}{x!},\\quad E(X)=Var(X)=\\lambda"],
    ["Geometric (trial count)", "P(X=x)=p(1-p)^{x-1},\\quad E(X)=\\frac1p,\\quad Var(X)=\\frac{1-p}{p^2}"],
    ["Negative binomial (trial count)", "P(X=x)=\\binom{x-1}{r-1}p^r(1-p)^{x-r},\\quad E(X)=\\frac rp,\\quad Var(X)=\\frac{r(1-p)}{p^2}"],
  ]},
  { title: "Continuous distributions", formulas: [
    ["Continuous expectation", "E(X)=\\int_{-\\infty}^{\\infty}xf(x)\\,dx,\\quad Var(X)=E(X^2)-[E(X)]^2"],
    ["Continuous uniform", "f(x)=\\frac1{b-a},\\quad E(X)=\\frac{a+b}{2},\\quad Var(X)=\\frac{(b-a)^2}{12}"],
    ["Normal density", "f(x)=\\frac1{\\sigma\\sqrt{2\\pi}}e^{-\\frac12((x-\\mu)/\\sigma)^2},\\qquad Z=\\frac{X-\\mu}{\\sigma}"],
    ["Chi-squared moments", "X\\sim\\chi^2(v):\\quad E(X)=v,\\quad Var(X)=2v"],
    ["t statistic", "t=\\frac{\\bar X-\\mu_0}{S/\\sqrt n}\\sim t(n-1)"],
    ["F statistic", "F=\\frac{S_1^2}{S_2^2}\\sim F(n_1-1,n_2-1)"],
  ]},
  { title: "Approximations & combinations", formulas: [
    ["Poisson approximation", "B(n,p)\\approx Po(np)\\quad\\text{for large }n\\text{ and small }p"],
    ["Normal approximation", "B(n,p)\\approx N(np,np(1-p))\\quad\\text{with a continuity correction}"],
    ["Linear Normal combination", "aX+bY\\sim N(a\\mu_X+b\\mu_Y,a^2\\sigma_X^2+b^2\\sigma_Y^2)\\quad(X\\perp Y)"],
    ["Poisson sum", "X+Y\\sim Po(\\lambda_X+\\lambda_Y)\\quad(X\\perp Y)"],
  ]},
  { title: "Probability generating functions", formulas: [
    ["Definition and moments", "G_X(s)=E(s^X),\\quad G'_X(1)=E(X),\\quad G''_X(1)=E[X(X-1)]"],
    ["Binomial PGF", "G_X(s)=(1-p+ps)^n"], ["Poisson PGF", "G_X(s)=e^{\\lambda(s-1)}"],
    ["Geometric PGF", "G_X(s)=\\frac{ps}{1-(1-p)s}"], ["Negative binomial PGF", "G_X(s)=\\left(\\frac{ps}{1-(1-p)s}\\right)^r"],
  ]},
  { title: "Hypothesis tests", formulas: [
    ["Goodness of fit", "X^2=\\sum\\frac{(O_i-E_i)^2}{E_i},\\quad v=k-1-(\\text{parameters estimated})"],
    ["Normal variance", "X^2=\\frac{(n-1)S^2}{\\sigma_0^2}\\sim\\chi^2(n-1)"],
    ["Pooled variance", "S_p^2=\\frac{(n_1-1)S_1^2+(n_2-1)S_2^2}{n_1+n_2-2}"],
    ["Two-sample pooled t", "t=\\frac{\\bar X-\\bar Y-(\\mu_X-\\mu_Y)_0}{S_p\\sqrt{1/n_1+1/n_2}}"],
    ["Correlation test", "t=\\frac{r\\sqrt{n-2}}{\\sqrt{1-r^2}}\\sim t(n-2)"],
  ]},
];

export function FormulaSheet() {
  const [query, setQuery] = useState("");
  const [copied, setCopied] = useState("");
  const filtered = useMemo(() => sections
    .map(section => ({ ...section, formulas: section.formulas.filter(([name]) => name.toLowerCase().includes(query.toLowerCase()) || section.title.toLowerCase().includes(query.toLowerCase())) }))
    .filter(section => section.formulas.length), [query]);

  return <div>
    <FormulaConnectionsMap />
    <label className="card mx-auto mb-8 flex h-13 max-w-xl items-center gap-3 px-4"><Search size={19} className="text-blue-500" /><input value={query} onChange={event => setQuery(event.target.value)} placeholder="Filter the formula sheet…" className="h-12 flex-1 bg-transparent text-sm outline-none" /></label>
    <div className="space-y-8">{filtered.map(section => <section key={section.title}><h2 className="mb-4 text-xl font-black text-ink dark:text-white">{section.title}</h2><div className="grid gap-4 lg:grid-cols-2">{section.formulas.map(([name, formula]) => <article key={name} className="card relative p-5"><div className="mb-3 flex items-center justify-between gap-3"><h3 className="text-sm font-extrabold text-blue-700 dark:text-blue-300">{name}</h3><button onClick={async () => { await navigator.clipboard.writeText(formula); setCopied(name); setTimeout(() => setCopied(""), 1200); }} className="icon-button !h-8 !w-8" aria-label={`Copy ${name} formula`}>{copied === name ? <Check size={14} /> : <Clipboard size={14} />}</button></div><div className="overflow-x-auto text-sm"><BlockMath math={formula} /></div></article>)}</div></section>)}{!filtered.length && <p className="py-16 text-center text-slate-500">No matching formulas. Try a distribution name.</p>}</div>
  </div>;
}
