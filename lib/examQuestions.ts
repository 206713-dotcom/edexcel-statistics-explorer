import {
  binomialCdf,
  binomialPmf,
  chiSquareCdf,
  fCdf,
  geometricCdf,
  negativeBinomialCdf,
  negativeBinomialPmf,
  poissonCdf,
  poissonPmf,
  tCdf,
} from "@/lib/distributions";
import { inverseNormalCdf, normalCdf } from "@/lib/maths";

export type Difficulty = "easy" | "medium" | "hard";

export interface GeneratedQuestion {
  id: string;
  difficulty: Difficulty;
  topic: string;
  marks: number;
  prompt: string;
  answer: number;
  tolerance: number;
  answerDigits: number;
  answerLabel: string;
  hints: string[];
  solution: string[];
}

type QuestionDraft = Omit<GeneratedQuestion, "id" | "difficulty">;
type QuestionFactory = (variant: number) => QuestionDraft;

const VARIANTS_PER_TEMPLATE = 10;
const probabilityTolerance = 0.00006;
const statisticTolerance = 0.0006;

const probabilities = [0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.55, 0.6];
const geometricProbabilities = [0.1, 0.125, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8];
const contexts = [
  "components are faulty",
  "customers choose express delivery",
  "seeds germinate",
  "patients respond to treatment",
  "packets are damaged",
  "survey respondents agree",
  "machines require attention",
  "students answer correctly",
  "batteries pass inspection",
  "bookings are cancelled",
];

