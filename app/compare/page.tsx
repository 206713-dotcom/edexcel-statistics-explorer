import { Atom } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { CompareTool } from "@/components/CompareTool";

export default function ComparePage() {
  return <div><PageHeader eyebrow="Spot the family resemblance" title="Compare distributions" description="Overlay up to three PMFs or PDFs on shared axes to compare symmetry, spread, skew and tail behaviour directly." icon={Atom} /><div className="mx-auto max-w-7xl px-4 py-8 sm:px-7 lg:py-12"><CompareTool /></div></div>;
}
