"use client";

import { DistributionCard } from "@/components/DistributionCard";
import { getDistribution } from "@/lib/distributions";

export function DistributionModelClient({ distributionId }: { distributionId: string }) {
  const distribution = getDistribution(distributionId);
  if (!distribution) return null;
  return <DistributionCard distribution={distribution} />;
}
