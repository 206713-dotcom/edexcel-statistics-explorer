import { BookOpenCheck } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { ProgressTracker } from "@/components/ProgressTracker";

export default function ProgressPage() {
  return <div><PageHeader eyebrow="Your revision map" title="Progress & favourites" description="Keep track of the models you can explain, save the pages you want to revisit and choose your next focused lab." icon={BookOpenCheck} /><div className="mx-auto max-w-7xl px-4 py-8 sm:px-7 lg:py-12"><ProgressTracker /></div></div>;
}
