"use client";
/**
 * Landing: every club in the registry is a spinning 3D crest on a glowing plinth, surrounded by
 * its own colour of confetti and an orbiting ball. Hovering (3D crest or the matching HTML card)
 * scales it up and clicking navigates. On narrow viewports the crests stack vertically.
 */
import { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";
import type { Club } from "@/lib/types";
import { useUI } from "@/lib/store";
import { Crest3D } from "./Crest3D";
import { Football } from "./Football";
import { Confetti, Starfield } from "./Particles";
import { Glow, HdriEnv, useReducedMotion } from "./shared";

function ClubPedestal({ club, position, onSelect, reduced }: {
  club: Club; position: [number, number, number]; onSelect: (slug: string) => void; reduced: boolean;
}) {
  const group = useRef<THREE.Group>(null!);
  const orbit = useRef<THREE.Group>(null!);
  const hovered = useUI((s) => s.hoveredClub === club.slug);
  const setHovered = useUI((s) => s.setHoveredClub);
  const colors = useMemo(() => [club.theme.primaryLight, club.theme.secondary, club.theme.accent], [club]);
  const spread = useMemo<[number, number, number]>(() => [5, 6, 3], []);

  useFrame(({ pointer }, dt) => {
    const target = hovered ? 1.22 : 1;
    group.current.scale.setScalar(THREE.MathUtils.damp(group.current.scale.x, target, 6, dt));
    // Slow spin; when hovered, turn to face the viewer a little more slowly.
    if (!reduced) group.current.rotation.y += dt * (hovered ? 0.35 : 0.8);
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, -pointer.y * 0.2, 4, dt);
    if (!reduced) orbit.current.rotation.y += dt * 0.9;
  });

  return (
    <group position={position}>
      <Float speed={reduced ? 0 : 1.6} floatIntensity={0.6} rotationIntensity={0.1}>
        <group
          ref={group}
          onPointerOver={(e) => { e.stopPropagation(); setHovered(club.slug); document.body.style.cursor = "pointer"; }}
          onPointerOut={() => { setHovered(null); document.body.style.cursor = ""; }}
          onClick={() => onSelect(club.slug)}
        >
          <Crest3D club={club} />
        </group>
        <group ref={orbit}>
          <group position={[2.1, 0.2, 0]}><Football radius={0.22} spin={!reduced} /></group>
        </group>
      </Float>
      {/* Glowing plinth ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.1, 0]}>
        <ringGeometry args={[1.5, 1.75, 64]} />
        <meshStandardMaterial color="#000" emissive={club.theme.primaryLight} emissiveIntensity={hovered ? 4 : 1.6} toneMapped={false} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -2.12, 0]}>
        <circleGeometry args={[1.5, 64]} />
        <meshStandardMaterial color="#0a0b12" metalness={0.9} roughness={0.2} />
      </mesh>
      <Confetti colors={colors} spread={spread} count={90} animate={!reduced} size={0.06} />
      <pointLight position={[0, 0, 3]} intensity={hovered ? 40 : 14} color={club.theme.primaryLight} />
    </group>
  );
}

function Layout({ clubs, onSelect, reduced }: { clubs: Club[]; onSelect: (s: string) => void; reduced: boolean }) {
  const { viewport } = useThree();
  const stacked = viewport.width < 8;
  const positions = clubs.map((_, i): [number, number, number] => {
    const t = i - (clubs.length - 1) / 2;
    return stacked ? [0, -t * 3.6, 0] : [t * Math.min(5, viewport.width * 0.3), 0, 0];
  });
  // Gentle camera parallax from pointer position.
  useFrame(({ camera, pointer }) => {
    camera.position.x += (pointer.x * 0.8 - camera.position.x) * 0.04;
    camera.position.y += (pointer.y * 0.5 - camera.position.y) * 0.04;
    camera.lookAt(0, 0, 0);
  });
  return (
    <>
      {clubs.map((c, i) => <ClubPedestal key={c.slug} club={c} position={positions[i]} onSelect={onSelect} reduced={reduced} />)}
    </>
  );
}

export default function LandingScene({ clubs, onSelect }: { clubs: Club[]; onSelect: (slug: string) => void }) {
  const reduced = useReducedMotion();
  const starSize = useMemo<[number, number, number]>(() => [40, 24, 30], []);
  return (
    <div className="fixed inset-0 -z-0" aria-hidden>
      <Canvas dpr={[1, 1.5]} camera={{ position: [0, 0, 10], fov: 45 }} gl={{ antialias: false }}>
        <color attach="background" args={["#05060a"]} />
        <Suspense fallback={null}>
          <ambientLight intensity={0.4} />
          <directionalLight position={[3, 5, 6]} intensity={1.5} />
          <HdriEnv file="/hdri/stadium_exterior_2k.hdr" intensity={0.7} />
          <Layout clubs={clubs} onSelect={onSelect} reduced={reduced} />
          <Starfield count={1500} size={starSize} />
          <Glow intensity={1.1} />
        </Suspense>
      </Canvas>
    </div>
  );
}
