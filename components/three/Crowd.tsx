"use client";
import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { ClubTheme } from "@/lib/types";
import { PER_ROW, seatTransform } from "./Stadium";

const FIRST_ROW = 4, LAST_ROW = 25;

/**
 * ~3,000 spectators (instanced capsules) sitting on the stadium seats. Each one bobs on a travelling
 * sine wave around the bowl, so a "Mexican wave" circulates. Matrices are rewritten every frame
 * from a precomputed base position (cheap at this count).
 */
export function Crowd({ theme, animate = true }: { theme: ClubTheme; animate?: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null!);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Base layout: every other seat in the upper rows, with a little jitter.
  const people = useMemo(() => {
    const out: { x: number; y: number; z: number; th: number; s: number }[] = [];
    for (let r = FIRST_ROW; r <= LAST_ROW; r++)
      for (let j = (r % 2); j < PER_ROW; j += 2) {
        const [x, y, z, th] = seatTransform(r, j);
        if (Math.random() < 0.12) continue; // empty seats
        out.push({ x, y: y + 0.075, z, th, s: 0.85 + Math.random() * 0.4 });
      }
    return out;
  }, []);

  useLayoutEffect(() => {
    const m = ref.current, c = new THREE.Color();
    const shirts = [theme.primary, theme.secondary, "#f4f4f4", theme.primaryLight, theme.accent].map((h) => new THREE.Color(h));
    people.forEach((p, i) => {
      c.copy(shirts[Math.floor(Math.random() * shirts.length)]).multiplyScalar(0.8 + Math.random() * 0.4);
      m.setColorAt(i, c);
    });
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [people, theme]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime, m = ref.current;
    for (let i = 0; i < people.length; i++) {
      const p = people[i];
      const wave = animate ? Math.max(0, Math.sin(p.th * 2 - t * 1.6)) ** 6 : 0; // sharp travelling crest
      dummy.position.set(p.x, p.y + wave * 0.1, p.z);
      dummy.scale.setScalar(p.s);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, people.length]} frustumCulled={false}>
      <capsuleGeometry args={[0.032, 0.07, 2, 6]} />
      <meshStandardMaterial roughness={0.8} />
    </instancedMesh>
  );
}
