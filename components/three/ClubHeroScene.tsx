"use client";
/**
 * Club hero with two switchable views:
 *  - "pitch": ground level inside a real stadium photo (HDRI with projected ground). The real PBR
 *    football sits on the spot, a trophy on a marble plinth beside it, a regulation goal with net
 *    behind, waving club flags and contact shadows. The camera sweeps in a slow arc.
 *  - "bowl": an aerial orbit over the procedural stadium (instanced seats, ~3,000 animated
 *    spectators doing a wave, floodlights, a floating scoreboard), lit by the same HDRI.
 * The render loop pauses when the hero is off-screen.
 */
import { Suspense, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Float } from "@react-three/drei";
import type { Club } from "@/lib/types";
import { Stadium } from "./Stadium";
import { Crowd } from "./Crowd";
import { Scoreboard } from "./Scoreboard";
import { Football } from "./Football";
import { TrophyOnPlinth } from "./Trophy";
import { GoalPost } from "./GoalPost";
import { Flag } from "./Flag";
import { Confetti, Starfield } from "./Particles";
import { Glow, HdriEnv, useOnScreen, useReducedMotion } from "./shared";

export type HeroView = "pitch" | "bowl";

function CameraRig({ view, reduced }: { view: HeroView; reduced: boolean }) {
  useFrame(({ camera, pointer, clock }) => {
    const s = Math.min(window.scrollY / window.innerHeight, 1.2); // scroll lifts and pulls the camera back
    const t = reduced ? 0 : clock.elapsedTime;
    if (view === "pitch") {
      // Pendulum arc in front of the goal so the net stays behind the ball.
      const a = Math.sin(t * 0.15) * 0.9 + pointer.x * 0.25;
      const r = 6.2 + s * 3;
      camera.position.set(Math.sin(a) * r, 1.5 + s * 2.5 + pointer.y * 0.3, Math.cos(a) * r + 0.5);
      camera.lookAt(0, 2.3 + s, -1); // aims above the ball so it sits in the lower third, under the headline
    } else {
      const a = reduced ? 0.6 : t * 0.07 + pointer.x * 0.25 + 0.4;
      const r = 17 - s * 3;
      camera.position.set(Math.sin(a) * r, 9 + s * 5 + pointer.y * 0.6, Math.cos(a) * r);
      camera.lookAt(0, 0.5, 0);
    }
  });
  return null;
}

function PitchView({ club, reduced }: { club: Club; reduced: boolean }) {
  const confetti = useMemo(() => [club.theme.primaryLight, "#ffffff", club.theme.accent], [club]);
  const spread = useMemo<[number, number, number]>(() => [14, 7, 10], []);
  return (
    <>
      <HdriEnv file={club.theme.hdri} background ground intensity={0.9} bgIntensity={0.55} />
      <GoalPost position={[0, 0, -11]} />
      <Float speed={reduced ? 0 : 1.2} floatIntensity={0.15} rotationIntensity={0}>
        <group position={[0, 0.65, 0]}><Football radius={0.65} spin={!reduced} /></group>
      </Float>
      <group position={[-2.6, 0, -0.5]}><TrophyOnPlinth color={club.theme.accent} spin={!reduced} /></group>
      <Flag theme={club.theme} position={[-5.5, 0, -4]} animate={!reduced} />
      <Flag theme={club.theme} position={[5.5, 0, -4]} animate={!reduced} />
      <ContactShadows position={[0, 0.01, 0]} opacity={0.55} scale={24} blur={2.6} far={5} />
      <Confetti colors={confetti} spread={spread} count={200} animate={!reduced} size={0.05} />
    </>
  );
}

function BowlView({ club, reduced }: { club: Club; reduced: boolean }) {
  const starCenter = useMemo<[number, number, number]>(() => [0, 12, 0], []);
  const starSize = useMemo<[number, number, number]>(() => [70, 24, 70], []);
  return (
    <>
      <color attach="background" args={["#05060a"]} />
      <fog attach="fog" args={["#05060a", 20, 52]} />
      <HdriEnv file={club.theme.hdri} intensity={0.6} />
      <pointLight position={[0, 6, 0]} intensity={30} color="#fff4d6" />
      <Stadium theme={club.theme} />
      <Crowd theme={club.theme} animate={!reduced} />
      <Scoreboard club={club} />
      <Float speed={reduced ? 0 : 1.5} floatIntensity={0.8}>
        <group position={[4.2, 2.4, 1.5]}><Football radius={0.55} spin={!reduced} /></group>
      </Float>
      <Starfield count={900} center={starCenter} size={starSize} />
    </>
  );
}

export default function ClubHeroScene({ club, view }: { club: Club; view: HeroView }) {
  const reduced = useReducedMotion();
  const { ref, on } = useOnScreen<HTMLDivElement>();
  return (
    <div ref={ref} className="absolute inset-0" aria-hidden>
      <Canvas
        key={view /* fresh GL scene per view so background/fog/environment never leak between them */}
        dpr={[1, 1.5]}
        frameloop={on ? "always" : "never"}
        camera={{ position: [0, 1.6, 6.5], fov: view === "pitch" ? 55 : 50 }}
        gl={{ antialias: false }}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={0.25} />
          <directionalLight position={[3, 8, 6]} intensity={view === "pitch" ? 3 : 1.4} />
          {view === "pitch" ? <PitchView club={club} reduced={reduced} /> : <BowlView club={club} reduced={reduced} />}
          <CameraRig view={view} reduced={reduced} />
          <Glow intensity={view === "pitch" ? 0.35 : 0.6} threshold={view === "pitch" ? 1.2 : 0.8} />
        </Suspense>
      </Canvas>
    </div>
  );
}
