"use client";
import { useMemo } from "react";
import { Billboard } from "@react-three/drei";
import * as THREE from "three";
import type { Club } from "@/lib/types";

/** A floating LED-style scoreboard (canvas texture) showing the club's name, founding year and honours. Always faces the camera. */
export function Scoreboard({ club, position = [0, 3.1, 0] }: { club: Club; position?: [number, number, number] }) {
  const tex = useMemo(() => {
    const W = 1024, H = 384;
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const g = c.getContext("2d")!;
    g.fillStyle = "#06070b"; g.fillRect(0, 0, W, H);
    g.strokeStyle = club.theme.primaryLight; g.lineWidth = 8; g.strokeRect(10, 10, W - 20, H - 20);
    g.textAlign = "center"; g.fillStyle = "#fff";
    g.font = "bold 92px sans-serif"; g.fillText(club.shortName.toUpperCase(), W / 2, 120);
    g.fillStyle = club.theme.accent; g.font = "bold 44px sans-serif";
    g.fillText(`EST. ${club.founded}  ·  ${club.stadium.name.toUpperCase()}`, W / 2, 180);
    const cols = club.honours;
    cols.forEach((h, i) => {
      const x = (W / (cols.length + 1)) * (i + 1);
      g.fillStyle = "#fff"; g.font = "bold 96px sans-serif"; g.fillText(String(h.value), x, 285);
      g.fillStyle = club.theme.primaryLight; g.font = "26px sans-serif"; g.fillText(h.label.toUpperCase(), x, 335);
    });
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }, [club]);

  return (
    <Billboard position={position} follow lockY>
      <mesh>
        <planeGeometry args={[3.2, 1.2]} />
        {/* toneMapped off + emissive map so it reads as a lit screen and picks up Bloom */}
        <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={1.1} toneMapped={false} />
      </mesh>
      <mesh position={[0, 0, -0.03]}>
        <boxGeometry args={[3.3, 1.3, 0.05]} />
        <meshStandardMaterial color="#10121a" metalness={0.8} roughness={0.4} />
      </mesh>
    </Billboard>
  );
}
