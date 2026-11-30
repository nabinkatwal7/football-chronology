import type { Metadata } from "next";
import DecadeGrid from "@/components/DecadeGrid";

export const metadata: Metadata = { title: "Decades — Redmoor United" };

export default function DecadesPage() {
  return (
    <div className="mx-auto max-w-6xl px-4 pt-28">
      <h1 className="font-display text-6xl sm:text-7xl">Decade by Decade</h1>
      <p className="text-muted mb-8">Pick a decade to see what happened.</p>
      <DecadeGrid />
    </div>
  );
}
