/** Numerical helpers used across the explorer. Inputs are clamped where a
 * floating-point round-off could otherwise create an impossible probability. */
export const clampProbability = (value: number) => Math.min(1, Math.max(0, value));

export function logGamma(z: number): number {
  // Lanczos approximation: stable enough for the A-level parameter range.
  const c = [
    0.9999999999998099, 676.5203681218851, -1259.1392167224028,
    771.3234287776531, -176.6150291621406, 12.507343278686905,
    -0.13857109526572012, 9.984369578019572e-6, 1.5056327351493116e-7,
  ];
  if (z < 0.5) return Math.log(Math.PI) - Math.log(Math.sin(Math.PI * z)) - logGamma(1 - z);
  let x = c[0];
  const shifted = z - 1;
  for (let i = 1; i < c.length; i += 1) x += c[i] / (shifted + i);
  const t = shifted + 7.5;
  return 0.5 * Math.log(2 * Math.PI) + (shifted + 0.5) * Math.log(t) - t + Math.log(x);
}

export const factorial = (n: number) => (n < 0 || !Number.isInteger(n) ? NaN : Math.exp(logGamma(n + 1)));

export function logCombination(n: number, r: number): number {
  if (!Number.isInteger(n) || !Number.isInteger(r) || r < 0 || r > n) return -Infinity;
  return logGamma(n + 1) - logGamma(r + 1) - logGamma(n - r + 1);
}

export const combination = (n: number, r: number) => Math.exp(logCombination(n, r));

export function regularizedGammaP(a: number, x: number): number {
  if (a <= 0 || x < 0) return NaN;
  if (x === 0) return 0;
  const eps = 1e-14;
  if (x < a + 1) {
    let sum = 1 / a;
    let term = sum;
    let ap = a;
    for (let n = 1; n <= 300; n += 1) {
      ap += 1;
      term *= x / ap;
      sum += term;
      if (Math.abs(term) < Math.abs(sum) * eps) break;
    }
    return clampProbability(sum * Math.exp(-x + a * Math.log(x) - logGamma(a)));
  }
  // Continued fraction evaluates Q directly when the series would converge slowly.
  let b = x + 1 - a;
  let c = 1 / 1e-300;
  let d = 1 / b;
  let h = d;
  for (let i = 1; i <= 300; i += 1) {
    const an = -i * (i - a);
    b += 2;
    d = an * d + b;
    if (Math.abs(d) < 1e-300) d = 1e-300;
    c = b + an / c;
    if (Math.abs(c) < 1e-300) c = 1e-300;
    d = 1 / d;
    const delta = d * c;
    h *= delta;
    if (Math.abs(delta - 1) < eps) break;
  }
  const q = Math.exp(-x + a * Math.log(x) - logGamma(a)) * h;
  return clampProbability(1 - q);
}

export const regularizedGammaQ = (a: number, x: number) => clampProbability(1 - regularizedGammaP(a, x));

function betaContinuedFraction(a: number, b: number, x: number): number {
  const maxIterations = 300;
  const eps = 3e-14;
  const tiny = 1e-300;
  const qab = a + b;
  const qap = a + 1;
  const qam = a - 1;
  let c = 1;
  let d = 1 - (qab * x) / qap;
  if (Math.abs(d) < tiny) d = tiny;
  d = 1 / d;
  let h = d;
  for (let m = 1; m <= maxIterations; m += 1) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((qam + m2) * (a + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < tiny) d = tiny;
    c = 1 + aa / c;
    if (Math.abs(c) < tiny) c = tiny;
    d = 1 / d;
    h *= d * c;
    aa = (-(a + m) * (qab + m) * x) / ((a + m2) * (qap + m2));
    d = 1 + aa * d;
    if (Math.abs(d) < tiny) d = tiny;
    c = 1 + aa / c;
    if (Math.abs(c) < tiny) c = tiny;
    d = 1 / d;
    const delta = d * c;
    h *= delta;
    if (Math.abs(delta - 1) < eps) break;
  }
  return h;
}

export function regularizedBeta(x: number, a: number, b: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;
  if (a <= 0 || b <= 0) return NaN;
  const front = Math.exp(logGamma(a + b) - logGamma(a) - logGamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  const value = x < (a + 1) / (a + b + 2)
    ? (front * betaContinuedFraction(a, b, x)) / a
    : 1 - (front * betaContinuedFraction(b, a, 1 - x)) / b;
  return clampProbability(value);
}

export function erf(x: number): number {
  // Abramowitz-Stegun 7.1.26, maximum error about 1.5e-7.
  const sign = x < 0 ? -1 : 1;
  const value = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * value);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-value * value);
  return sign * y;
}

export const normalPdf = (x: number, mu = 0, sigma = 1) =>
  sigma <= 0 ? NaN : Math.exp(-0.5 * ((x - mu) / sigma) ** 2) / (sigma * Math.sqrt(2 * Math.PI));

export const normalCdf = (x: number, mu = 0, sigma = 1) =>
  sigma <= 0 ? NaN : clampProbability(0.5 * (1 + erf((x - mu) / (sigma * Math.SQRT2))));

export function inverseNormalCdf(p: number, mu = 0, sigma = 1): number {
  if (p <= 0) return -Infinity;
  if (p >= 1) return Infinity;
  // Peter Acklam's rational approximation.
  const a = [-39.69683028665376, 220.9460984245205, -275.9285104469687, 138.357751867269, -30.66479806614716, 2.506628277459239];
  const b = [-54.47609879822406, 161.5858368580409, -155.6989798598866, 66.80131188771972, -13.28068155288572];
  const c = [-0.007784894002430293, -0.3223964580411365, -2.400758277161838, -2.549732539343734, 4.374664141464968, 2.938163982698783];
  const d = [0.007784695709041462, 0.3224671290700398, 2.445134137142996, 3.754408661907416];
  const low = 0.02425;
  let z: number;
  if (p < low) {
    const q = Math.sqrt(-2 * Math.log(p));
    z = (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  } else if (p > 1 - low) {
    const q = Math.sqrt(-2 * Math.log(1 - p));
    z = -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
      ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
  } else {
    const q = p - 0.5;
    const r = q * q;
    z = (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q /
      (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  }
  return mu + sigma * z;
}

export function integrateSimpson(fn: (x: number) => number, a: number, b: number, intervals = 600): number {
  if (!Number.isFinite(a) || !Number.isFinite(b) || a === b) return 0;
  const n = intervals % 2 === 0 ? intervals : intervals + 1;
  const h = (b - a) / n;
  let sum = fn(a) + fn(b);
  for (let i = 1; i < n; i += 1) sum += (i % 2 === 0 ? 2 : 4) * fn(a + i * h);
  return (sum * h) / 3;
}

export function inverseCdf(cdf: (x: number) => number, p: number, low: number, high: number): number {
  if (p <= 0) return low;
  if (p >= 1) return high;
  let lo = low;
  let hi = high;
  for (let i = 0; i < 100; i += 1) {
    const mid = (lo + hi) / 2;
    if (cdf(mid) < p) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

export const sampleMean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length;

export function sampleVariance(values: number[], unbiased = true): number {
  if (values.length < (unbiased ? 2 : 1)) return NaN;
  const mean = sampleMean(values);
  return values.reduce((total, value) => total + (value - mean) ** 2, 0) / (values.length - (unbiased ? 1 : 0));
}
