import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return <div className="flex min-h-[70vh] items-center justify-center px-5"><div className="card max-w-lg p-9 text-center"><Compass className="mx-auto text-blue-500" size={40} /><p className="eyebrow mt-5">404 · outside the support</p><h1 className="mt-2 text-3xl font-black">No probability mass here.</h1><p className="mt-3 leading-7 text-slate-500">That page is not part of this sample space. Return to the lab and choose another event.</p><Link href="/" className="primary-button mt-6">Back to the lab</Link></div></div>;
}
