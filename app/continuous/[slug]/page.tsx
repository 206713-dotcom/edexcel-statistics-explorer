import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Beaker } from "lucide-react";
import { DistributionModelClient } from "@/components/DistributionModelClient";
import { GeneralContinuousLab } from "@/components/GeneralContinuousLab";
import { ModelPageNavigation } from "@/components/ModelPageNavigation";
import { PageHeader } from "@/components/PageHeader";
import { continuousDistributions, getDistribution } from "@/lib/distributions";

const models = [
  { id: "general-continuous", name: "General continuous" },
  ...continuousDistributions.map(item => ({ id: item.id, name: item.name })),
];

export function generateStaticParams() {
  return models.map(model => ({ slug: model.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  if (slug === "general-continuous") return { title: "General continuous random variable", description: "Build and explore a custom probability density with numerical integration." };
  const distribution = getDistribution(slug);
  if (!distribution || distribution.kind !== "continuous") return {};
  return { title: distribution.name, description: `${distribution.when} Explore its PDF, CDF, parameters and probabilities interactively.` };
}

export default async function ContinuousModelPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (slug === "general-continuous") return <div><PageHeader eyebrow="Custom density lab" title="General continuous random variable" description="Define one probability density, validate it and explore its areas and moments on a dedicated page." icon={Beaker} /><div className="mx-auto max-w-7xl px-4 py-8 sm:px-7 lg:py-12"><ModelPageNavigation family="continuous" currentId={slug} models={models} /><GeneralContinuousLab /></div></div>;
  const distribution = getDistribution(slug);
  if (!distribution || distribution.kind !== "continuous") notFound();
  return <div><PageHeader eyebrow="Continuous model lab" title={distribution.name} description={`${distribution.when} This dedicated page keeps every control, graph and learning activity focused on this one model.`} icon={Beaker} /><div className="mx-auto max-w-7xl px-4 py-8 sm:px-7 lg:py-12"><ModelPageNavigation family="continuous" currentId={distribution.id} models={models} /><DistributionModelClient distributionId={distribution.id} /></div></div>;
}
