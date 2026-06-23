import { TestTube2 } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { HypothesisTestsLab } from "@/components/HypothesisTestsLab";

export default function HypothesisTestsPage() {
  return <div><PageHeader eyebrow="Evidence and decisions" title="Hypothesis test studio" description="Choose a model, enter your evidence and see the statistic, degrees of freedom, exact p-value and contextual conclusion update together." icon={TestTube2} /><div className="mx-auto max-w-7xl px-4 py-8 sm:px-7 lg:py-12"><HypothesisTestsLab /></div></div>;
}
