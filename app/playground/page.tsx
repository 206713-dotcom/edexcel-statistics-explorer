import { FlaskConical } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { ParameterPlayground } from "@/components/ParameterPlayground";

export default function PlaygroundPage() {
  return <div><PageHeader eyebrow="Build intuition" title="Parameter playground" description="Focus on one question: what does each parameter actually do to the centre, spread, skew and tails?" icon={FlaskConical} /><div className="mx-auto max-w-7xl px-4 py-8 sm:px-7 lg:py-12"><ParameterPlayground /></div></div>;
}
