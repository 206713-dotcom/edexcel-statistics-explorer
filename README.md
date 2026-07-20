# Edexcel Further Maths Statistics Distributions Explorer

An interactive, responsive revision laboratory covering statistical distributions and distribution-related ideas through Pearson Edexcel A Level Further Mathematics Further Statistics 2.

## What is included

- Interactive PMF/PDF and CDF labs for discrete uniform, Binomial, Poisson, geometric, negative binomial, continuous uniform, Normal, standard Normal, chi-squared, Student's t and F distributions
- A custom continuous PDF explorer with numerical integration
- Probability shading, live moments, graph zoom/pan controls, formula cards, quizzes, exam pitfalls and copyable results
- Poisson and Normal approximations to Binomial, a CLT simulator, independent Normal combinations, Poisson sums and PGFs
- Ten hypothesis-test calculators with test statistics, degrees of freedom, p-values and contextual conclusions
- Generated exam questions at three difficulties with progressive hints, worked solutions, score and streak tracking
- A distribution decision lab, a hypothesis-test decision tree and a connected formula map
- Five-step guided lessons, Edexcel-style mark points and a local mistake detector for every distribution
- Exam self-marking with marks earned/lost, targeted feedback and recommended next revision links
- Distribution comparison, parameter playground, formula sheet, global search, dark mode, favourites and a revision checklist
- Deferred rendering for graph-heavy modules so long distribution pages load smoothly
- Stable TypeScript implementations of the main PMFs, PDFs, CDFs and inverse CDF helpers, with unit tests

## Run locally

Requirements: Node.js 20.9 or later and npm.

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Verify

```bash
npm test
npm run build
```

## Project structure

- `app/` — Next.js App Router pages and global styles
- `components/` — reusable labs, charts, calculators and navigation
- `lib/distributions.ts` — curriculum distribution definitions and probability functions
- `lib/maths.ts` — numerical methods: log-gamma, incomplete gamma/beta, Normal functions, integration and inverse CDF
- `lib/maths.test.ts` — probability-function unit tests

## Mathematical conventions

`Geo(p)` is the number of trials up to and including the first success, so its support begins at 1. `NB(r,p)` is the trial number of the rth success. The interface labels these conventions explicitly because some textbooks instead count failures.

All work runs locally in the browser. Favourites, progress, theme, score and streak are stored in `localStorage`; no API key or paid service is needed.
