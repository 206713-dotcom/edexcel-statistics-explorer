import Link from "next/link";
import { ArrowLeft, ArrowRight, LayoutGrid } from "lucide-react";

export interface ModelNavItem { id: string; name: string }

export function ModelPageNavigation({ family, currentId, models }: { family: "discrete" | "continuous"; currentId: string; models: ModelNavItem[] }) {
  const index = models.findIndex(model => model.id === currentId);
  const previous = index > 0 ? models[index - 1] : null;
  const next = index >= 0 && index < models.length - 1 ? models[index + 1] : null;
  const familyName = family === "discrete" ? "Discrete models" : "Continuous models";
  return (
    <nav className="mb-5 grid min-w-0 gap-3 sm:grid-cols-[1fr_auto_1fr]" aria-label="Model navigation">
      <div>{previous && <Link href={`/${family}/${previous.id}`} className="secondary-button max-w-full"><ArrowLeft size={16} /><span className="truncate">{previous.name}</span></Link>}</div>
      <Link href={`/${family}`} className="secondary-button justify-self-start sm:justify-self-center"><LayoutGrid size={16} />All {familyName.toLowerCase()}</Link>
      <div className="flex justify-start sm:justify-end">{next && <Link href={`/${family}/${next.id}`} className="primary-button max-w-full"><span className="truncate">{next.name}</span><ArrowRight size={16} /></Link>}</div>
    </nav>
  );
}
