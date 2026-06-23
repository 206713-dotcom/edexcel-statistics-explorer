import {
  clampProbability,
  inverseCdf,
  logCombination,
  logGamma,
  normalCdf,
  normalPdf,
  regularizedBeta,
  regularizedGammaP,
  regularizedGammaQ,
} from "@/lib/maths";

export type Params = Record<string, number>;
export type DistributionKind = "discrete" | "continuous";

export interface ParameterDefinition {
  key: string;
  label: string;
  min: number;
  max: number;
  step: number;
  default: number;
  integer?: boolean;
}

export interface QuizDefinition {
  question: (p: Params) => string;
  options: (p: Params) => string[];
  answer: number;
  explanation: string;
}

export interface DistributionDefinition {
  id: string;
  name: string;
  notation: string;
  kind: DistributionKind;
  when: string;
  example: string;
  parameters: ParameterDefinition[];
  value: (x: number, p: Params) => number;
  cdf: (x: number, p: Params) => number;
  mean: (p: Params) => number;
  variance: (p: Params) => number;
  domain: (p: Params) => [number, number];
  formula: string;
  cdfFormula?: string;
  mistakes: string[];
  quiz: QuizDefinition;
}

const floor = (x: number) => Math.floor(x + 1e-10);

export const binomialPmf = (k: number, n: number, p: number) => {
  if (!Number.isInteger(k) || k < 0 || k > n || p < 0 || p > 1) return 0;
  if (p === 0) return k === 0 ? 1 : 0;
  if (p === 1) return k === n ? 1 : 0;
  return Math.exp(logCombination(n, k) + k * Math.log(p) + (n - k) * Math.log1p(-p));
};

export function binomialCdf(x: number, n: number, p: number) {
  const k = Math.min(n, floor(x));
  if (k < 0) return 0;
  if (k >= n) return 1;
  let sum = 0;
  for (let i = 0; i <= k; i += 1) sum += binomialPmf(i, n, p);
  return clampProbability(sum);
}

export const poissonPmf = (k: number, lambda: number) =>
  !Number.isInteger(k) || k < 0 || lambda < 0
    ? 0
    : lambda === 0
      ? (k === 0 ? 1 : 0)
      : Math.exp(-lambda + k * Math.log(lambda) - logGamma(k + 1));

export const poissonCdf = (x: number, lambda: number) => {
  const k = floor(x);
  return k < 0 ? 0 : regularizedGammaQ(k + 1, lambda);
};

export const geometricPmf = (k: number, p: number) =>
  Number.isInteger(k) && k >= 1 && p > 0 && p <= 1 ? p * (1 - p) ** (k - 1) : 0;

export const geometricCdf = (x: number, p: number) =>
  x < 1 ? 0 : clampProbability(1 - (1 - p) ** floor(x));

export const negativeBinomialPmf = (k: number, r: number, p: number) =>
  Number.isInteger(k) && k >= r && Number.isInteger(r) && r >= 1 && p > 0 && p <= 1
    ? Math.exp(logCombination(k - 1, r - 1) + r * Math.log(p) + (k - r) * Math.log1p(-p))
    : 0;

export function negativeBinomialCdf(x: number, r: number, p: number) {
  const k = floor(x);
  if (k < r) return 0;
  return regularizedBeta(p, r, k - r + 1);
}

export const chiSquarePdf = (x: number, v: number) =>
  x <= 0 || v <= 0 ? 0 : Math.exp((v / 2 - 1) * Math.log(x) - x / 2 - (v / 2) * Math.log(2) - logGamma(v / 2));
export const chiSquareCdf = (x: number, v: number) => x <= 0 ? 0 : regularizedGammaP(v / 2, x / 2);

export const tPdf = (x: number, v: number) =>
  v <= 0 ? NaN : Math.exp(logGamma((v + 1) / 2) - logGamma(v / 2)) /
    Math.sqrt(v * Math.PI) * (1 + x * x / v) ** (-(v + 1) / 2);

export function tCdf(x: number, v: number) {
  if (v <= 0) return NaN;
  if (x === 0) return 0.5;
  const ib = regularizedBeta(v / (v + x * x), v / 2, 0.5);
  return x > 0 ? 1 - ib / 2 : ib / 2;
}

export const fPdf = (x: number, v1: number, v2: number) => {
  if (x <= 0 || v1 <= 0 || v2 <= 0) return 0;
  const logBeta = logGamma(v1 / 2) + logGamma(v2 / 2) - logGamma((v1 + v2) / 2);
  return Math.exp((v1 / 2) * Math.log(v1 / v2) + (v1 / 2 - 1) * Math.log(x) - ((v1 + v2) / 2) * Math.log(1 + v1 * x / v2) - logBeta);
};
export const fCdf = (x: number, v1: number, v2: number) =>
  x <= 0 ? 0 : regularizedBeta((v1 * x) / (v1 * x + v2), v1 / 2, v2 / 2);

