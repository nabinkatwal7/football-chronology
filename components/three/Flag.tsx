"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { ClubTheme } from "@/lib/types";

function useFlagTexture(theme: ClubTheme) {
  return useMemo(() => {
    const W = 512, H = 320;
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const g = c.getContext("2d")!;
    if (theme.crest.style === "stripes") {
      for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? theme.secondary : theme.primary; g.fillRect((i * W) / 8, 0, W / 8, H); }
    } else {
      g.fillStyle = "#f7f7fb"; g.fillRect(0, 0, W, H);
      g.fillStyle = theme.primary; g.fillRect(0, H * 0.4, W, H * 0.2);
    }
    g.fillStyle = theme.accent; g.fillRect(0, 0, W, 14); g.fillRect(0, H - 14, W, 14);
    g.font = "bold 120px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.lineWidth = 8; g.strokeStyle = "rgba(0,0,0,.45)"; g.strokeText(theme.crest.initials, W / 2, H / 2);
    g.fillStyle = theme.crest.style === "stripes" ? "#fff" : theme.primary;
    g.fillText(theme.crest.initials, W / 2, H / 2 + (theme.crest.style === "stripes" ? 0 : 0));
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }, [theme]);
}

/** Corner-flag style banner: a pole and a cloth plane whose vertices ripple like wind-blown fabric (animated on the CPU, ~400 vertices). */
export function Flag({ theme, position, height = 4.2, animate = true }: { theme: ClubTheme; position: [number, number, number]; height?: number; animate?: boolean }) {
  const cloth = useRef<THREE.Mesh>(null!);
  const map = useFlagTexture(theme);
  const W = 2.2, H = 1.4;
  const geo = useMemo(() => new THREE.PlaneGeometry(W, H, 24, 14), []);
  const base = useMemo(() => Float32Array.from(geo.attributes.position.array as ArrayLike<number>), [geo]);

  useFrame(({ clock }) => {
    if (!animate) return;
    const t = clock.elapsedTime;
    const pos = geo.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < pos.count; i++) {
      const x = base[i * 3], y = base[i * 3 + 1];
      const k = (x + W / 2) / W; // 0 at the pole (pinned), 1 at the free edge
      pos.setZ(i, Math.sin(x * 3.2 - t * 3 + y * 1.4) * 0.14 * k + Math.sin(t * 1.3 + x) * 0.04 * k);
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  });

  return (
    <group position={position}>
      <mesh position={[0, height / 2, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.05, height, 12]} />
        <meshPhysicalMaterial color="#d8d8de" metalness={1} roughness={0.25} />
      </mesh>
      <mesh position={[0, height + 0.02, 0]}><sphereGeometry args={[0.08, 16, 16]} /><meshPhysicalMaterial color={theme.accent} metalness={1} roughness={0.2} /></mesh>
      <mesh ref={cloth} geometry={geo} position={[W / 2 + 0.04, height - H / 2 - 0.1, 0]} castShadow>
        <meshStandardMaterial map={map} side={THREE.DoubleSide} roughness={0.85} />
      </mesh>
    </group>
  );
}
