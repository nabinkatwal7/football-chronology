"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

/** Procedural ball texture: white canvas with dark pentagon patches (no image download). */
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

export function Football({ radius = 1, spin = true }: { radius?: number; spin?: boolean }) {
  const ref = useRef<THREE.Mesh>(null!);
  const map = useBallTexture();
  useFrame((_, dt) => {
    if (!spin) return;
    ref.current.rotation.y += dt * 0.4;
    ref.current.rotation.x += dt * 0.1;
  });
  return (
    <mesh ref={ref} castShadow>
      <sphereGeometry args={[radius, 48, 48]} />
      <meshStandardMaterial map={map} roughness={0.4} metalness={0.05} />
    </mesh>
  );
}
