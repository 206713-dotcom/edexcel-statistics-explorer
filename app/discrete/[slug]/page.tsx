import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BarChart3 } from "lucide-react";
import { DistributionModelClient } from "@/components/DistributionModelClient";
import { ModelPageNavigation } from "@/components/ModelPageNavigation";
import { PageHeader } from "@/components/PageHeader";
import { discreteDistributions, getDistribution } from "@/lib/distributions";

export function generateStaticParams() {
  return discreteDistributions.map(distribution => ({ slug: distribution.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const distribution = getDistribution(slug);
  if (!distribution || distribution.kind !== "discrete") return {};
  return { title: distribution.name, description: `${distribution.when} Explore its PMF, CDF, parameters and probabilities interactively.` };
}

export default async function DiscreteModelPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const distribution = getDistribution(slug);
  if (!distribution || distribution.kind !== "discrete") notFound();
  const models = discreteDistributions.map(item => ({ id: item.id, name: item.name }));
  return <div><PageHeader eyebrow="Discrete model lab" title={distribution.name} description={`${distribution.when} This dedicated page keeps every control, graph and learning activity focused on this one model.`} icon={BarChart3} /><div className="mx-auto max-w-7xl px-4 py-8 sm:px-7 lg:py-12"><ModelPageNavigation family="discrete" currentId={distribution.id} models={models} /><DistributionModelClient distributionId={distribution.id} /></div></div>;
}
