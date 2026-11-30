"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Trophy built from a lathe profile (base, stem, bowl) plus torus handles. No model file:
 * realism comes from a clear-coated physical gold material reflecting the HDRI.
 */
export function Trophy({ color = "#e0b43a", spin = true, emissive = 0.05 }: { color?: string; spin?: boolean; emissive?: number }) {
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

  const mat = (
    <meshPhysicalMaterial
      color={color} emissive={color} emissiveIntensity={emissive}
      metalness={1} roughness={0.14} clearcoat={0.6} clearcoatRoughness={0.1} envMapIntensity={1.6}
      side={THREE.DoubleSide}
    />
  );
  return (
    <group ref={ref} position={[0, -1, 0]}>
      <mesh castShadow>
        <latheGeometry args={[profile, 64]} />
        {mat}
      </mesh>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.68, 1.6, 0]} castShadow>
          <torusGeometry args={[0.24, 0.045, 16, 32]} />
          {mat}
        </mesh>
      ))}
    </group>
  );
}

/** Trophy on a polished dark-marble plinth with a gold plate: a display piece for the hero. */
export function TrophyOnPlinth({ color, spin = true }: { color: string; spin?: boolean }) {
  return (
    <group>
      <mesh position={[0, 0.3, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.5, 0.6, 1.5]} />
        <meshPhysicalMaterial color="#14151c" roughness={0.18} metalness={0.15} clearcoat={1} clearcoatRoughness={0.05} />
      </mesh>
      <mesh position={[0, 0.62, 0]}>
        <boxGeometry args={[1.56, 0.04, 1.56]} />
        <meshPhysicalMaterial color={color} metalness={1} roughness={0.2} envMapIntensity={1.4} />
      </mesh>
      <group position={[0, 0.64 + 1, 0]}><Trophy color={color} spin={spin} /></group>
    </group>
  );
}
