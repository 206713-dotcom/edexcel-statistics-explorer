import Link from "next/link";
import { ArrowRight, BarChart3, Beaker, CheckCircle2, ClipboardCheck, Compass, Factory, GraduationCap, Layers3, PhoneCall, Play, Search, Sparkles, TestTube2 } from "lucide-react";

const cards = [
  { href: "/model-chooser", label: "Find a model", subtitle: "Answer two questions and choose well", icon: Compass, tone: "from-violet-600 to-cyan-500", stat: "Decision lab" },
  { href: "/discrete", label: "Discrete", subtitle: "Bars, counts & exact models", icon: BarChart3, tone: "from-blue-600 to-cyan-500", stat: "5 labs" },
  { href: "/continuous", label: "Continuous", subtitle: "Densities, areas & tails", icon: Beaker, tone: "from-emerald-500 to-teal-600", stat: "7 labs" },
  { href: "/hypothesis-tests", label: "Hypothesis tests", subtitle: "Decision-making, unpacked", icon: TestTube2, tone: "from-violet-600 to-blue-600", stat: "10 tests" },
  { href: "/approximations", label: "Approximations", subtitle: "See limiting ideas come alive", icon: Layers3, tone: "from-cyan-500 to-blue-600", stat: "6 tools" },
  { href: "/exam-practice", label: "Exam mode", subtitle: "Hints, solutions & streaks", icon: ClipboardCheck, tone: "from-amber-500 to-rose-500", stat: "390 questions" },
];

const missions = [
  { href: "/discrete#binomial", label: "Quality control", model: "Binomial", description: "Estimate whether a production batch contains too many defective units.", icon: Factory, tone: "from-blue-500 to-cyan-400", number: "01" },
  { href: "/discrete#poisson", label: "Emergency call planning", model: "Poisson", description: "Model sudden call surges so a control room can plan its staffing level.", icon: PhoneCall, tone: "from-emerald-500 to-teal-400", number: "02" },
  { href: "/continuous#normal", label: "Exam score analysis", model: "Normal", description: "Find the proportion of students above a target score and explore changing spread.", icon: GraduationCap, tone: "from-violet-500 to-blue-500", number: "03" },
];

