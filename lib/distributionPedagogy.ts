import type { Params } from "@/lib/distributions";

export interface DistributionPedagogy {
  xMeaning: string;
  question: string;
  memoryHook: string;
  parameterMeanings: Record<string, string>;
  support: (params: Params) => string;
  shape: (params: Params) => string;
}

export const distributionPedagogy: Record<string, DistributionPedagogy> = {
  "discrete-uniform": {
    xMeaning: "the equally likely integer selected by the experiment",
    question: "Which numbered outcome was selected?",
    memoryHook: "Equal bars across a finite run of integers.",
    parameterMeanings: { a: "The smallest possible integer outcome.", b: "The largest possible integer outcome; both endpoints count." },
    support: (p) => `Integers ${p.a} to ${p.b}, inclusive`,
    shape: (p) => `${p.b - p.a + 1} equal-height bars; widening the support lowers every bar.`,
  },
  binomial: {
    xMeaning: "the number of successes in a fixed set of independent trials",
    question: "How many successes occurred out of n attempts?",
    memoryHook: "Fixed n, two outcomes, constant p, independent trials.",
    parameterMeanings: { n: "The fixed number of trials; it sets the largest possible count.", p: "The success chance on every independent trial." },
    support: (p) => `Whole-number counts from 0 to ${p.n}`,
    shape: (p) => `Centred at np = ${(p.n * p.p).toFixed(2)}; ${Math.abs(p.p - 0.5) < 0.08 ? "close to symmetric" : p.p < 0.5 ? "longer right side" : "longer left side"}.`,
  },
  poisson: {
    xMeaning: "the number of independent events in one fixed interval",
    question: "How many events occur in this time, area, or volume?",
    memoryHook: "Count events at a constant average rate.",
    parameterMeanings: { lambda: "The expected event count in the chosen interval; it is also the variance." },
    support: () => "Whole-number counts 0, 1, 2, …",
    shape: (p) => p.lambda < 10 ? "Right-skewed; raising λ moves and widens the mass." : "More bell-shaped, centred and spread around λ.",
  },
  geometric: {
    xMeaning: "the trial number on which the first success occurs",
    question: "How long must we wait for the first success?",
    memoryHook: "Keep trying until the first success; counting starts at 1.",
    parameterMeanings: { p: "The success chance on each attempt; larger p shortens the wait." },
    support: () => "Trial numbers 1, 2, 3, …",
    shape: (p) => `Right-skewed with mean 1/p = ${(1 / p.p).toFixed(2)}; each step multiplies mass by ${(1 - p.p).toFixed(2)}.`,
  },
  "negative-binomial": {
    xMeaning: "the trial number on which the rth success occurs",
    question: "How many attempts are needed to reach r successes?",
    memoryHook: "A geometric wait extended from the first success to the rth.",
    parameterMeanings: { r: "The target number of successes before stopping.", p: "The success chance on every independent attempt." },
    support: (p) => `Trial numbers ${p.r}, ${p.r + 1}, ${p.r + 2}, …`,
    shape: (p) => `Right-skewed around r/p = ${(p.r / p.p).toFixed(2)}; lower p produces a much longer wait.`,
  },
  "continuous-uniform": {
    xMeaning: "a measurement anywhere inside one equally likely interval",
    question: "Where inside the interval did the measurement land?",
    memoryHook: "Probability is interval length divided by total length.",
    parameterMeanings: { a: "The left endpoint and smallest possible measurement.", b: "The right endpoint and largest possible measurement." },
    support: (p) => `Every real value from ${p.a} to ${p.b}`,
    shape: (p) => p.b > p.a ? `A flat rectangle of width ${(p.b - p.a).toFixed(2)} and height ${(1 / (p.b - p.a)).toFixed(3)}.` : "Set b above a to create a valid interval.",
  },
  normal: {
    xMeaning: "a continuous measurement created by many small independent effects",
    question: "How far is a measurement from its natural centre?",
    memoryHook: "μ moves the bell; σ stretches or compresses it.",
    parameterMeanings: { mu: "The centre, balance point, mean and median of the bell.", sigma: "The standard deviation; it controls horizontal spread, not location." },
    support: () => "All real values, −∞ to ∞",
    shape: (p) => `Symmetric bell centred at μ = ${p.mu}; about 95% lies within ${p.mu - 2 * p.sigma} to ${p.mu + 2 * p.sigma}.`,
  },
  "standard-normal": {
    xMeaning: "a z-score: signed distance from a mean in standard-deviation units",
    question: "How unusual is this value relative to its own scale?",
    memoryHook: "Standardise first, then every Normal problem uses the same curve.",
    parameterMeanings: {},
    support: () => "All real z-scores, −∞ to ∞",
    shape: () => "A fixed symmetric bell with mean 0, variance 1 and total area 1.",
  },
  "chi-squared": {
    xMeaning: "a sum of squared Standard Normal quantities",
    question: "Is the observed discrepancy or variance unusually large?",
    memoryHook: "Squares cannot be negative, so χ² lives to the right of zero.",
    parameterMeanings: { v: "Degrees of freedom: the number of independent pieces of information contributing." },
    support: () => "Positive real values, x > 0",
    shape: (p) => p.v < 20 ? "Right-skewed; more degrees of freedom move it right and reduce skew." : "Still positive but increasingly mound-shaped as v grows.",
  },
  t: {
    xMeaning: "a standardised sample-mean difference when σ is estimated",
    question: "How far is the sample result from the claimed mean, allowing for estimated uncertainty?",
    memoryHook: "Like Z, but with heavier tails because σ is unknown.",
    parameterMeanings: { v: "Degrees of freedom; for a one-sample mean this is usually n − 1." },
    support: () => "All real t-values, −∞ to ∞",
    shape: (p) => p.v < 15 ? "Symmetric with visibly heavy tails; extreme values get more probability than under Z." : "Symmetric and approaching the Standard Normal as v increases.",
  },
  f: {
    xMeaning: "a ratio of two independent variance estimates",
    question: "Are two spreads too different to be explained by sampling variation?",
    memoryHook: "Variance ratios are positive and the order matters.",
    parameterMeanings: { v1: "Degrees of freedom attached to the numerator variance.", v2: "Degrees of freedom attached to the denominator variance; it strongly controls the tail." },
    support: () => "Positive real ratios, x > 0",
    shape: (p) => p.v1 < 20 || p.v2 < 20 ? "Right-skewed with a long tail; larger degrees of freedom concentrate it near 1." : "Concentrated near 1, though still not symmetric.",
  },
};

export function getParameterMeaning(distributionId: string, parameterKey: string) {
  return distributionPedagogy[distributionId]?.parameterMeanings[parameterKey] ?? "Change this parameter and compare the centre, spread and tails.";
}
