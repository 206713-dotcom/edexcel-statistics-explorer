import { describe, expect, it } from "vitest";
import { distributions } from "@/lib/distributions";
import { distributionPedagogy, getParameterMeaning } from "@/lib/distributionPedagogy";

describe("distribution teaching content", () => {
  it("covers every distribution and every adjustable parameter", () => {
    distributions.forEach((distribution) => {
      const guide = distributionPedagogy[distribution.id];
      expect(guide, `${distribution.id} needs a learning guide`).toBeDefined();
      expect(guide.xMeaning.length).toBeGreaterThan(12);
      expect(guide.memoryHook.length).toBeGreaterThan(12);
      distribution.parameters.forEach((parameter) => {
        expect(getParameterMeaning(distribution.id, parameter.key)).not.toContain("Change this parameter");
      });
    });
  });

  it("produces readable live support and shape explanations", () => {
    distributions.forEach((distribution) => {
      const params = Object.fromEntries(distribution.parameters.map((parameter) => [parameter.key, parameter.default]));
      const guide = distributionPedagogy[distribution.id];
      expect(guide.support(params).length).toBeGreaterThan(5);
      expect(guide.shape(params).length).toBeGreaterThan(12);
    });
  });
});
