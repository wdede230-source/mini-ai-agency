import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mini AI Agency",
  description: "Spec-Driven Multi-Agent Orchestration from Obsidian Vault",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="dark">
      <body className="bg-zinc-950 text-zinc-100 antialiased">{children}</body>
    </html>
  );
}
