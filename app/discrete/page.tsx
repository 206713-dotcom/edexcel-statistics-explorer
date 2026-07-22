import { BarChart3 } from "lucide-react";
import { DistributionDirectory, toDirectoryModel } from "@/components/DistributionDirectory";
import { PageHeader } from "@/components/PageHeader";
import { discreteDistributions } from "@/lib/distributions";

export default function DiscretePage() {
  return <div><PageHeader eyebrow="Counts and trials" title="Discrete distribution models" description="Choose one model to open its own focused interactive page. Each lab contains its graph, parameters, calculator, guided lesson and quick check." icon={BarChart3} /><div className="mx-auto max-w-7xl px-4 py-8 sm:px-7 lg:py-12"><DistributionDirectory models={discreteDistributions.map(toDirectoryModel)} /></div></div>;
}