export default function HomePage() {
  return (
    <div>
      <section className="relative overflow-hidden border-b bg-white px-5 py-14 sm:px-8 lg:py-24 dark:bg-slate-900">
        <div className="math-grid absolute inset-0 bg-grid opacity-60 [mask-image:radial-gradient(ellipse_at_center,black,transparent_72%)]" />
        <div className="absolute left-[12%] top-20 h-48 w-48 animate-float rounded-full bg-blue-400/15 blur-3xl" /><div className="absolute right-[10%] top-12 h-56 w-56 animate-float rounded-full bg-emerald-400/15 blur-3xl [animation-delay:1.5s]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-[1.05fr_.95fr]">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1.5 text-xs font-extrabold text-blue-700 dark:border-blue-800 dark:bg-blue-950/50 dark:text-blue-200"><Sparkles size={14} />FS1 + Further Statistics 2 · visualised</div>
            <h1 className="max-w-4xl text-4xl font-black leading-[1.05] tracking-[-.04em] text-ink sm:text-5xl lg:text-7xl dark:text-white">Explore statistical distributions <span className="gradient-text">interactively.</span></h1>
            <p className="mt-6 max-w-2xl text-base leading-8 text-slate-600 sm:text-lg dark:text-slate-300">Build intuition by changing parameters, watching probabilities move, and connecting every formula to the graph it describes. It’s the Edexcel course—turned into a laboratory.</p>
            <div className="mt-8 flex flex-wrap gap-3"><Link href="/discrete" className="primary-button !px-5 !py-3"><Play size={17} fill="currentColor" />Start exploring</Link><Link href="/formula-sheet" className="secondary-button !px-5 !py-3">Open formula sheet<ArrowRight size={17} /></Link></div>
            <div className="mt-8 flex flex-wrap gap-5 text-xs font-bold text-slate-500 dark:text-slate-400"><span className="flex items-center gap-1.5"><CheckCircle2 className="text-emerald-500" size={16} />No sign-up</span><span className="flex items-center gap-1.5"><CheckCircle2 className="text-emerald-500" size={16} />Works offline after load</span><span className="flex items-center gap-1.5"><CheckCircle2 className="text-emerald-500" size={16} />Exam-focused</span></div>
          </div>
          <div className="relative mx-auto w-full max-w-xl">
            <div className="absolute -inset-5 rounded-[3rem] bg-gradient-to-r from-blue-400/25 to-emerald-400/20 blur-2xl" />
            <div className="card relative overflow-hidden p-6 sm:p-8">
              <div className="flex items-center justify-between"><div><p className="eyebrow">Live model</p><p className="mt-1 text-lg font-black">Normal distribution</p></div><div className="rounded-xl bg-blue-100 px-3 py-2 text-sm font-black text-blue-700 dark:bg-blue-950 dark:text-blue-200">μ = 5 · σ = 1.4</div></div>
              <div className="relative mt-8 h-48 overflow-hidden rounded-2xl bg-gradient-to-b from-blue-50 to-white dark:from-blue-950/40 dark:to-slate-900">
                <svg viewBox="0 0 500 190" className="h-full w-full" role="img" aria-label="Animated bell curve illustration"><defs><linearGradient id="heroArea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2563eb" stopOpacity=".4" /><stop offset="1" stopColor="#2563eb" stopOpacity=".02" /></linearGradient></defs><path d="M0 174 C90 174 128 168 165 138 C199 109 208 20 250 20 C292 20 302 109 336 138 C372 168 411 174 500 174 L500 190 L0 190 Z" fill="url(#heroArea)" /><path d="M0 174 C90 174 128 168 165 138 C199 109 208 20 250 20 C292 20 302 109 336 138 C372 168 411 174 500 174" fill="none" stroke="#2563eb" strokeWidth="5" strokeLinecap="round" /><path d="M250 20 V175" stroke="#16c79a" strokeWidth="2" strokeDasharray="6 6" /></svg>
              </div>
              <div className="mt-5 grid grid-cols-3 gap-3">{[["P(X ≤ 6)", "0.7625"], ["E(X)", "5.000"], ["Var(X)", "1.960"]].map(([label, value]) => <div key={label} className="soft-card p-3 text-center"><p className="text-[10px] font-bold text-slate-400">{label}</p><p className="mt-1 text-sm font-black text-blue-700 dark:text-blue-300">{value}</p></div>)}</div>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-14 sm:px-8 lg:py-20">
        <div className="mb-8 max-w-2xl"><p className="eyebrow">Choose a bench</p><h2 className="mt-2 text-3xl font-black tracking-tight text-ink dark:text-white">Everything in one connected lab</h2><p className="mt-3 leading-7 text-slate-600 dark:text-slate-300">Jump straight to a topic, or work through the course in order.</p></div>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{cards.map(card => { const Icon = card.icon; return <Link key={card.href} href={card.href} className="group card relative overflow-hidden p-5 transition duration-300 hover:-translate-y-1 hover:border-blue-200"><div className={`mb-8 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${card.tone} text-white shadow-lg`}><Icon size={23} /></div><span className="absolute right-4 top-4 rounded-full bg-slate-100 px-2 py-1 text-[10px] font-extrabold text-slate-500 dark:bg-slate-800">{card.stat}</span><h3 className="font-black text-ink dark:text-white">{card.label}</h3><p className="mt-1 text-sm leading-6 text-slate-500">{card.subtitle}</p><ArrowRight className="mt-5 text-blue-500 transition-transform group-hover:translate-x-1" size={18} /></Link>; })}</div>
      </section>

      <section className="relative overflow-hidden bg-[#071a2f] px-5 py-16 text-white sm:px-8 lg:py-20">
        <div className="math-grid absolute inset-0 bg-grid opacity-20 [mask-image:linear-gradient(to_bottom,black,transparent)]" />
        <div className="absolute -left-24 top-10 h-64 w-64 rounded-full bg-blue-500/20 blur-3xl" /><div className="absolute -right-24 bottom-0 h-72 w-72 rounded-full bg-emerald-500/15 blur-3xl" />
        <div className="relative mx-auto max-w-7xl">
          <div className="mb-9 flex flex-wrap items-end justify-between gap-5"><div><p className="text-xs font-black uppercase tracking-[.22em] text-emerald-300">Statistics in the wild</p><h2 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Take on a real modelling mission</h2><p className="mt-3 max-w-2xl leading-7 text-slate-300">Load realistic data assumptions, answer the operational question, then stress-test the model by changing its parameters.</p></div><span className="rounded-full border border-white/15 bg-white/5 px-4 py-2 text-xs font-bold text-slate-300">No spreadsheets required</span></div>
          <div className="grid gap-4 lg:grid-cols-3">{missions.map(mission => { const Icon = mission.icon; return <Link key={mission.href} href={mission.href} className="group relative overflow-hidden rounded-[1.6rem] border border-white/10 bg-white/[.06] p-5 backdrop-blur transition duration-300 hover:-translate-y-1 hover:border-white/25 hover:bg-white/[.1]"><span className="absolute right-5 top-4 text-5xl font-black text-white/[.05]">{mission.number}</span><div className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br ${mission.tone} shadow-lg`}><Icon size={23} /></div><div className="mt-6 flex items-center gap-2"><span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-black uppercase tracking-wider text-cyan-200">{mission.model}</span><span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Live scenario</span></div><h3 className="mt-3 text-lg font-black">{mission.label}</h3><p className="mt-2 text-sm leading-6 text-slate-300">{mission.description}</p><span className="mt-5 inline-flex items-center gap-2 text-sm font-extrabold text-cyan-300">Launch mission <ArrowRight className="transition-transform group-hover:translate-x-1" size={16} /></span></Link>; })}</div>
        </div>
      </section>

      <section className="border-y bg-white px-5 py-14 sm:px-8 dark:bg-slate-900"><div className="mx-auto max-w-7xl"><div className="mb-8 text-center"><p className="eyebrow">A simple rhythm</p><h2 className="mt-2 text-3xl font-black text-ink dark:text-white">Learn → interact → prove it</h2></div><div className="grid gap-5 md:grid-cols-3">{[[Search, "1. Find a model", "Use global search or follow the course paths. Every lab begins with when and why."], [BarChart3, "2. Move the maths", "Adjust a parameter, shade a probability and watch the formula, graph, mean and variance agree."], [ClipboardCheck, "3. Test yourself", "Take a quick check, mark the lab mastered, then build an exam streak with generated questions."]].map(([Icon, title, text]) => { const C = Icon as typeof Search; return <div key={title as string} className="soft-card p-6"><C className="text-blue-600" size={24} /><h3 className="mt-5 font-black">{title as string}</h3><p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">{text as string}</p></div>; })}</div></div></section>
    </div>
  );
}
