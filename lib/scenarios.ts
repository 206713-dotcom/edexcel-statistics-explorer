import type { Params } from "@/lib/distributions";

export type ScenarioProbabilityMode = "le" | "between" | "ge";

export interface ScenarioPreset {
  id: string;
  title: string;
  sector: string;
  emoji: string;
  description: string;
  question: string;
  params: Params;
  mode: ScenarioProbabilityMode;
  lower: number;
  upper?: number;
  tone: "blue" | "green" | "violet" | "amber";
}

export const distributionScenarios: Record<string, ScenarioPreset[]> = {
  "discrete-uniform": [
    { id: "fair-game", title: "Fair board game", sector: "Game design", emoji: "🎲", description: "A fair six-sided die decides how far a player moves.", question: "What is the chance of moving at least 5 spaces?", params: { a: 1, b: 6 }, mode: "ge", lower: 5, tone: "violet" },
    { id: "random-seat", title: "Random seat draw", sector: "Events", emoji: "🎟️", description: "Thirty numbered seats are assigned with equal probability.", question: "What is the chance of receiving seat 10 through 15?", params: { a: 1, b: 30 }, mode: "between", lower: 10, upper: 15, tone: "blue" },
  ],
  binomial: [
    { id: "quality-control", title: "Quality control", sector: "Manufacturing", emoji: "🏭", description: "A sensor has a 3% defect rate across a batch of 50 independent units.", question: "What is the chance the batch contains at most one defective unit?", params: { n: 50, p: 0.03 }, mode: "le", lower: 1, tone: "blue" },
    { id: "treatment-response", title: "Treatment response", sector: "Healthcare", emoji: "🧪", description: "A treatment works for 65% of patients in an independent group of 80.", question: "What is the chance at least 55 patients respond?", params: { n: 80, p: 0.65 }, mode: "ge", lower: 55, tone: "green" },
  ],
  poisson: [
    { id: "emergency-calls", title: "Emergency calls", sector: "Operations", emoji: "🚑", description: "A control room receives 4.5 urgent calls in a typical 15-minute window.", question: "What is the chance of receiving 7 or more calls?", params: { lambda: 4.5 }, mode: "ge", lower: 7, tone: "amber" },
    { id: "website-errors", title: "Website errors", sector: "Technology", emoji: "🖥️", description: "A platform records an average of 2 service errors per hour.", question: "What is the chance of no more than one error next hour?", params: { lambda: 2 }, mode: "le", lower: 1, tone: "violet" },
  ],
  geometric: [
    { id: "first-conversion", title: "First customer conversion", sector: "Marketing", emoji: "🛍️", description: "Each qualified visitor converts independently with probability 0.18.", question: "What is the chance the first sale happens within 5 visitors?", params: { p: 0.18 }, mode: "le", lower: 5, tone: "green" },
    { id: "free-throw", title: "First successful shot", sector: "Sport", emoji: "🏀", description: "A player scores each free throw independently with probability 0.75.", question: "What is the chance they need at least 3 attempts?", params: { p: 0.75 }, mode: "ge", lower: 3, tone: "amber" },
  ],
  "negative-binomial": [
    { id: "sales-target", title: "Sales target", sector: "Business", emoji: "🤝", description: "Each qualified lead closes independently with probability 0.22.", question: "What is the chance 5 sales are reached within 30 leads?", params: { r: 5, p: 0.22 }, mode: "le", lower: 30, tone: "blue" },
  ],
  "continuous-uniform": [
    { id: "bus-arrival", title: "Bus arrival window", sector: "Transport", emoji: "🚌", description: "A bus is equally likely to arrive at any time in the next 12 minutes.", question: "What is the chance it arrives within 4 minutes?", params: { a: 0, b: 12 }, mode: "le", lower: 4, tone: "green" },
    { id: "delivery-window", title: "Delivery window", sector: "Logistics", emoji: "📦", description: "A delivery time is uniformly spread from 20 to 40 minutes.", question: "What is the chance it arrives between 25 and 32 minutes?", params: { a: 20, b: 40 }, mode: "between", lower: 25, upper: 32, tone: "amber" },
  ],
  normal: [
    { id: "fill-volume", title: "Bottle fill volume", sector: "Manufacturing", emoji: "🥤", description: "A filling line produces bottles with mean 500 ml and standard deviation 4 ml.", question: "What proportion are filled between 492 ml and 508 ml?", params: { mu: 500, sigma: 4 }, mode: "between", lower: 492, upper: 508, tone: "blue" },
    { id: "exam-scores", title: "Exam performance", sector: "Education", emoji: "🎓", description: "Scores are modelled with mean 65 and standard deviation 10.", question: "What proportion of students score at least 80?", params: { mu: 65, sigma: 10 }, mode: "ge", lower: 80, tone: "violet" },
  ],
  "standard-normal": [
    { id: "rare-z-score", title: "Unusual measurement", sector: "Quality assurance", emoji: "📏", description: "A measurement is expressed in standard-deviation units from its target.", question: "What proportion lies at least 1.96 standard deviations above the mean?", params: {}, mode: "ge", lower: 1.96, tone: "blue" },
  ],
  "chi-squared": [
    { id: "variance-audit", title: "Process variance audit", sector: "Engineering", emoji: "⚙️", description: "A variance check produces a chi-squared statistic with 20 degrees of freedom.", question: "How unusual is a test statistic of at least 31.41?", params: { v: 20 }, mode: "ge", lower: 31.41, tone: "amber" },
  ],
  t: [
    { id: "battery-trial", title: "Small battery trial", sector: "Product testing", emoji: "🔋", description: "A mean lifetime is tested from a small Normal sample with 10 degrees of freedom.", question: "What is the upper-tail probability beyond t = 2.228?", params: { v: 10 }, mode: "ge", lower: 2.228, tone: "green" },
  ],
  f: [
    { id: "machine-precision", title: "Compare two machines", sector: "Manufacturing", emoji: "🔧", description: "Two independent variance estimates have 12 and 15 degrees of freedom.", question: "How unusual is a variance ratio of at least 2.4?", params: { v1: 12, v2: 15 }, mode: "ge", lower: 2.4, tone: "violet" },
  ],
};