const easyFactories: QuestionFactory[] = [
  (i) => {
    const n = 12 + 3 * i;
    const p = probabilities[i];
    const answer = n * p;
    return {
      topic: "Binomial mean",
      marks: 2,
      prompt: `In a random sample of ${n} independent trials, ${contexts[i]} with probability ${p}. Let X be the number of successes.\nFind E(X).`,
      answer,
      tolerance: 0.001,
      answerDigits: 3,
      answerLabel: "Expected number",
      hints: ["Model the count using X ~ B(n,p).", "For a Binomial variable, E(X)=np."],
      solution: [`X\\sim B(${n},${p})`, `E(X)=np=${n}\\times${p}=${answer.toFixed(3)}`],
    };
  },
  (i) => {
    const n = 15 + 2 * i;
    const p = probabilities[9 - i];
    const answer = n * p * (1 - p);
    return {
      topic: "Binomial variance",
      marks: 2,
      prompt: `A Binomial random variable Y has parameters n=${n} and p=${p}.\nFind Var(Y).`,
      answer,
      tolerance: 0.001,
      answerDigits: 3,
      answerLabel: "Variance",
      hints: ["Use Var(Y)=np(1-p).", `Here, 1-p=${(1 - p).toFixed(2)}.`],
      solution: [`\\operatorname{Var}(Y)=np(1-p)`, `=${n}\\times${p}\\times${(1 - p).toFixed(2)}=${answer.toFixed(3)}`],
    };
  },
  (i) => {
    const rate = 2 + i;
    const duration = 15 * (i + 2);
    const answer = rate * duration / 15;
    return {
      topic: "Poisson rate",
      marks: 2,
      prompt: `Calls reach a help desk according to a Poisson process at a mean rate of ${rate} every 15 minutes.\nFind the expected number of calls in ${duration} minutes.`,
      answer,
      tolerance: 0.001,
      answerDigits: 2,
      answerLabel: "Expected calls",
      hints: ["Poisson means scale in direct proportion to time.", `There are ${duration / 15} blocks of 15 minutes.`],
      solution: [`\\lambda=${rate}\\times\\frac{${duration}}{15}`, `E(X)=\\lambda=${answer.toFixed(2)}`],
    };
  },
  (i) => {
    const p = geometricProbabilities[i];
    const answer = 1 / p;
    return {
      topic: "Geometric mean",
      marks: 2,
      prompt: `Independent attempts are made until the first success. The probability of success on each attempt is ${p}.\nFind the expected number of attempts.`,
      answer,
      tolerance: 0.001,
      answerDigits: 3,
      answerLabel: "Expected attempts",
      hints: ["The trial number of the first success is Geometric.", "For X ~ Geo(p), E(X)=1/p."],
      solution: [`X\\sim Geo(${p})`, `E(X)=\\frac1p=\\frac1{${p}}=${answer.toFixed(3)}`],
    };
  },
  (i) => {
    const p = geometricProbabilities[9 - i];
    const answer = (1 - p) / (p * p);
    return {
      topic: "Geometric variance",
      marks: 3,
      prompt: `Let X be the trial on which the first success occurs, where each independent trial succeeds with probability ${p}.\nFind Var(X).`,
      answer,
      tolerance: 0.001,
      answerDigits: 3,
      answerLabel: "Variance",
      hints: ["Use the Geometric model with support 1,2,3,...", "Var(X)=(1-p)/p²."],
      solution: [`\\operatorname{Var}(X)=\\frac{1-p}{p^2}`, `=\\frac{${(1 - p).toFixed(3)}}{(${p})^2}=${answer.toFixed(3)}`],
    };
  },
  (i) => {
    const r = 2 + (i % 5);
    const p = geometricProbabilities[i];
    const answer = r / p;
    return {
      topic: "Negative Binomial mean",
      marks: 2,
      prompt: `A player repeats independent attempts, each with success probability ${p}, until ${r} successes have occurred. Let T be the total number of attempts.\nFind E(T).`,
      answer,
      tolerance: 0.001,
      answerDigits: 3,
      answerLabel: "Expected attempts",
      hints: ["T has a Negative Binomial distribution.", "For the number of trials to r successes, E(T)=r/p."],
      solution: [`T\\sim NB(${r},${p})`, `E(T)=\\frac rp=\\frac{${r}}{${p}}=${answer.toFixed(3)}`],
    };
  },
  (i) => {
    const a = -5 + i;
    const b = a + 8 + i;
    const answer = (a + b) / 2;
    return {
      topic: "Continuous Uniform mean",
      marks: 2,
      prompt: `The random variable X is uniformly distributed on [${a}, ${b}].\nFind E(X).`,
      answer,
      tolerance: 0.001,
      answerDigits: 2,
      answerLabel: "Mean",
      hints: ["The density is symmetric about the midpoint.", "For U(a,b), E(X)=(a+b)/2."],
      solution: [`X\\sim U(${a},${b})`, `E(X)=\\frac{a+b}{2}=\\frac{${a}+${b}}2=${answer.toFixed(2)}`],
    };
  },
  (i) => {
    const a = i;
    const b = a + 6 + i;
    const answer = (b - a) ** 2 / 12;
    return {
      topic: "Continuous Uniform variance",
      marks: 2,
      prompt: `The waiting time W minutes is modelled by U(${a}, ${b}).\nFind Var(W).`,
      answer,
      tolerance: 0.001,
      answerDigits: 3,
      answerLabel: "Variance",
      hints: ["Uniform variance depends on the interval width.", "Use Var(W)=(b-a)²/12."],
      solution: [`\\operatorname{Var}(W)=\\frac{(b-a)^2}{12}`, `=\\frac{(${b}-${a})^2}{12}=${answer.toFixed(3)}`],
    };
  },
  (i) => {
    const mu = 40 + 6 * i;
    const sigma = 3 + (i % 5);
    const x = mu + (i - 4) * sigma / 2;
    const answer = (x - mu) / sigma;
    return {
      topic: "Normal standardisation",
      marks: 2,
      prompt: `X ~ N(${mu}, ${sigma ** 2}). Convert X=${x} to the corresponding standard Normal z-score.`,
      answer,
      tolerance: 0.001,
      answerDigits: 3,
      answerLabel: "z-score",
      hints: ["The second parameter is variance, so the standard deviation is its square root.", "Use z=(x-μ)/σ."],
      solution: [`Z=\\frac{X-\\mu}{\\sigma}`, `z=\\frac{${x}-${mu}}{${sigma}}=${answer.toFixed(3)}`],
    };
  },
  (i) => {
    const lambda1 = 1.5 + 0.5 * i;
    const lambda2 = 3 + i;
    const answer = lambda1 + lambda2;
    return {
      topic: "Sum of Poisson variables",
      marks: 2,
      prompt: `X ~ Po(${lambda1}) and Y ~ Po(${lambda2}) are independent.\nFind Var(X+Y).`,
      answer,
      tolerance: 0.001,
      answerDigits: 2,
      answerLabel: "Variance",
      hints: ["Independent Poisson rates add.", "A Poisson variable has variance equal to its mean."],
      solution: [`X+Y\\sim Po(${lambda1}+${lambda2})`, `\\operatorname{Var}(X+Y)=${answer.toFixed(2)}`],
    };
  },
];

