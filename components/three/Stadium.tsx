"use client";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import type { ClubTheme } from "@/lib/types";

/**
 * Procedural stadium — no model files.
 *  - Pitch: a plane with a canvas texture (mown stripes + white markings).
 *  - Bowl: ~7,000 instanced seat boxes laid out on a superellipse ("rounded rectangle")
 *    in stacked rows, each tilted toward the pitch and coloured from the club's seat palette.
 *  - Roof: an extruded ring (outer superellipse with an inner hole).
 *  - Floodlights: four masts with emissive panels (picked up by Bloom) and additive light beams.
 */

const PITCH_W = 10.5, PITCH_H = 6.8;

/** Point on a superellipse; exponent n≈3 gives the squarish-but-rounded footprint of a stadium. */
function superellipse(a: number, b: number, theta: number, n = 3.2): [number, number] {
  const c = Math.cos(theta), s = Math.sin(theta);
  return [a * Math.sign(c) * Math.abs(c) ** (2 / n), b * Math.sign(s) * Math.abs(s) ** (2 / n)];
}

function usePitchTexture() {
  return useMemo(() => {
    const W = 1050, H = 680;
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const g = c.getContext("2d")!;
    for (let i = 0; i < 14; i++) { g.fillStyle = i % 2 ? "#1d7d3c" : "#23904a"; g.fillRect((i * W) / 14, 0, W / 14, H); }
    g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = 5;
    g.strokeRect(20, 20, W - 40, H - 40);
    g.beginPath(); g.moveTo(W / 2, 20); g.lineTo(W / 2, H - 20); g.stroke();
    g.beginPath(); g.arc(W / 2, H / 2, 90, 0, Math.PI * 2); g.stroke();
    g.strokeRect(20, H / 2 - 160, 165, 320); g.strokeRect(W - 185, H / 2 - 160, 165, 320);
    g.strokeRect(20, H / 2 - 75, 55, 150); g.strokeRect(W - 75, H / 2 - 75, 55, 150);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
    return t;
  }, []);
}

export const ROWS = 26, PER_ROW = 270;

/** Position of seat `j` in row `r`; shared with Crowd so spectators sit exactly on the seats. */
export function seatTransform(r: number, j: number): [number, number, number, number] {
  const k = 1 + r * 0.032;                // rows fan outward
  const gap = r === 12 ? 0.16 : 0;        // walkway between lower and upper tier
  const y = 0.12 + r * 0.075 + gap + r * r * 0.0016; // steeper higher up
  const th = (j / PER_ROW) * Math.PI * 2;
  const [x, z] = superellipse((PITCH_W / 2 + 0.9) * k, (PITCH_H / 2 + 0.8) * k, th);
  return [x, y, z, th];
}

function Seats({ palette }: { palette: string[] }) {
  const ref = useRef<THREE.InstancedMesh>(null!);
  useLayoutEffect(() => {
    const m = ref.current, dummy = new THREE.Object3D(), col = new THREE.Color();
    const pal = palette.map((h) => new THREE.Color(h));
    let i = 0;
    for (let r = 0; r < ROWS; r++) {
      for (let j = 0; j < PER_ROW; j++, i++) {
        const [x, y, z] = seatTransform(r, j);
        dummy.position.set(x, y, z);
        dummy.lookAt(0, y + 1.2, 0);
        dummy.updateMatrix();
        m.setMatrixAt(i, dummy.matrix);
        // Pseudo-random block pattern: neighbouring seats share a colour in small clumps.
        const noise = Math.abs(Math.sin(Math.floor(j / 3) * 12.9898 + Math.floor(r / 2) * 78.233) * 43758.5453) % 1;
        col.copy(pal[Math.floor(noise * pal.length) % pal.length]);
        m.setColorAt(i, col);
      }
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [palette]);

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, ROWS * PER_ROW]} frustumCulled={false}>
      <boxGeometry args={[0.1, 0.07, 0.09]} />
      <meshStandardMaterial roughness={0.6} metalness={0.1} />
    </instancedMesh>
  );
}

function Roof({ accent }: { accent: string }) {
  const geo = useMemo(() => {
    const ring = (a: number, b: number, rev = false) => {
      const pts: THREE.Vector2[] = [];
      for (let i = 0; i < 160; i++) {
        const th = ((rev ? -i : i) / 160) * Math.PI * 2;
        const [x, y] = superellipse(a, b, th);
        pts.push(new THREE.Vector2(x, y));
      }
      return pts;
    };
    const k = 1 + ROWS * 0.032;
    const shape = new THREE.Shape(ring((PITCH_W / 2 + 0.9) * k + 0.8, (PITCH_H / 2 + 0.8) * k + 0.8));
    shape.holes.push(new THREE.Path(ring((PITCH_W / 2 + 0.9) * 1.7, (PITCH_H / 2 + 0.8) * 1.7, true)));
    const g = new THREE.ExtrudeGeometry(shape, { depth: 0.06, bevelEnabled: false });
    g.rotateX(-Math.PI / 2);
    return g;
  }, []);
  return (
    <mesh geometry={geo} position={[0, 3.35, 0]}>
      <meshStandardMaterial color="#0d1017" metalness={0.2} roughness={0.9} emissive={accent} emissiveIntensity={0.02} side={THREE.DoubleSide} />
    </mesh>
  );
}

export function Floodlight({ position, color, beam = 10, beamOpacity = 0.05 }: { position: [number, number, number]; color: string; beam?: number; beamOpacity?: number }) {
  const beamRef = useRef<THREE.Mesh>(null!);
  const cone = useMemo(() => {
    const g = new THREE.ConeGeometry(beam * 0.22, beam, 28, 1, true);
    g.translate(0, -beam / 2, 0);   // apex at origin, base `beam` units below
    g.rotateX(-Math.PI / 2);        // beam axis now +Z (so lookAt aims it)
    return g;
  }, [beam]);
  useLayoutEffect(() => { beamRef.current.lookAt(0, 3, 0); }, []);
  return (
    <group position={position}>
      <mesh position={[0, -position[1] / 2, 0]}>
        <cylinderGeometry args={[0.05, 0.08, position[1], 8]} />
        <meshStandardMaterial color="#8892a6" metalness={0.8} roughness={0.4} />
      </mesh>
      <mesh>
        <boxGeometry args={[0.7, 0.4, 0.12]} />
        {/* emissive > 1 so the Bloom pass picks it up */}
        <meshStandardMaterial color="#ffffff" emissive={color} emissiveIntensity={4} toneMapped={false} />
      </mesh>
      <mesh ref={beamRef} geometry={cone}>
        <meshBasicMaterial color={color} transparent opacity={beamOpacity} blending={THREE.AdditiveBlending} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

export function Stadium({ theme }: { theme: ClubTheme }) {
  const pitch = usePitchTexture();
  const palette = useMemo(() => theme.seatColors, [theme]);
  const towers: [number, number, number][] = [[-13, 6.5, -9], [13, 6.5, -9], [-13, 6.5, 9], [13, 6.5, 9]];
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[PITCH_W, PITCH_H]} />
        <meshStandardMaterial map={pitch} roughness={0.9} />
      </mesh>
      {/* Surrounding concourse floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.02, 0]}>
        <circleGeometry args={[26, 48]} />
        <meshStandardMaterial color="#0b0d14" roughness={1} />
      </mesh>
      <Seats palette={palette} />
      <Roof accent={theme.accent} />
      {towers.map((p, i) => <Floodlight key={i} position={p} color="#fff4d6" />)}
    </group>
  );
}
