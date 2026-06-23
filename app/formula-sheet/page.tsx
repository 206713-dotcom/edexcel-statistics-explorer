import { Sigma } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { FormulaSheet } from "@/components/FormulaSheet";

export default function FormulaSheetPage() {
  return <div><PageHeader eyebrow="Course reference" title="Formula sheet" description="The essential definitions, moments, approximations, PGFs and test statistics in one searchable, copyable reference." icon={Sigma} /><div className="mx-auto max-w-7xl px-4 py-8 sm:px-7 lg:py-12"><FormulaSheet /></div></div>;
}