const mediumFactories: QuestionFactory[] = [
  (i) => {
    const n = 12 + 2 * i;
    const p = probabilities[i];
    const k = 2 + (i % 6);
    const answer = binomialPmf(k, n, p);
    return {
      topic: "Binomial exact probability",
      marks: 3,
      prompt: `For a ${n}-question multiple-choice test, a candidate answers each question correctly and independently with probability ${p}.\nFind the probability of exactly ${k} correct answers. Give your answer to 4 decimal places.`,
      answer,
      tolerance: probabilityTolerance,
      answerDigits: 4,
      answerLabel: `P(X = ${k})`,
      hints: ["Use a Binomial model.", "For exactly k successes, use the PMF rather than the CDF."],
      solution: [`X\\sim B(${n},${p})`, `P(X=${k})=\\binom{${n}}{${k}}(${p})^{${k}}(${(1 - p).toFixed(2)})^{${n - k}}`, `P(X=${k})=${answer.toFixed(4)}`],
    };
  },
  (i) => {
    const n = 15 + 2 * i;
    const p = probabilities[9 - i];
    const k = 3 + (i % 7);
    const answer = binomialCdf(k, n, p);
    return {
      topic: "Binomial cumulative probability",
      marks: 4,
      prompt: `A batch contains ${n} items. Each item independently fails inspection with probability ${p}.\nFind the probability that at most ${k} items fail. Give your answer to 4 decimal places.`,
      answer,
      tolerance: probabilityTolerance,
      answerDigits: 4,
      answerLabel: `P(X ≤ ${k})`,
      hints: ["‘At most’ includes the endpoint.", "Calculate P(X≤k) using the Binomial CDF."],
      solution: [`X\\sim B(${n},${p})`, `P(X\\le ${k})=\\sum_{x=0}^{${k}}\\binom{${n}}x(${p})^x(${(1 - p).toFixed(2)})^{${n}-x}`, `P(X\\le ${k})=${answer.toFixed(4)}`],
    };
  },
  (i) => {
    const n = 18 + 2 * i;
    const p = probabilities[i];
    const k = 4 + (i % 6);
    const answer = 1 - binomialCdf(k - 1, n, p);
    return {
      topic: "Binomial upper tail",
      marks: 4,
      prompt: `The number X of customers choosing an upgrade is modelled by B(${n}, ${p}).\nFind P(X ≥ ${k}), giving your answer to 4 decimal places.`,
      answer,
      tolerance: probabilityTolerance,
      answerDigits: 4,
      answerLabel: `P(X ≥ ${k})`,
      hints: ["Use the complement of X≤k-1.", `Calculate 1-P(X≤${k - 1}).`],
      solution: [`P(X\\ge ${k})=1-P(X\\le ${k - 1})`, `P(X\\ge ${k})=${answer.toFixed(4)}`],
    };
  },
  (i) => {
    const lambda = 2 + 0.8 * i;
    const k = 1 + (i % 7);
    const answer = poissonPmf(k, lambda);
    return {
      topic: "Poisson exact probability",
      marks: 3,
      prompt: `The number of faults per metre of cable is modelled by Po(${lambda.toFixed(1)}).\nFind the probability of exactly ${k} fault${k === 1 ? "" : "s"} in one metre. Give your answer to 4 decimal places.`,
      answer,
      tolerance: probabilityTolerance,
      answerDigits: 4,
      answerLabel: `P(X = ${k})`,
      hints: ["Use the Poisson PMF.", "Substitute k and λ into e^{-λ}λ^k/k!."],
      solution: [`P(X=${k})=e^{-${lambda.toFixed(1)}}\\frac{${lambda.toFixed(1)}^{${k}}}{${k}!}`, `P(X=${k})=${answer.toFixed(4)}`],
    };
  },
  (i) => {
    const rate = 2 + (i % 6);
    const duration = 20 + 10 * i;
    const lambda = rate * duration / 20;
    const k = 3 + (i % 7);
    const answer = 1 - poissonCdf(k - 1, lambda);
    return {
      topic: "Poisson process",
      marks: 4,
      prompt: `Messages arrive according to a Poisson process at a mean rate of ${rate} every 20 minutes.\nFind the probability of at least ${k} messages in ${duration} minutes. Give your answer to 4 decimal places.`,
      answer,
      tolerance: probabilityTolerance,
      answerDigits: 4,
      answerLabel: `P(X ≥ ${k})`,
      hints: ["Scale the Poisson mean to the requested time.", "Then use 1-P(X≤k-1)."],
      solution: [`\\lambda=${rate}\\times\\frac{${duration}}{20}=${lambda.toFixed(3)}`, `P(X\\ge${k})=1-P(X\\le${k - 1})`, `P(X\\ge${k})=${answer.toFixed(4)}`],
    };
  },
  (i) => {
    const p = geometricProbabilities[i];
    const k = 2 + i;
    const answer = (1 - p) ** k;
    return {
      topic: "Geometric tail",
      marks: 3,
      prompt: `A machine starts successfully on each independent attempt with probability ${p}. Let X be the attempt on which it first starts.\nFind P(X>${k}). Give your answer to 4 decimal places.`,
      answer,
      tolerance: probabilityTolerance,
      answerDigits: 4,
      answerLabel: `P(X > ${k})`,
      hints: [`X>${k} means the first ${k} attempts all fail.`, "Each failure has probability 1-p."],
      solution: [`P(X>${k})=(1-p)^{${k}}`, `=(${(1 - p).toFixed(3)})^{${k}}=${answer.toFixed(4)}`],
    };
  },
  (i) => {
    const p = geometricProbabilities[9 - i];
    const lower = 2 + (i % 3);
    const upper = lower + 3 + (i % 4);
    const answer = geometricCdf(upper, p) - geometricCdf(lower - 1, p);
    return {
      topic: "Geometric interval",
      marks: 4,
      prompt: `X ~ Geo(${p}), where X is the trial number of the first success.\nFind P(${lower} ≤ X ≤ ${upper}), giving your answer to 4 decimal places.`,
      answer,
      tolerance: probabilityTolerance,
      answerDigits: 4,
      answerLabel: "Probability",
      hints: ["The interval includes both endpoints.", "Use F(upper)-F(lower-1)."],
      solution: [`P(${lower}\\le X\\le${upper})=F(${upper})-F(${lower - 1})`, `=${answer.toFixed(4)}`],
    };
  },
  (i) => {
    const r = 2 + (i % 4);
    const p = probabilities[i];
    const k = r + 2 + (i % 5);
    const answer = negativeBinomialPmf(k, r, p);
    return {
      topic: "Negative Binomial probability",
      marks: 4,
      prompt: `Independent trials have success probability ${p}. Let T be the total number of trials needed to obtain ${r} successes.\nFind P(T=${k}), giving your answer to 4 decimal places.`,
      answer,
      tolerance: probabilityTolerance,
      answerDigits: 4,
      answerLabel: `P(T = ${k})`,
      hints: ["The final trial must be a success.", "Choose positions for r-1 successes among the first k-1 trials."],
      solution: [`P(T=${k})=\\binom{${k - 1}}{${r - 1}}(${p})^{${r}}(${(1 - p).toFixed(2)})^{${k - r}}`, `P(T=${k})=${answer.toFixed(4)}`],
    };
  },
  (i) => {
    const a = i - 3;
    const b = a + 12 + i;
    const lower = a + 2 + (i % 3);
    const upper = b - 2 - (i % 2);
    const answer = (upper - lower) / (b - a);
    return {
      topic: "Continuous Uniform probability",
      marks: 3,
      prompt: `X ~ U(${a}, ${b}).\nFind P(${lower}<X<${upper}), giving your answer to 4 decimal places.`,
      answer,
      tolerance: probabilityTolerance,
      answerDigits: 4,
      answerLabel: "Probability",
      hints: ["For a continuous Uniform variable, probability is a ratio of lengths.", "Divide the selected interval length by the total interval length."],
      solution: [`P(${lower}<X<${upper})=\\frac{${upper}-${lower}}{${b}-${a}}`, `=${answer.toFixed(4)}`],
    };
  },
  (i) => {
    const mu = 50 + 5 * i;
    const sigma = 4 + (i % 5);
    const lower = mu - sigma * (1 + (i % 2) / 2);
    const upper = mu + sigma * (0.5 + (i % 3) / 2);
    const answer = normalCdf(upper, mu, sigma) - normalCdf(lower, mu, sigma);
    return {
      topic: "Normal interval",
      marks: 5,
      prompt: `The mass X grams of a product is modelled by N(${mu}, ${sigma ** 2}).\nFind P(${lower}<X<${upper}), giving your answer to 4 decimal places.`,
      answer,
      tolerance: probabilityTolerance,
      answerDigits: 4,
      answerLabel: "Probability",
      hints: ["The second Normal parameter is variance.", "Standardise both boundaries and subtract the CDF values."],
      solution: [`z_1=\\frac{${lower}-${mu}}{${sigma}}=${((lower - mu) / sigma).toFixed(3)},\\quad z_2=\\frac{${upper}-${mu}}{${sigma}}=${((upper - mu) / sigma).toFixed(3)}`, `P(${lower}<X<${upper})=\\Phi(z_2)-\\Phi(z_1)`, `=${answer.toFixed(4)}`],
    };
  },
  (i) => {
    const mu = 30 + 8 * i;
    const sigma = 3 + (i % 6);
    const probability = [0.1, 0.2, 0.25, 0.3, 0.4, 0.6, 0.7, 0.75, 0.8, 0.9][i];
    const answer = inverseNormalCdf(probability, mu, sigma);
    return {
      topic: "Normal inverse CDF",
      marks: 4,
      prompt: `X ~ N(${mu}, ${sigma ** 2}). Find the value x such that P(X≤x)=${probability}. Give x to 3 decimal places.`,
      answer,
      tolerance: statisticTolerance,
      answerDigits: 3,
      answerLabel: "x",
      hints: ["Find the standard Normal quantile for the stated probability.", "Then use x=μ+zσ."],
      solution: [`z=\\Phi^{-1}(${probability})=${inverseNormalCdf(probability).toFixed(4)}`, `x=${mu}+${sigma}z=${answer.toFixed(3)}`],
    };
  },
  (i) => {
    const v = 3 + i;
    const x = 3.5 + 1.15 * i;
    const answer = 1 - chiSquareCdf(x, v);
    return {
      topic: "Chi-squared probability",
      marks: 3,
      prompt: `X ~ χ²(${v}). Find P(X>${x.toFixed(2)}), giving your answer to 4 decimal places.`,
      answer,
      tolerance: probabilityTolerance,
      answerDigits: 4,
      answerLabel: "Upper-tail probability",
      hints: ["This is an upper-tail probability.", "Use 1-F(x) for the χ² distribution."],
      solution: [`P(X>${x.toFixed(2)})=1-F_{\\chi^2_${v}}(${x.toFixed(2)})`, `=${answer.toFixed(4)}`],
    };
  },
  (i) => {
    const v = 4 + 2 * i;
    const x = 0.9 + 0.13 * i;
    const answer = 2 * (1 - tCdf(x, v));
    return {
      topic: "Student's t probability",
      marks: 4,
      prompt: `T ~ t(${v}). Find P(|T|>${x.toFixed(2)}), giving your answer to 4 decimal places.`,
      answer,
      tolerance: probabilityTolerance,
      answerDigits: 4,
      answerLabel: "Two-tail probability",
      hints: ["The t distribution is symmetric.", "Double the upper-tail probability."],
      solution: [`P(|T|>${x.toFixed(2)})=2P(T>${x.toFixed(2)})`, `=2[1-F_{t_${v}}(${x.toFixed(2)})]=${answer.toFixed(4)}`],
    };
  },
  (i) => {
    const v1 = 3 + (i % 5);
    const v2 = 8 + i;
    const x = 0.75 + 0.12 * i;
    const answer = fCdf(x, v1, v2);
    return {
      topic: "F distribution probability",
      marks: 4,
      prompt: `X ~ F(${v1}, ${v2}). Find P(X≤${x.toFixed(2)}), giving your answer to 4 decimal places.`,
      answer,
      tolerance: probabilityTolerance,
      answerDigits: 4,
      answerLabel: "Probability",
      hints: ["Keep the numerator and denominator degrees of freedom in the stated order.", "Evaluate the F CDF at the given boundary."],
      solution: [`P(X\\le${x.toFixed(2)})=F_{${v1},${v2}}(${x.toFixed(2)})`, `=${answer.toFixed(4)}`],
    };
  },
];

