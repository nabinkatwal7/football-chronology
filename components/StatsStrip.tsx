"use client";
import { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import type { Club } from "@/lib/types";

function Counter({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!inView) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setN(to);
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min((t - start) / 1200, 1);
      setN(Math.round(to * (1 - Math.pow(1 - p, 3))));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, to]);
  return <span ref={ref}>{n.toLocaleString()}</span>;
}

export default function StatsStrip({ club }: { club: Club }) {
  const stats = [
    { label: "Years of history", value: new Date().getFullYear() - club.founded },
    ...club.honours,
    ...(club.honours.length < 3 ? [{ label: "Milestones", value: club.events.length }] : []),
  ];
  return (
    <section aria-label="Club statistics" className="relative z-10 mx-auto max-w-6xl px-4 -mt-10">
      <dl className="glass rounded-2xl grid grid-cols-2 md:grid-flow-col md:auto-cols-fr divide-x divide-white/10">
        {stats.map((s) => (
          <div key={s.label} className="py-6 text-center">
            <dd className="font-display text-5xl text-club-light"><Counter to={s.value} /></dd>
            <dt className="text-xs uppercase tracking-widest text-muted mt-1">{s.label}</dt>
          </div>
        ))}
      </dl>
    </section>
  );
}
