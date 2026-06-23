"use client";

import { Beaker } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { DistributionCard } from "@/components/DistributionCard";
import { GeneralContinuousLab } from "@/components/GeneralContinuousLab";
import { continuousDistributions } from "@/lib/distributions";

export default function ContinuousPage() {
  return <div><PageHeader eyebrow="Densities and areas" title="Continuous distributions" description="Turn integrals, tails and critical values into pictures—from a custom density to the Normal, χ², t and F families." icon={Beaker} /><div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-7 lg:py-12"><GeneralContinuousLab />{continuousDistributions.map((distribution, index) => <DistributionCard key={distribution.id} distribution={distribution} index={index} />)}</div></div>;
}
