"use client";

import { BarChart3 } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { DistributionCard } from "@/components/DistributionCard";
import { discreteDistributions } from "@/lib/distributions";

export default function DiscretePage() {
  return <div><PageHeader eyebrow="Counts and trials" title="Discrete distributions" description="Explore random variables that take countable values. Change each model’s parameters and see exactly how probability moves from bar to bar." icon={BarChart3} /><div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-7 lg:py-12">{discreteDistributions.map((distribution, index) => <DistributionCard key={distribution.id} distribution={distribution} index={index} />)}</div></div>;
}
