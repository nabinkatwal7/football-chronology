"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/** Trophy built from a lathe profile (base + stem + cup) and two torus handles. No model file needed. */
export function Trophy({ color = "#f5c451", spin = true, emissive = 0.15 }: { color?: string; spin?: boolean; emissive?: number }) {
  const ref = useRef<THREE.Group>(null!);
  const profile = useMemo(
    () =>
      [
        [0.0, 0.0], [0.6, 0.0], [0.6, 0.12], [0.3, 0.2], [0.14, 0.35], [0.12, 0.9],
        [0.35, 1.0], [0.55, 1.5], [0.62, 2.0], [0.55, 2.0], [0.0, 1.3],
      ].map(([x, y]) => new THREE.Vector2(x, y)),
    []
  );
  useFrame((_, dt) => { if (spin) ref.current.rotation.y += dt * 0.6; });
  return (
    <group ref={ref} position={[0, -1, 0]}>
      <mesh>
        <latheGeometry args={[profile, 40]} />
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={emissive} metalness={1} roughness={0.18} side={THREE.DoubleSide} />
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.68, 1.6, 0]}>
          <torusGeometry args={[0.24, 0.045, 12, 28]} />
          <meshStandardMaterial color={color} metalness={1} roughness={0.22} />
        </mesh>
      ))}
    </group>
  );
}
