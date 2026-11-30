"use client";
/**
 * Timeline backdrop: a fixed full-screen "time tunnel". Every visible event is a glowing 3D object
 * (shape depends on its category) placed along a helix running into the screen. The event
 * currently in view pulls the camera forward to it, so scrolling the HTML timeline flies you
 * through the club's history. The camera index is damped so filters/jumps glide instead of snap.
 */
import { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Line } from "@react-three/drei";
import * as THREE from "three";
import type { Category, ClubTheme, TimelineEvent } from "@/lib/types";
import { CATEGORIES } from "@/lib/utils";
import { useUI } from "@/lib/store";
import { Trophy } from "./Trophy";
import { Starfield } from "./Particles";
import { Glow, StudioEnv, useReducedMotion } from "./shared";

const SPACING = 5;
const nodePos = (i: number) => new THREE.Vector3(Math.cos(i * 0.9) * 3.6, Math.sin(i * 0.9) * 2.1, -i * SPACING);

/** One geometry per category so the tunnel reads at a glance. */
function CategoryGeometry({ category }: { category: Category }) {
  switch (category) {
    case "stadium":   return <torusGeometry args={[0.55, 0.22, 16, 40]} />;
    case "player":    return <icosahedronGeometry args={[0.55, 1]} />;
    case "manager":   return <coneGeometry args={[0.5, 1.1, 5]} />;
    case "record":    return <octahedronGeometry args={[0.65]} />;
    case "rebrand":   return <dodecahedronGeometry args={[0.55]} />;
    case "financial": return <cylinderGeometry args={[0.55, 0.55, 0.16, 32]} />;
    case "historic":  return <torusKnotGeometry args={[0.4, 0.14, 80, 12]} />;
    default:          return <boxGeometry args={[0.8, 0.8, 0.8]} />; // founded
  }
}

function Node({ event, index, theme, reduced }: { event: TimelineEvent; index: number; theme: ClubTheme; reduced: boolean }) {
  const group = useRef<THREE.Group>(null!);
  const mat = useRef<THREE.MeshStandardMaterial>(null!);
  const pos = useMemo(() => nodePos(index), [index]);
  const color = CATEGORIES[event.category].color;

  useFrame((_, dt) => {
    // Read the active id imperatively so 30+ nodes don't re-render on every scroll step.
    const active = useUI.getState().activeEventId === event.id;
    group.current.scale.setScalar(THREE.MathUtils.damp(group.current.scale.x, active ? 1.3 : 1, 5, dt));
    if (mat.current) mat.current.emissiveIntensity = THREE.MathUtils.damp(mat.current.emissiveIntensity, active ? 1.3 : 0.5, 5, dt);
    if (!reduced) { group.current.rotation.y += dt * (active ? 1.2 : 0.4); group.current.rotation.x += dt * 0.15; }
  });

  return (
    <group position={pos}>
      <group ref={group}>
        {event.category === "trophy" ? (
          <group scale={0.4}><Trophy color={theme.accent} spin={false} emissive={0.6} /></group>
        ) : (
          <mesh>
            <CategoryGeometry category={event.category} />
            <meshStandardMaterial ref={mat} color={color} emissive={color} emissiveIntensity={0.5} metalness={0.6} roughness={0.25} toneMapped={false} />
          </mesh>
        )}
      </group>
    </group>
  );
}

function Rig({ events, reduced }: { events: TimelineEvent[]; reduced: boolean }) {
  const idxF = useRef(0);
  useFrame(({ camera, pointer, clock }, dt) => {
    const id = useUI.getState().activeEventId;
    const target = Math.max(0, events.findIndex((e) => e.id === id));
    idxF.current = THREE.MathUtils.damp(idxF.current, target, reduced ? 20 : 2.5, dt);
    const z = -idxF.current * SPACING + 4;
    const sway = reduced ? 0 : Math.sin(clock.elapsedTime * 0.4) * 0.25;
    camera.position.set(pointer.x * 0.5 + sway, pointer.y * 0.3, z);
    camera.lookAt(0, 0, z - 10);
  });
  return null;
}

export default function TimelineBackdrop({ events, theme, active }: { events: TimelineEvent[]; theme: ClubTheme; active: boolean }) {
  const reduced = useReducedMotion();
  const points = useMemo(() => events.map((_, i) => nodePos(i)), [events]);
  const length = Math.max(events.length * SPACING, 10);
  const starCenter = useMemo<[number, number, number]>(() => [0, 0, -length / 2], [length]);
  const starSize = useMemo<[number, number, number]>(() => [28, 18, length + 30], [length]);

  return (
    <div
      className={`fixed inset-0 z-0 pointer-events-none transition-opacity duration-700 opacity-0 ${active ? "!opacity-30 dark:!opacity-100" : ""}`}
      aria-hidden
    >
      <Canvas dpr={[1, 1.5]} frameloop={active ? "always" : "never"} camera={{ position: [0, 0, 4], fov: 60, far: 400 }} gl={{ antialias: false, alpha: true }}>
        <Suspense fallback={null}>
          <ambientLight intensity={0.5} />
          <directionalLight position={[2, 3, 4]} intensity={2} />
          <StudioEnv />
          {points.length > 1 && <Line points={points} color={theme.primaryLight} lineWidth={1.5} transparent opacity={0.5} />}
          {events.map((e, i) => <Node key={e.id} event={e} index={i} theme={theme} reduced={reduced} />)}
          <Starfield count={1400} center={starCenter} size={starSize} color={theme.primaryLight} />
          <Rig events={events} reduced={reduced} />
          <Glow intensity={0.8} />
        </Suspense>
      </Canvas>
    </div>
  );
}
