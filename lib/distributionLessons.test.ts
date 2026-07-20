import { describe, expect, it } from "vitest";
import { diagnoseDistributionWorking, distributionLessons } from "@/lib/distributionLessons";
import { distributions } from "@/lib/distributions";

describe("distribution lesson coverage", () => {
  it("provides a complete worked lesson for every named distribution", () => {
    expect(Object.keys(distributionLessons)).toHaveLength(distributions.length + 1);
    expect(distributionLessons["general-continuous"]).toBeDefined();
    for (const distribution of distributions) {
      const lesson = distributionLessons[distribution.id];
      expect(lesson, distribution.id).toBeDefined();
      expect(lesson.markScheme.length).toBeGreaterThanOrEqual(2);
      expect(lesson.assumptions.length).toBeGreaterThan(0);
      expect(lesson.interpretation.length).toBeGreaterThan(20);
    }
  });
});

describe("working mistake detector", () => {
  it("flags variance used in place of standard deviation", () => {
    const feedback = diagnoseDistributionWorking("normal", "X ~ Normal. I divide by the variance 225. P(X<115)=0.84, so this is the probability for fish.");
    expect(feedback.some(item => item.tone === "warning" && item.text.includes("standard deviation"))).toBe(true);
  });

  it("reminds students that geometric trial counts start at one", () => {
    const feedback = diagnoseDistributionWorking("geometric", "X ~ geometric and starts at 0. P(X=0)=0.25, therefore this is the chance.");
    expect(feedback.some(item => item.tone === "warning" && item.text.includes("starts at 1"))).toBe(true);
  });

  it("accepts structured Binomial working as containing a model, result and interpretation", () => {
    const feedback = diagnoseDistributionWorking("binomial", "X ~ Binomial(10,0.2). P(X=2)=0.302. Therefore the probability of two faulty components is 0.302.");
    expect(feedback.filter(item => item.tone === "good").length).toBeGreaterThanOrEqual(3);
  });
});
