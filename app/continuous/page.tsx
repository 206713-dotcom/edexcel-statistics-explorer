import { Beaker } from "lucide-react";
import { DistributionDirectory, toDirectoryModel, type DirectoryModel } from "@/components/DistributionDirectory";
import { PageHeader } from "@/components/PageHeader";
import { continuousDistributions } from "@/lib/distributions";

const generalContinuous: DirectoryModel = {
  id: "general-continuous",
  name: "General continuous random variable",
  notation: "f(x)",
  when: "Use when a question supplies its own probability density instead of naming a standard distribution.",
  example: "A component lifetime with a custom polynomial density on a fixed interval.",
  parameterCount: 5,
  kind: "continuous",
};

export default function ContinuousPage() {
  return <div><PageHeader eyebrow="Densities and areas" title="Continuous distribution models" description="Choose one model to open its own focused interactive page. Move from a custom density to Normal, χ², t and F without scrolling through unrelated labs." icon={Beaker} /><div className="mx-auto max-w-7xl px-4 py-8 sm:px-7 lg:py-12"><DistributionDirectory models={[generalContinuous, ...continuousDistributions.map(toDirectoryModel)]} /></div></div>;
}
