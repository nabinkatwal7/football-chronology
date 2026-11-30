"use client";
/**
 * Three.js scenes (React Three Fiber).
 *
 * HeroScene   – a slowly spinning football, floating gold trophy and confetti particles.
 * AccentScene – a small fixed-position scene whose model changes with the era in view.
 *
 * Performance notes:
 *  - dpr capped at [1, 1.5]
 *  - the render loop is paused ("never") whenever the canvas is off-screen
 *  - everything is built procedurally (no texture/model downloads)
 *  - reduced-motion users get a static, non-rotating scene
 */
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Environment, OrbitControls } from "@react-three/drei";
import * as THREE from "three";

/* ---------- helpers ---------- */

function useReducedMotion() {
  const [r, setR] = useState(false);
  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    setR(m.matches);
    const f = () => setR(m.matches);
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, []);
  return r;
}

/** Only run the render loop while the wrapper is on screen. */
function useInView<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(true);
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting));
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return { ref, inView };
}

/** Procedural football texture: white canvas with black pentagon patches. Replaces useTexture of a file. */
function useBallTexture() {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 1024; c.height = 512;
    const g = c.getContext("2d")!;
    g.fillStyle = "#f5f5f5"; g.fillRect(0, 0, c.width, c.height);
    g.fillStyle = "#15151c";
    for (let y = 0; y < 4; y++)
      for (let x = 0; x < 8; x++) {
        const cx = x * 128 + (y % 2) * 64 + 64, cy = y * 128 + 64, r = 30;
        g.beginPath();
        for (let i = 0; i < 5; i++) {
          const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
          g[i ? "lineTo" : "moveTo"](cx + Math.cos(a) * r, cy + Math.sin(a) * r);
        }
        g.closePath(); g.fill();
      }
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, []);
}

/* ---------- models ---------- */

function Football({ spin }: { spin: boolean }) {
  const ref = useRef<THREE.Mesh>(null!);
  const map = useBallTexture();
  useFrame((_, dt) => { if (spin) { ref.current.rotation.y += dt * 0.35; ref.current.rotation.x += dt * 0.08; } });
  return (
    <mesh ref={ref} castShadow>
      <sphereGeometry args={[1.25, 48, 48]} />
      <meshStandardMaterial map={map} roughness={0.45} metalness={0.05} />
    </mesh>
  );
}

/** Trophy built from a lathe profile (cup + stem + base) – no model file needed. */
function Trophy({ color = "#f5c451", spin = true }: { color?: string; spin?: boolean }) {
  const ref = useRef<THREE.Group>(null!);
  const profile = useMemo(
    () => [
      [0.0, 0.0], [0.6, 0.0], [0.6, 0.12], [0.3, 0.2], [0.14, 0.35], [0.12, 0.9],
      [0.35, 1.0], [0.55, 1.5], [0.62, 2.0], [0.55, 2.0], [0.0, 1.3],
    ].map(([x, y]) => new THREE.Vector2(x, y)),
    []
  );
  useFrame((_, dt) => { if (spin) ref.current.rotation.y += dt * 0.6; });
  return (
    <group ref={ref} position={[0, -1, 0]}>
      <mesh>
        <latheGeometry args={[profile, 32]} />
        <meshStandardMaterial color={color} metalness={1} roughness={0.2} side={THREE.DoubleSide} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.66, 1.6, 0]} rotation={[0, 0, 0]}>
          <torusGeometry args={[0.22, 0.04, 12, 24]} />
          <meshStandardMaterial color={color} metalness={1} roughness={0.25} />
        </mesh>
      ))}
    </group>
  );
}

/** Simple stadium silhouette: a pitch, a bowl made of a tapered cylinder and four floodlight masts. */
function Stadium({ color = "#38bdf8", spin = true }: { color?: string; spin?: boolean }) {
  const ref = useRef<THREE.Group>(null!);
  useFrame((_, dt) => { if (spin) ref.current.rotation.y += dt * 0.4; });
  return (
    <group ref={ref} position={[0, -0.6, 0]} scale={0.9}>
      <mesh position={[0, 0.02, 0]}>
        <boxGeometry args={[2.2, 0.04, 1.4]} />
        <meshStandardMaterial color="#1f7a3a" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.35, 0]}>
        <cylinderGeometry args={[1.9, 1.3, 0.7, 40, 1, true]} />
        <meshStandardMaterial color={color} metalness={0.4} roughness={0.5} side={THREE.DoubleSide} />
      </mesh>
      {[[-1.5, -1], [1.5, -1], [-1.5, 1], [1.5, 1]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 0.9, 0]}><cylinderGeometry args={[0.03, 0.03, 1.8]} /><meshStandardMaterial color="#cbd5e1" /></mesh>
          <mesh position={[0, 1.8, 0]}><boxGeometry args={[0.3, 0.15, 0.08]} /><meshStandardMaterial emissive="#fff7cc" emissiveIntensity={2} color="#fff" /></mesh>
        </group>
      ))}
    </group>
  );
}