const hardFactories: QuestionFactory[] = [
  (i) => {
    const n = 150 + 25 * i;
    const p = 0.02 + 0.003 * i;
    const lambda = n * p;
    const k = Math.floor(lambda) + 2;
    const answer = poissonCdf(k, lambda);
    return {
      topic: "Poisson approximation",
      marks: 6,
      prompt: `A shipment contains ${n} items. Each is defective independently with probability ${p.toFixed(3)}.\nUse a suitable approximation to estimate the probability of at most ${k} defective items. Give your answer to 4 decimal places.`,
      answer,
      tolerance: probabilityTolerance,
      answerDigits: 4,
      answerLabel: "Approximate probability",
      hints: ["n is large and p is small, so use a Poisson approximation.", `The approximating mean is np=${lambda.toFixed(3)}.`],
      solution: [`B(${n},${p.toFixed(3)})\\approx Po(${lambda.toFixed(3)})`, `P(X\\le${k})\\approx e^{-${lambda.toFixed(3)}}\\sum_{x=0}^{${k}}\\frac{${lambda.toFixed(3)}^x}{x!}`, `=${answer.toFixed(4)}`],
    };
  },
  (i) => {
    const n = 80 + 10 * i;
    const p = 0.28 + 0.018 * i;
    const mean = n * p;
    const sd = Math.sqrt(n * p * (1 - p));
    const k = Math.round(mean + (i % 4 - 1) * sd / 2);
    const answer = normalCdf(k + 0.5, mean, sd);
    return {
      topic: "Normal approximation to Binomial",
      marks: 7,
      prompt: `X ~ B(${n}, ${p.toFixed(3)}). Use a Normal approximation with a continuity correction to estimate P(X≤${k}). Give your answer to 4 decimal places.`,
      answer,
      tolerance: probabilityTolerance,
      answerDigits: 4,
      answerLabel: "Approximate probability",
      hints: ["Check that np and n(1-p) are both sufficiently large.", "Replace X≤k by Y<k+0.5 before standardising."],
      solution: [`Y\\sim N(${mean.toFixed(3)},${(sd * sd).toFixed(3)})`, `P(X\\le${k})\\approx P(Y<${(k + 0.5).toFixed(1)})`, `z=\\frac{${(k + 0.5).toFixed(1)}-${mean.toFixed(3)}}{${sd.toFixed(4)}}`, `P(X\\le${k})\\approx${answer.toFixed(4)}`],
    };
  },
  (i) => {
    const mu = 20 + 3 * i;
    const sigma = 5 + (i % 4);
    const n = 16 + 4 * i;
    const z = 0.45 + 0.08 * i;
    const boundary = mu + z * sigma / Math.sqrt(n);
    const answer = 1 - normalCdf(boundary, mu, sigma / Math.sqrt(n));
    return {
      topic: "Central Limit Theorem",
      marks: 6,
      prompt: `A population has mean ${mu} and standard deviation ${sigma}. A random sample of size ${n} is taken.\nUsing the Central Limit Theorem, estimate P(X̄>${boundary.toFixed(3)}). Give your answer to 4 decimal places.`,
      answer,
      tolerance: probabilityTolerance,
      answerDigits: 4,
      answerLabel: "Probability",
      hints: ["The sample mean has standard error σ/√n.", "Standardise the sample-mean boundary, then use an upper tail."],
      solution: [`\\bar X\\approx N\\left(${mu},\\frac{${sigma ** 2}}{${n}}\\right)`, `z=\\frac{${boundary.toFixed(3)}-${mu}}{${sigma}/\\sqrt{${n}}}=${z.toFixed(3)}`, `P(\\bar X>${boundary.toFixed(3)})=${answer.toFixed(4)}`],
    };
  },
  (i) => {
    const mu1 = 3 + i;
    const mu2 = 8 + 2 * i;
    const a = 2 + (i % 3);
    const b = -1 - (i % 2);
    const answer = a * mu1 + b * mu2;
    return {
      topic: "Linear combinations of Normals",
      marks: 4,
      prompt: `Independent random variables X and Y have means ${mu1} and ${mu2} respectively.\nFind E(${a}X${b < 0 ? "" : "+"}${b}Y).`,
      answer,
      tolerance: 0.001,
      answerDigits: 3,
      answerLabel: "Mean",
      hints: ["Expectation combines linearly.", "The sign of each coefficient remains in the mean."],
      solution: [`E(${a}X${b < 0 ? "" : "+"}${b}Y)=${a}E(X)${b < 0 ? "" : "+"}${b}E(Y)`, `=${a}(${mu1})${b < 0 ? "" : "+"}${b}(${mu2})=${answer.toFixed(3)}`],
    };
  },
  (i) => {
    const sigma1 = 1.5 + 0.3 * i;
    const sigma2 = 2 + 0.25 * i;
    const a = 1 + (i % 4);
    const b = -2 + (i % 3);
    const variance = a * a * sigma1 * sigma1 + b * b * sigma2 * sigma2;
    const answer = Math.sqrt(variance);
    return {
      topic: "Variance of a Normal combination",
      marks: 5,
      prompt: `X and Y are independent Normal random variables with standard deviations ${sigma1.toFixed(1)} and ${sigma2.toFixed(2)}.\nFind the standard deviation of ${a}X${b < 0 ? "" : "+"}${b}Y. Give your answer to 3 decimal places.`,
      answer,
      tolerance: statisticTolerance,
      answerDigits: 3,
      answerLabel: "Standard deviation",
      hints: ["Independent variances add after coefficients are squared.", "Take the square root only after finding the combined variance."],
      solution: [`\\operatorname{Var}(${a}X${b < 0 ? "" : "+"}${b}Y)=${a}^2(${sigma1.toFixed(1)})^2+(${b})^2(${sigma2.toFixed(2)})^2`, `=${variance.toFixed(5)}`, `\\operatorname{sd}=${answer.toFixed(3)}`],
    };
  },
  (i) => {
    const lambda1 = 2.5 + 0.5 * i;
    const lambda2 = 4 + 0.7 * i;
    const lambda = lambda1 + lambda2;
    const k = 6 + i;
    const answer = 1 - poissonCdf(k - 1, lambda);
    return {
      topic: "Sum of Poisson variables",
      marks: 5,
      prompt: `X ~ Po(${lambda1.toFixed(1)}) and Y ~ Po(${lambda2.toFixed(1)}) are independent.\nFind P(X+Y≥${k}), giving your answer to 4 decimal places.`,
      answer,
      tolerance: probabilityTolerance,
      answerDigits: 4,
      answerLabel: "Probability",
      hints: ["The sum of independent Poisson variables is Poisson.", "Add the rates, then use an upper-tail complement."],
      solution: [`X+Y\\sim Po(${lambda.toFixed(1)})`, `P(X+Y\\ge${k})=1-P(X+Y\\le${k - 1})`, `=${answer.toFixed(4)}`],
    };
  },
  (i) => {
    const observed = [18 + i, 22 + (i % 3), 25 - (i % 4), 15 + (i % 5)];
    const total = observed.reduce((sum, value) => sum + value, 0);
    const expected = total / 4;
    const answer = observed.reduce((sum, value) => sum + (value - expected) ** 2 / expected, 0);
    return {
      topic: "Chi-squared goodness-of-fit",
      marks: 6,
      prompt: `A model predicts four categories in equal proportions. The observed frequencies are ${observed.join(", ")}.\nCalculate the χ² test statistic. Give your answer to 3 decimal places.`,
      answer,
      tolerance: statisticTolerance,
      answerDigits: 3,
      answerLabel: "χ² statistic",
      hints: ["Find the total, then divide it equally across four expected categories.", "Use Σ(O-E)²/E."],
      solution: [`E=\\frac{${total}}4=${expected.toFixed(3)}`, `X^2=\\sum\\frac{(O-E)^2}{E}`, `X^2=${answer.toFixed(3)}`],
    };
  },
  (i) => {
    const n = 12 + 2 * i;
    const s2 = 3.2 + 0.45 * i;
    const sigma02 = 2.5 + 0.3 * i;
    const answer = (n - 1) * s2 / sigma02;
    return {
      topic: "Normal variance test",
      marks: 4,
      prompt: `A random sample of size ${n} from a Normal population has sample variance ${s2.toFixed(2)}. Test calculations use H₀: σ²=${sigma02.toFixed(2)}.\nCalculate the χ² test statistic. Give your answer to 3 decimal places.`,
      answer,
      tolerance: statisticTolerance,
      answerDigits: 3,
      answerLabel: "χ² statistic",
      hints: ["Use n-1 degrees of freedom.", "The statistic is (n-1)S²/σ₀²."],
      solution: [`X^2=\\frac{(n-1)S^2}{\\sigma_0^2}`, `=\\frac{(${n}-1)(${s2.toFixed(2)})}{${sigma02.toFixed(2)}}=${answer.toFixed(3)}`],
    };
  },
  (i) => {
    const n = 10 + 2 * i;
    const mean = 51 + 0.8 * i;
    const mu0 = 50;
    const s = 2.8 + 0.2 * i;
    const answer = (mean - mu0) / (s / Math.sqrt(n));
    return {
      topic: "One-sample t-test",
      marks: 5,
      prompt: `A sample of ${n} observations from a Normal population has mean ${mean.toFixed(1)} and sample standard deviation ${s.toFixed(1)}.\nFor H₀: μ=${mu0}, calculate the t statistic. Give your answer to 3 decimal places.`,
      answer,
      tolerance: statisticTolerance,
      answerDigits: 3,
      answerLabel: "t statistic",
      hints: ["The population variance is unknown, so use the sample standard deviation.", "Use t=(x̄-μ₀)/(s/√n)."],
      solution: [`t=\\frac{\\bar x-\\mu_0}{s/\\sqrt n}`, `=\\frac{${mean.toFixed(1)}-${mu0}}{${s.toFixed(1)}/\\sqrt{${n}}}=${answer.toFixed(3)}`],
    };
  },
  (i) => {
    const n = 8 + i;
    const meanDifference = 0.6 + 0.15 * i;
    const sdDifference = 0.9 + 0.12 * i;
    const answer = meanDifference / (sdDifference / Math.sqrt(n));
    return {
      topic: "Paired t-test",
      marks: 5,
      prompt: `For ${n} matched pairs, the differences (after − before) have mean ${meanDifference.toFixed(2)} and standard deviation ${sdDifference.toFixed(2)}.\nCalculate the paired t statistic for H₀: μd=0. Give your answer to 3 decimal places.`,
      answer,
      tolerance: statisticTolerance,
      answerDigits: 3,
      answerLabel: "t statistic",
      hints: ["A paired test is a one-sample t-test on the differences.", "Use t=d̄/(s_d/√n)."],
      solution: [`t=\\frac{\\bar d}{s_d/\\sqrt n}`, `=\\frac{${meanDifference.toFixed(2)}}{${sdDifference.toFixed(2)}/\\sqrt{${n}}}=${answer.toFixed(3)}`],
    };
  },
  (i) => {
    const n1 = 12 + i;
    const n2 = 10 + i;
    const mean1 = 15 + 0.5 * i;
    const mean2 = 13 + 0.25 * i;
    const s1 = 2.2 + 0.1 * i;
    const s2 = 1.8 + 0.12 * i;
    const pooledVariance = ((n1 - 1) * s1 ** 2 + (n2 - 1) * s2 ** 2) / (n1 + n2 - 2);
    const answer = (mean1 - mean2) / (Math.sqrt(pooledVariance) * Math.sqrt(1 / n1 + 1 / n2));
    return {
      topic: "Pooled two-sample t-test",
      marks: 7,
      prompt: `Two independent Normal samples have (n₁, x̄₁, s₁)=(${n1}, ${mean1.toFixed(2)}, ${s1.toFixed(2)}) and (n₂, x̄₂, s₂)=(${n2}, ${mean2.toFixed(2)}, ${s2.toFixed(2)}).\nAssuming equal population variances, calculate the pooled t statistic. Give your answer to 3 decimal places.`,
      answer,
      tolerance: statisticTolerance,
      answerDigits: 3,
      answerLabel: "t statistic",
      hints: ["First calculate the pooled variance using n₁+n₂-2 degrees of freedom.", "Then divide the difference in sample means by the pooled standard error."],
      solution: [`s_p^2=\\frac{(${n1}-1)(${s1.toFixed(2)})^2+(${n2}-1)(${s2.toFixed(2)})^2}{${n1}+${n2}-2}=${pooledVariance.toFixed(5)}`, `t=\\frac{${mean1.toFixed(2)}-${mean2.toFixed(2)}}{\\sqrt{${pooledVariance.toFixed(5)}}\\sqrt{1/${n1}+1/${n2}}}`, `t=${answer.toFixed(3)}`],
    };
  },
  (i) => {
    const s1 = 3.2 + 0.3 * i;
    const s2 = 1.5 + 0.12 * i;
    const answer = s1 * s1 / (s2 * s2);
    return {
      topic: "F-test statistic",
      marks: 3,
      prompt: `Two independent Normal samples have standard deviations ${s1.toFixed(2)} and ${s2.toFixed(2)}.\nUsing the larger sample variance in the numerator, calculate the F statistic. Give your answer to 3 decimal places.`,
      answer,
      tolerance: statisticTolerance,
      answerDigits: 3,
      answerLabel: "F statistic",
      hints: ["The F statistic is a ratio of variances, not standard deviations.", "Square each sample standard deviation first."],
      solution: [`F=\\frac{s_1^2}{s_2^2}`, `=\\frac{(${s1.toFixed(2)})^2}{(${s2.toFixed(2)})^2}=${answer.toFixed(3)}`],
    };
  },
  (i) => {
    const n = 12 + 2 * i;
    const r = 0.22 + 0.055 * i;
    const answer = r * Math.sqrt((n - 2) / (1 - r * r));
    return {
      topic: "Correlation hypothesis test",
      marks: 5,
      prompt: `A sample of ${n} paired observations has product-moment correlation coefficient r=${r.toFixed(3)}.\nFor H₀: ρ=0, calculate the t statistic. Give your answer to 3 decimal places.`,
      answer,
      tolerance: statisticTolerance,
      answerDigits: 3,
      answerLabel: "t statistic",
      hints: ["The test uses n-2 degrees of freedom.", "Use t=r√(n-2)/√(1-r²)."],
      solution: [`t=\\frac{r\\sqrt{n-2}}{\\sqrt{1-r^2}}`, `=\\frac{${r.toFixed(3)}\\sqrt{${n}-2}}{\\sqrt{1-(${r.toFixed(3)})^2}}=${answer.toFixed(3)}`],
    };
  },
  (i) => {
    const mu = 100 + 10 * i;
    const sigma = 8 + (i % 5);
    const alpha = [0.01, 0.02, 0.025, 0.04, 0.05, 0.075, 0.1, 0.12, 0.15, 0.2][i];
    const answer = inverseNormalCdf(1 - alpha, mu, sigma);
    return {
      topic: "Normal upper-tail boundary",
      marks: 5,
      prompt: `X ~ N(${mu}, ${sigma ** 2}). Find c such that P(X>c)=${alpha}. Give c to 3 decimal places.`,
      answer,
      tolerance: statisticTolerance,
      answerDigits: 3,
      answerLabel: "c",
      hints: [`Convert the upper-tail probability to P(X≤c)=${(1 - alpha).toFixed(3)}.`, "Find the Normal quantile and transform back using c=μ+zσ."],
      solution: [`P(X\\le c)=${(1 - alpha).toFixed(3)}`, `z=\\Phi^{-1}(${(1 - alpha).toFixed(3)})=${inverseNormalCdf(1 - alpha).toFixed(4)}`, `c=${mu}+${sigma}z=${answer.toFixed(3)}`],
    };
  },
  (i) => {
    const r = 3 + (i % 4);
    const p = 0.22 + 0.04 * i;
    const k = r + 5 + i;
    const answer = 1 - negativeBinomialCdf(k - 1, r, p);
    return {
      topic: "Negative Binomial tail",
      marks: 6,
      prompt: `Independent trials have success probability ${p.toFixed(2)}. Let T be the number of trials required to obtain ${r} successes.\nFind P(T≥${k}), giving your answer to 4 decimal places.`,
      answer,
      tolerance: probabilityTolerance,
      answerDigits: 4,
      answerLabel: "Probability",
      hints: ["T has a Negative Binomial distribution.", "Use the complement 1-P(T≤k-1)."],
      solution: [`T\\sim NB(${r},${p.toFixed(2)})`, `P(T\\ge${k})=1-P(T\\le${k - 1})`, `=${answer.toFixed(4)}`],
    };
  },
];

