import { Layers3 } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { ApproximationsLab } from "@/components/ApproximationsLab";

export default function ApproximationsPage() {
  return <div><PageHeader eyebrow="Links between models" title="Approximations & combinations" description="Watch exact distributions converge, simulate the Central Limit Theorem, and combine independent variables without losing track of their parameters." icon={Layers3} /><div className="mx-auto max-w-7xl px-4 py-8 sm:px-7 lg:py-12"><ApproximationsLab /></div></div>;
}
