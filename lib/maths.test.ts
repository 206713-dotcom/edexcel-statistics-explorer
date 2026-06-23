import { describe, expect, it } from "vitest";
import {
  binomialCdf, binomialPmf, chiSquareCdf, fCdf, geometricCdf, geometricPmf,
  negativeBinomialPmf, poissonCdf, poissonPmf, tCdf,
} from "@/lib/distributions";
import { combination, integrateSimpson, inverseNormalCdf, normalCdf, normalPdf } from "@/lib/maths";

describe("stable combinatorics", () => {
  it("computes combinations", () => expect(combination(52, 5)).toBeCloseTo(2598960, 5));
  it("keeps a large binomial PMF finite", () => expect(binomialPmf(500, 1000, 0.5)).toBeGreaterThan(0));
});

describe("discrete distributions", () => {
  it("normalises binomial probabilities", () => {
    const total = Array.from({ length: 21 }, (_, k) => binomialPmf(k, 20, 0.3)).reduce((a, b) => a + b, 0);
    expect(total).toBeCloseTo(1, 10);
    expect(binomialCdf(5, 20, 0.3)).toBeCloseTo(0.4163708294, 7);
  });
  it("matches Poisson values", () => {
    expect(poissonPmf(3, 2)).toBeCloseTo(0.180447, 5);
    expect(poissonCdf(3, 2)).toBeCloseTo(0.857123, 5);
  });
  it("uses the trials-until-success convention", () => {
    expect(geometricPmf(1, 0.2)).toBeCloseTo(0.2);
    expect(geometricCdf(3, 0.2)).toBeCloseTo(0.488);
    expect(negativeBinomialPmf(5, 2, 0.4)).toBeCloseTo(0.13824);
  });
});

describe("continuous distributions", () => {
  it("normalises the standard Normal density", () => {
    expect(integrateSimpson(normalPdf, -8, 8)).toBeCloseTo(1, 7);
    expect(normalCdf(0)).toBeCloseTo(0.5, 6);
    expect(inverseNormalCdf(0.975)).toBeCloseTo(1.959964, 5);
  });
  it("matches common distribution medians and symmetry", () => {
    expect(tCdf(0, 10)).toBeCloseTo(0.5, 10);
    expect(chiSquareCdf(9.4877, 4)).toBeCloseTo(0.95, 3);
    expect(fCdf(1, 10, 10)).toBeCloseTo(0.5, 6);
  });
});
