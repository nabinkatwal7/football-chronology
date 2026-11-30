"use client";
/** Quiet fixed backdrop (stars, confetti, a floating trophy and ball) for secondary pages. */
import { Suspense, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import type { Club } from "@/lib/types";
import { Trophy } from "./Trophy";
import { Football } from "./Football";
import { Confetti, Starfield } from "./Particles";
import { Glow, HdriEnv, useOnScreen, useReducedMotion } from "./shared";

function Parallax() {
  useFrame(({ camera, pointer }) => {
    camera.position.x += (pointer.x * 0.7 - camera.position.x) * 0.04;
    camera.position.y += (pointer.y * 0.4 - camera.position.y) * 0.04;
    camera.lookAt(0, 0, 0);
  });
  return null;
}

export default function AmbientScene({ club }: { club: Club }) {
  const reduced = useReducedMotion();
  const { ref, on } = useOnScreen<HTMLDivElement>();
  const colors = useMemo(() => [club.theme.primaryLight, "#ffffff", club.theme.accent], [club]);
  const spread = useMemo<[number, number, number]>(() => [16, 10, 8], []);
  const size = useMemo<[number, number, number]>(() => [40, 24, 30], []);
  return (
    <div ref={ref} className="fixed inset-0 z-0 pointer-events-none opacity-40 dark:opacity-100" aria-hidden>
      <Canvas dpr={[1, 1.5]} frameloop={on ? "always" : "never"} camera={{ position: [0, 0, 9], fov: 45 }} gl={{ antialias: false, alpha: true }}>
        <Suspense fallback={null}>
          <ambientLight intensity={0.5} />
          <directionalLight position={[3, 4, 5]} intensity={2} />
          <HdriEnv file={club.theme.hdri} intensity={0.8} />
          <Float speed={reduced ? 0 : 1.2} floatIntensity={1}>
            <group position={[5.5, -0.5, -2]} scale={0.9}><Trophy color={club.theme.accent} spin={!reduced} /></group>
          </Float>
          <Float speed={reduced ? 0 : 1.6} floatIntensity={1}>
            <group position={[-5.5, 1.2, -3]}><Football radius={0.9} spin={!reduced} /></group>
          </Float>
          <Confetti colors={colors} spread={spread} animate={!reduced} />
          <Starfield count={900} size={size} color={club.theme.primaryLight} />
          <Parallax />
          <Glow intensity={0.7} />
        </Suspense>
      </Canvas>
    </div>
  );
}
