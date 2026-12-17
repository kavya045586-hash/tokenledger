import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TokenLedger: LLM cost optimizer",
  description: "Describe your LLM workload and see how much you could save on API costs.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