const factories: Record<Difficulty, QuestionFactory[]> = {
  easy: easyFactories,
  medium: mediumFactories,
  hard: hardFactories,
};

export const examQuestionCounts: Record<Difficulty, number> = {
  easy: easyFactories.length * VARIANTS_PER_TEMPLATE,
  medium: mediumFactories.length * VARIANTS_PER_TEMPLATE,
  hard: hardFactories.length * VARIANTS_PER_TEMPLATE,
};

export const EXAM_QUESTION_COUNT =
  examQuestionCounts.easy + examQuestionCounts.medium + examQuestionCounts.hard;

export function getExamQuestionIndex(difficulty: Difficulty, seed: number) {
  const count = examQuestionCounts[difficulty];
  return ((Math.trunc(seed) % count) + count) % count;
}

export function buildExamQuestion(
  difficulty: Difficulty,
  seed: number,
): GeneratedQuestion {
  const index = getExamQuestionIndex(difficulty, seed);
  const templateIndex = Math.floor(index / VARIANTS_PER_TEMPLATE);
  const variant = index % VARIANTS_PER_TEMPLATE;
  const draft = factories[difficulty][templateIndex](variant);

  return {
    ...draft,
    id: `${difficulty}-${templateIndex + 1}-${variant + 1}`,
    difficulty,
  };
}
