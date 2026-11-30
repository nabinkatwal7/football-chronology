"use client";
/**
 * Club hero: a procedural stadium at night. The camera slowly orbits the pitch, reacts to the
 * pointer (parallax) and rises/pulls back as the page scrolls. Bloom makes the floodlights glow.
 * The render loop pauses when the hero is off-screen.
 */
import { Suspense, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import type { Club } from "@/lib/types";
import { Stadium } from "./Stadium";
import { Football } from "./Football";
import { Confetti, Starfield } from "./Particles";
import { Glow, StudioEnv, useOnScreen, useReducedMotion } from "./shared";

function CameraRig({ reduced }: { reduced: boolean }) {
  useFrame(({ camera, pointer, clock }) => {
    const s = Math.min(window.scrollY / window.innerHeight, 1.2); // 0 at top → ~1 once hero is scrolled past
    const a = reduced ? 0.6 : clock.elapsedTime * 0.07 + pointer.x * 0.25 + 0.4;
    const r = 15.5 - s * 3;
    camera.position.set(Math.sin(a) * r, 6.2 + s * 5 + pointer.y * 0.6, Math.cos(a) * r);
    camera.lookAt(0, 1.2, 0);
  });
  return null;
}

export default function ClubHeroScene({ club }: { club: Club }) {
  const reduced = useReducedMotion();
  const { ref, on } = useOnScreen<HTMLDivElement>();
  const confettiColors = useMemo(() => [club.theme.primaryLight, "#ffffff", club.theme.accent, club.theme.secondary], [club]);
  const starCenter = useMemo<[number, number, number]>(() => [0, 12, 0], []);
  const starSize = useMemo<[number, number, number]>(() => [70, 24, 70], []);
  const spread = useMemo<[number, number, number]>(() => [16, 9, 12], []);

  return (
    <div ref={ref} className="absolute inset-0" aria-hidden>
      <Canvas dpr={[1, 1.5]} frameloop={on ? "always" : "never"} camera={{ position: [0, 6.5, 15.5], fov: 50 }} gl={{ antialias: false }}>
        <color attach="background" args={["#05060a"]} />
        <fog attach="fog" args={["#05060a", 18, 48]} />
        <Suspense fallback={null}>
          <ambientLight intensity={0.35} />
          <pointLight position={[0, 6, 0]} intensity={30} color="#fff4d6" />
          <StudioEnv />
          <Stadium theme={club.theme} />
          <Float speed={reduced ? 0 : 1.5} floatIntensity={0.8}>
            <group position={[4.2, 2.4, 1.5]}><Football radius={0.55} spin={!reduced} /></group>
          </Float>
          <Confetti colors={confettiColors} spread={spread} animate={!reduced} count={320} />
          <Starfield count={900} center={starCenter} size={starSize} />
          <CameraRig reduced={reduced} />
          <Glow />
        </Suspense>
      </Canvas>
    </div>
  );
}
