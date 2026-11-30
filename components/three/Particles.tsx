"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/** Confetti points in the given colours, drifting down and wrapping to the top. */
export function Confetti({ colors, count = 260, spread = [12, 8, 6], animate = true, size = 0.07 }: {
  colors: string[]; count?: number; spread?: [number, number, number]; animate?: boolean; size?: number;
}) {
  const ref = useRef<THREE.Points>(null!);
  const { positions, cols } = useMemo(() => {
    const p = new Float32Array(count * 3), c = new Float32Array(count * 3);
    const pal = colors.map((h) => new THREE.Color(h));
    for (let i = 0; i < count; i++) {
      p.set([(Math.random() - 0.5) * spread[0], (Math.random() - 0.5) * spread[1], (Math.random() - 0.5) * spread[2]], i * 3);
      pal[i % pal.length].toArray(c, i * 3);
    }
    return { positions: p, cols: c };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [count, colors.join(), spread.join()]);

  useFrame(({ clock }, dt) => {
    if (!animate) return;
    const arr = ref.current.geometry.attributes.position.array as Float32Array;
    const t = clock.elapsedTime, half = spread[1] / 2;
    for (let i = 0; i < count; i++) {
      arr[i * 3 + 1] -= dt * (0.25 + (i % 5) * 0.06);
      arr[i * 3] += Math.sin(t + i) * dt * 0.1;
      if (arr[i * 3 + 1] < -half) arr[i * 3 + 1] = half;
    }
    ref.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={ref} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={count} array={cols} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={size} vertexColors transparent opacity={0.9} sizeAttenuation depthWrite={false} />
    </points>
  );
}

/** Static star/dust field filling a box; optionally elongated along z for the tunnel. */
export function Starfield({ count = 1200, size = [40, 24, 40], center = [0, 0, 0], color = "#ffffff" }: {
  count?: number; size?: [number, number, number]; center?: [number, number, number]; color?: string;
}) {
  const positions = useMemo(() => {
    const p = new Float32Array(count * 3);
    for (let i = 0; i < count; i++)
      p.set(
        [center[0] + (Math.random() - 0.5) * size[0], center[1] + (Math.random() - 0.5) * size[1], center[2] + (Math.random() - 0.5) * size[2]],
        i * 3
      );
    return p;
  }, [count, size, center]);
  return (
    <points frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.05} color={color} transparent opacity={0.7} sizeAttenuation depthWrite={false} />
    </points>
  );
}