const p = (key: string, label: string, min: number, max: number, step: number, value: number, integer = false): ParameterDefinition =>
  ({ key, label, min, max, step, default: value, integer });

const commonQuiz = (meanText: (params: Params) => string): QuizDefinition => ({
  question: (params) => `Which value is the mean for the current parameters?`,
  options: (params) => [meanText(params), "0", "The variance", "It cannot be found"],
  answer: 0,
  explanation: "The distribution formula gives this expectation directly; it is worth learning alongside the variance.",
});

export const distributions: DistributionDefinition[] = [
  {
    id: "discrete-uniform", name: "Discrete Uniform", notation: "X\\sim DU(a,b)", kind: "discrete",
    when: "Use when every integer from a to b is equally likely.", example: "A fair numbered spinner labelled from a to b.",
    parameters: [p("a", "Lower value a", -25, 50, 1, 1, true), p("b", "Upper value b", -10, 100, 1, 6, true)],
    value: (x, q) => Number.isInteger(x) && x >= q.a && x <= q.b ? 1 / (q.b - q.a + 1) : 0,
    cdf: (x, q) => x < q.a ? 0 : x >= q.b ? 1 : (floor(x) - q.a + 1) / (q.b - q.a + 1),
    mean: q => (q.a + q.b) / 2, variance: q => ((q.b - q.a + 1) ** 2 - 1) / 12,
    domain: q => [q.a, q.b], formula: "P(X=x)=\\frac{1}{b-a+1},\\quad x=a,\\ldots,b",
    mistakes: ["Forgetting both endpoints are included.", "Using the continuous-uniform variance formula."],
    quiz: commonQuiz(q => ((q.a + q.b) / 2).toFixed(2)),
  },
  {
    id: "binomial", name: "Binomial", notation: "X\\sim B(n,p)", kind: "discrete",
    when: "Use for a fixed number of independent trials, each with the same two-outcome success probability.",
    example: "The number of faulty chips in a sample of n when each is faulty with probability p.",
    parameters: [p("n", "Trials n", 1, 500, 1, 20, true), p("p", "Success probability p", 0.001, 0.999, 0.001, 0.35)],
    value: (x, q) => binomialPmf(x, q.n, q.p), cdf: (x, q) => binomialCdf(x, q.n, q.p),
    mean: q => q.n * q.p, variance: q => q.n * q.p * (1 - q.p), domain: q => [0, q.n],
    formula: "P(X=x)=\\binom{n}{x}p^x(1-p)^{n-x}",
    mistakes: ["Using the model when trials are not independent.", "Confusing P(X<x) with P(X\\le x); use x-1 for strict inequalities."],
    quiz: commonQuiz(q => (q.n * q.p).toFixed(2)),
  },
  {
    id: "poisson", name: "Poisson", notation: "X\\sim Po(\\lambda)", kind: "discrete",
    when: "Use for counts in a fixed interval when events occur independently at a constant average rate.",
    example: "The number of calls arriving at a helpdesk in ten minutes.",
    parameters: [p("lambda", "Rate λ", 0.05, 150, 0.05, 6)],
    value: (x, q) => poissonPmf(x, q.lambda), cdf: (x, q) => poissonCdf(x, q.lambda),
    mean: q => q.lambda, variance: q => q.lambda, domain: q => [0, Math.ceil(q.lambda + 5 * Math.sqrt(q.lambda))],
    formula: "P(X=x)=e^{-\\lambda}\\frac{\\lambda^x}{x!}",
    mistakes: ["Not scaling λ when the time or area interval changes.", "Forgetting that the Poisson mean and variance are both λ."],
    quiz: commonQuiz(q => q.lambda.toFixed(2)),
  },
  {
    id: "geometric", name: "Geometric", notation: "X\\sim Geo(p)", kind: "discrete",
    when: "Use for the trial number on which the first success occurs in repeated independent Bernoulli trials.",
    example: "How many attempts are needed before the first successful login?",
    parameters: [p("p", "Success probability p", 0.01, 0.99, 0.01, 0.3)],
    value: (x, q) => geometricPmf(x, q.p), cdf: (x, q) => geometricCdf(x, q.p),
    mean: q => 1 / q.p, variance: q => (1 - q.p) / q.p ** 2, domain: q => [1, Math.min(240, Math.ceil(Math.log(0.0005) / Math.log(1 - q.p)))],
    formula: "P(X=x)=p(1-p)^{x-1},\\quad x=1,2,\\ldots",
    mistakes: ["This explorer counts trials, so the support begins at 1—not 0.", "Not using the memoryless property when it simplifies a conditional probability."],
    quiz: commonQuiz(q => (1 / q.p).toFixed(2)),
  },
  {
    id: "negative-binomial", name: "Negative Binomial", notation: "X\\sim NB(r,p)", kind: "discrete",
    when: "Use for the trial number on which the rth success occurs.", example: "The number of shots needed to score r goals.",
    parameters: [p("r", "Required successes r", 1, 50, 1, 4, true), p("p", "Success probability p", 0.01, 0.99, 0.01, 0.4)],
    value: (x, q) => negativeBinomialPmf(x, q.r, q.p), cdf: (x, q) => negativeBinomialCdf(x, q.r, q.p),
    mean: q => q.r / q.p, variance: q => q.r * (1 - q.p) / q.p ** 2,
    domain: q => [q.r, Math.ceil(q.r / q.p + 5 * Math.sqrt(q.r * (1 - q.p) / q.p ** 2))],
    formula: "P(X=x)=\\binom{x-1}{r-1}p^r(1-p)^{x-r},\\quad x=r,r+1,\\ldots",
    mistakes: ["Using binomial coefficients n choose r instead of x−1 choose r−1.", "Mixing up the 'number of trials' and 'number of failures' conventions."],
    quiz: commonQuiz(q => (q.r / q.p).toFixed(2)),
  },
  {
    id: "continuous-uniform", name: "Continuous Uniform", notation: "X\\sim U(a,b)", kind: "continuous",
    when: "Use when every equal-length interval inside [a,b] is equally likely.", example: "A bus arrival time modelled anywhere in a 12-minute window.",
    parameters: [p("a", "Lower bound a", -50, 50, 0.5, 0), p("b", "Upper bound b", -40, 100, 0.5, 10)],
    value: (x, q) => x >= q.a && x <= q.b ? 1 / (q.b - q.a) : 0,
    cdf: (x, q) => x < q.a ? 0 : x > q.b ? 1 : (x - q.a) / (q.b - q.a),
    mean: q => (q.a + q.b) / 2, variance: q => (q.b - q.a) ** 2 / 12, domain: q => [q.a - 0.1 * (q.b - q.a), q.b + 0.1 * (q.b - q.a)],
    formula: "f(x)=\\begin{cases}\\frac1{b-a}&a\\le x\\le b\\\\0&\\text{otherwise}\\end{cases}", cdfFormula: "F(x)=\\frac{x-a}{b-a}\\quad(a\\le x\\le b)",
    mistakes: ["Treating P(X=x) as non-zero for a continuous variable.", "Forgetting to square (b−a) in the variance."],
    quiz: commonQuiz(q => ((q.a + q.b) / 2).toFixed(2)),
  },
  {
    id: "normal", name: "Normal", notation: "X\\sim N(\\mu,\\sigma^2)", kind: "continuous",
    when: "Use for symmetric, bell-shaped measurements produced by many small independent effects.", example: "Manufactured component lengths around a target setting.",
    parameters: [p("mu", "Mean μ", -1000, 1000, 1, 5), p("sigma", "Standard deviation σ", 0.1, 100, 0.1, 2)],
    value: (x, q) => normalPdf(x, q.mu, q.sigma), cdf: (x, q) => normalCdf(x, q.mu, q.sigma),
    mean: q => q.mu, variance: q => q.sigma ** 2, domain: q => [q.mu - 5 * q.sigma, q.mu + 5 * q.sigma],
    formula: "f(x)=\\frac1{\\sigma\\sqrt{2\\pi}}e^{-\\frac12((x-\\mu)/\\sigma)^2}", cdfFormula: "Z=\\frac{X-\\mu}{\\sigma}\\sim N(0,1)",
    mistakes: ["Reading N(μ,σ²) as though the second parameter were σ.", "Forgetting the continuity correction when using a Normal approximation to a discrete model."],
    quiz: commonQuiz(q => q.mu.toFixed(2)),
  },
  {
    id: "standard-normal", name: "Standard Normal", notation: "Z\\sim N(0,1)", kind: "continuous",
    when: "Use after standardising a Normal variable to read universal tail probabilities and critical values.", example: "Comparing an exam score with the cohort mean in standard-deviation units.",
    parameters: [], value: x => normalPdf(x), cdf: x => normalCdf(x), mean: () => 0, variance: () => 1, domain: () => [-4, 4],
    formula: "\\phi(z)=\\frac1{\\sqrt{2\\pi}}e^{-z^2/2}", cdfFormula: "z=\\frac{x-\\mu}{\\sigma}",
    mistakes: ["Standardising with variance rather than standard deviation.", "Forgetting that left-tail tables give Φ(z)."], quiz: commonQuiz(() => "0.00"),
  },
  {
    id: "chi-squared", name: "Chi-squared", notation: "X\\sim\\chi^2(v)", kind: "continuous",
    when: "Use for sums of squared standard Normals, goodness-of-fit, and inference about Normal variance.", example: "Testing whether observed category frequencies match a genetic model.",
    parameters: [p("v", "Degrees of freedom v", 1, 200, 1, 8, true)],
    value: (x, q) => chiSquarePdf(x, q.v), cdf: (x, q) => chiSquareCdf(x, q.v), mean: q => q.v, variance: q => 2 * q.v,
    domain: q => [0.001, q.v + 5 * Math.sqrt(2 * q.v)],
    formula: "f(x)=\\frac{x^{v/2-1}e^{-x/2}}{2^{v/2}\\Gamma(v/2)},\\quad x>0",
    mistakes: ["Using the number of categories as the degrees of freedom without subtracting constraints.", "Combining categories after calculating expected frequencies instead of before."], quiz: commonQuiz(q => q.v.toFixed(2)),
  },
  {
    id: "t", name: "Student’s t", notation: "T\\sim t(v)", kind: "continuous",
    when: "Use for inference about Normal means when the population variance is unknown and estimated from the sample.", example: "Testing the mean lifetime of bulbs from a small sample.",
    parameters: [p("v", "Degrees of freedom v", 1, 250, 1, 10, true)],
    value: (x, q) => tPdf(x, q.v), cdf: (x, q) => tCdf(x, q.v), mean: q => q.v > 1 ? 0 : NaN, variance: q => q.v > 2 ? q.v / (q.v - 2) : q.v > 1 ? Infinity : NaN,
    domain: () => [-8, 8], formula: "f(t)=\\frac{\\Gamma((v+1)/2)}{\\sqrt{v\\pi}\\,\\Gamma(v/2)}(1+t^2/v)^{-(v+1)/2}",
    mistakes: ["Using z critical values when σ is unknown and the sample is small.", "Using n rather than n−1 degrees of freedom for a one-sample test."], quiz: commonQuiz(() => "0.00 (when v > 1)"),
  },
  {
    id: "f", name: "F", notation: "X\\sim F(v_1,v_2)", kind: "continuous",
    when: "Use for ratios of independent variance estimates, especially to compare two Normal population variances.", example: "Comparing the consistency of fill volumes from two machines.",
    parameters: [p("v1", "Numerator df v₁", 1, 200, 1, 8, true), p("v2", "Denominator df v₂", 1, 200, 1, 12, true)],
    value: (x, q) => fPdf(x, q.v1, q.v2), cdf: (x, q) => fCdf(x, q.v1, q.v2), mean: q => q.v2 > 2 ? q.v2 / (q.v2 - 2) : Infinity,
    variance: q => q.v2 > 4 ? (2 * q.v2 ** 2 * (q.v1 + q.v2 - 2)) / (q.v1 * (q.v2 - 2) ** 2 * (q.v2 - 4)) : Infinity,
    domain: q => [0.001, Math.min(25, inverseCdf(x => fCdf(x, q.v1, q.v2), 0.999, 0, 250))],
    formula: "F=\\frac{S_1^2}{S_2^2}\\sim F(v_1,v_2)",
    mistakes: ["Changing the variance order without also swapping the degrees of freedom.", "Assuming an F distribution is symmetric."], quiz: commonQuiz(q => q.v2 > 2 ? (q.v2 / (q.v2 - 2)).toFixed(2) : "undefined"),
  },
];

export const getDistribution = (id: string) => distributions.find(item => item.id === id);
export const discreteDistributions = distributions.filter(item => item.kind === "discrete");
export const continuousDistributions = distributions.filter(item => item.kind === "continuous");

export function distributionInverseCdf(distribution: DistributionDefinition, probability: number, params: Params) {
  const [low, high] = distribution.domain(params);
  if (distribution.kind === "discrete") {
    for (let x = Math.floor(low); x <= Math.ceil(high * 3 + 20); x += 1) if (distribution.cdf(x, params) >= probability) return x;
    return Math.ceil(high);
  }
  return inverseCdf(x => distribution.cdf(x, params), probability, low, high);
}
