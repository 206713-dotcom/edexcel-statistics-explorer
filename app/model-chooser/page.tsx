import { Compass } from "lucide-react";
import { DistributionChooser } from "@/components/DistributionChooser";
import { PageHeader } from "@/components/PageHeader";

export default function ModelChooserPage() {
  return <div><PageHeader eyebrow="Start with the situation" title="Distribution chooser" description="Answer two questions to choose a sensible probability model, check its assumptions and jump into the matching interactive lab." icon={Compass} /><div className="mx-auto max-w-6xl px-4 py-8 sm:px-7 lg:py-12"><DistributionChooser /></div></div>;
}
