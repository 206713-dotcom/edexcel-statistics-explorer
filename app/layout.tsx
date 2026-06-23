import type { Metadata } from "next";
import "katex/dist/katex.min.css";
import "./globals.css";
import { AppShell } from "@/components/AppShell";
import { ExplorerProvider } from "@/components/ExplorerProvider";

export const metadata: Metadata = {
  title: { default: "Edexcel Distributions Explorer", template: "%s · Distributions Explorer" },
  description: "An interactive Edexcel Further Maths statistics laboratory for distributions, tests, approximations and exam practice.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ExplorerProvider>
          <AppShell>{children}</AppShell>
        </ExplorerProvider>
      </body>
    </html>
  );
}
