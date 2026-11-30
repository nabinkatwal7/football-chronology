"use client";
/**
 * Landing: every club in the registry is a 3D crest on a slowly turning ring (a carousel of badges)
 * around the viewer. Hover pauses the ring and enlarges a crest; click navigates. Hovering a card in
 * the HTML list swings that club to the front. Works for any number of clubs (the ring just grows).
 */
import { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { Club } from "@/lib/types";
import { useUI } from "@/lib/store";
import { Crest3D } from "./Crest3D";
import { Starfield } from "./Particles";
import { Glow, HdriEnv, useReducedMotion } from "./shared";

function CrestOnRing({ club, angle, radius, onSelect }: { club: Club; angle: number; radius: number; onSelect: (slug: string) => void }) {
  const group = useRef<THREE.Group>(null!);
  const hovered = useUI((s) => s.hoveredClub === club.slug);
  const setHovered = useUI((s) => s.setHoveredClub);

  useFrame((_, dt) => {
    group.current.scale.setScalar(THREE.MathUtils.damp(group.current.scale.x, hovered ? 0.95 : 0.55, 7, dt));
    group.current.position.z = THREE.MathUtils.damp(group.current.position.z, hovered ? 1.2 : 0, 7, dt);
  });

  return (
    <group position={[Math.sin(angle) * radius, 0, Math.cos(angle) * radius]} rotation={[0, angle, 0]}>
      <group
        ref={group}
        scale={0.55}
        onPointerOver={(e) => { e.stopPropagation(); setHovered(club.slug); document.body.style.cursor = "pointer"; }}
        onPointerOut={() => { setHovered(null); document.body.style.cursor = ""; }}
        onClick={() => onSelect(club.slug)}
      >
        <Crest3D club={club} />
      </group>
    </group>
  );
}

function Ring({ clubs, onSelect, reduced }: { clubs: Club[]; onSelect: (slug: string) => void; reduced: boolean }) {
  const ring = useRef<THREE.Group>(null!);
  const n = clubs.length;
  const radius = Math.max(6, n * 0.5);

  useFrame(({ camera, pointer }, dt) => {
    const slug = useUI.getState().hoveredClub;
    const idx = slug ? clubs.findIndex((c) => c.slug === slug) : -1;
    if (idx >= 0) {
      // Rotate by the shortest way so the hovered club ends up facing the viewer.
      const target = -((idx / n) * Math.PI * 2);
      let diff = ((target - ring.current.rotation.y + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
      ring.current.rotation.y += diff * (1 - Math.exp(-dt * 3));
    } else if (!reduced) {
      ring.current.rotation.y += dt * 0.07;
    }
    camera.position.x += (pointer.x * 1.2 - camera.position.x) * 0.04;
    camera.position.y += (2.2 + pointer.y * 0.6 - camera.position.y) * 0.04;
    camera.lookAt(0, -1.6, 0);
  });

  return (
    <group ref={ring} position={[0, 0.2, 0]}>
      {clubs.map((c, i) => <CrestOnRing key={c.slug} club={c} angle={(i / n) * Math.PI * 2} radius={radius} onSelect={onSelect} />)}
    </group>
  );
}

export default function LandingScene({ clubs, onSelect }: { clubs: Club[]; onSelect: (slug: string) => void }) {
  const reduced = useReducedMotion();
  const radius = Math.max(6, clubs.length * 0.5);
  const starSize = useMemo<[number, number, number]>(() => [60, 30, 60], []);
  return (
    <div className="fixed inset-0 -z-0" aria-hidden>
      <Canvas dpr={[1, 1.5]} camera={{ position: [0, 2.2, radius + 6.5], fov: 45 }} gl={{ antialias: false }}>
        <color attach="background" args={["#05060a"]} />
        <Suspense fallback={null}>
          <ambientLight intensity={0.45} />
          <directionalLight position={[3, 6, 8]} intensity={1.8} />
          <HdriEnv file="/hdri/stadium_exterior_2k.hdr" intensity={0.8} />
          <Ring clubs={clubs} onSelect={onSelect} reduced={reduced} />
          <Starfield count={1600} size={starSize} />
          <Glow intensity={0.9} threshold={0.8} />
        </Suspense>
      </Canvas>
    </div>
  );
}