/** Confetti in club colours, drifting downward and wrapping around. */
function Confetti({ count = 220, animate = true }: { count?: number; animate?: boolean }) {
  const ref = useRef<THREE.Points>(null!);
  const { positions, colors } = useMemo(() => {
    const p = new Float32Array(count * 3), c = new Float32Array(count * 3);
    const palette = ["#d4202f", "#ffffff", "#f5c451", "#ff4655"].map((h) => new THREE.Color(h));
    for (let i = 0; i < count; i++) {
      p.set([(Math.random() - 0.5) * 12, (Math.random() - 0.5) * 8, (Math.random() - 0.5) * 6], i * 3);
      palette[i % palette.length].toArray(c, i * 3);
    }
    return { positions: p, colors: c };
  }, [count]);

  useFrame((_, dt) => {
    if (!animate) return;
    const arr = ref.current.geometry.attributes.position.array as Float32Array;
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] -= dt * (0.25 + (i % 5) * 0.06);
      arr[i * 3] += Math.sin(performance.now() / 1000 + i) * dt * 0.1;
      if (arr[i * 3 + 1] < -4) arr[i * 3 + 1] = 4;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={count} array={colors} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.07} vertexColors transparent opacity={0.9} sizeAttenuation depthWrite={false} />
    </points>
  );
}

/** Gentle mouse-parallax: OrbitControls is disabled for user input, we just nudge the camera. */
function Parallax() {
  useFrame(({ camera, pointer }) => {
    camera.position.x += (pointer.x * 0.6 - camera.position.x) * 0.04;
    camera.position.y += (pointer.y * 0.4 - camera.position.y) * 0.04;
    camera.lookAt(0, 0, 0);
  });
  return <OrbitControls enabled={false} />;
}

/* ---------- exported scenes ---------- */

export function HeroScene() {
  const reduced = useReducedMotion();
  const { ref, inView } = useInView<HTMLDivElement>();
  return (
    <div ref={ref} className="absolute inset-0" aria-hidden>
      <Canvas
        dpr={[1, 1.5]}
        frameloop={inView ? "always" : "never"}
        camera={{ position: [0, 0, 6.5], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={0.5} />
          <directionalLight position={[4, 5, 3]} intensity={1.6} />
          <Environment preset="city" />
          <Float speed={reduced ? 0 : 1.4} rotationIntensity={0.3} floatIntensity={0.8}>
            <group position={[2.6, 0.1, 0]}><Football spin={!reduced} /></group>
          </Float>
          <Float speed={reduced ? 0 : 1.2} floatIntensity={1}>
            <group position={[-3.6, 0.2, -1]} scale={0.8}><Trophy spin={!reduced} /></group>
          </Float>
          <Confetti animate={!reduced} />
          {!reduced && <Parallax />}
        </Suspense>
      </Canvas>
    </div>
  );
}

/** Era → model + tint. Trophy for eras of silverware, stadium for ground-building eras. */
export function accentFor(decade: number | null): { kind: "trophy" | "stadium" | "ball"; color: string } {
  if (decade === null) return { kind: "ball", color: "#ffffff" };
  if (decade < 1930) return { kind: "stadium", color: "#c0845a" }; // early wooden grounds
  if (decade < 1970) return { kind: "trophy", color: "#cd7f32" };  // bronze era
  if (decade < 2000) return { kind: "trophy", color: "#e5e7eb" };  // silver era
  return { kind: "trophy", color: "#f5c451" };                      // gold era
}

export function AccentScene({ decade }: { decade: number | null }) {
  const reduced = useReducedMotion();
  const { ref, inView } = useInView<HTMLDivElement>();
  const { kind, color } = accentFor(decade);
  return (
    <div ref={ref} className="fixed right-2 bottom-24 w-36 h-44 z-30 pointer-events-none hidden xl:block" aria-hidden>
      <Canvas dpr={[1, 1.5]} frameloop={inView ? "always" : "never"} camera={{ position: [0, 0.6, 5], fov: 40 }} gl={{ alpha: true }}>
        <Suspense fallback={null}>
          <ambientLight intensity={0.7} />
          <directionalLight position={[3, 4, 3]} intensity={1.4} />
          <Environment preset="city" />
          <Float speed={reduced ? 0 : 2} floatIntensity={0.6}>
            {kind === "trophy" && <Trophy color={color} spin={!reduced} />}
            {kind === "stadium" && <Stadium color={color} spin={!reduced} />}
            {kind === "ball" && <Football spin={!reduced} />}
          </Float>
        </Suspense>
      </Canvas>
    </div>
  );
}
