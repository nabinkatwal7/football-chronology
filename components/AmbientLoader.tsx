"use client";
import dynamic from "next/dynamic";
import type { Club } from "@/lib/types";

// `ssr: false` dynamic imports must live in a client component, so server pages use this wrapper.
const AmbientScene = dynamic(() => import("./three/AmbientScene"), { ssr: false });

export default function AmbientLoader({ club }: { club: Club }) {
  return <AmbientScene club={club} />;
}
