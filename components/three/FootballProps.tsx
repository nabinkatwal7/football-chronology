"use client";
import { useMemo } from "react";
import * as THREE from "three";
import type { Category, Club } from "@/lib/types";
import { Crest3D } from "./Crest3D";
import { Football } from "./Football";
import { Trophy } from "./Trophy";

/**
 * Football-themed "fruit" for the Tree of Time, each normalised to roughly 0.7 units:
 *   founded -> the club badge        trophy -> gold cup            player -> the real match ball
 *   manager -> tactics board         record -> gold medal           rebrand -> club shirt
 *   stadium -> miniature stadium     financial -> stack of gold coins   historic -> vintage leather ball
 * Everything except the ball is built in code (no suitable free CC0 models exist for these).
 */

const GOLD = { color: "#e0b43a", metalness: 1, roughness: 0.2, envMapIntensity: 1.6 } as const;

/* ---------- canvas textures ---------- */

function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** 4-3-3 formation on a striped pitch: the manager's tactics board. */
function useBoardTexture(accent: string) {
  return useMemo(() => canvasTex(512, 340, (g) => {
    for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? "#1b6e36" : "#208040"; g.fillRect(0, (i * 340) / 10, 512, 34); }
    g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = 3;
    g.strokeRect(14, 14, 484, 312);
    g.beginPath(); g.moveTo(14, 170); g.lineTo(498, 170); g.stroke();
    g.beginPath(); g.arc(256, 170, 46, 0, Math.PI * 2); g.stroke();
    g.strokeRect(156, 14, 200, 62); g.strokeRect(156, 264, 200, 62);
    const dots = [[256, 290], [90, 240], [190, 245], [322, 245], [422, 240], [150, 190], [256, 200], [362, 190], [110, 120], [256, 100], [402, 120]];
    g.fillStyle = "#fff";
    dots.forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 10, 0, Math.PI * 2); g.fill(); });
    g.strokeStyle = accent; g.lineWidth = 4;
    [[110, 120, 140, 70], [256, 100, 256, 52], [402, 120, 372, 70]].forEach(([x1, y1, x2, y2]) => {
      g.setLineDash([8, 6]); g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke();
    });
    g.setLineDash([]);
    g.strokeStyle = "#ff5a5a"; g.lineWidth = 4;
    [[120, 40], [200, 60], [312, 60], [392, 40]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x - 8, y - 8); g.lineTo(x + 8, y + 8); g.moveTo(x + 8, y - 8); g.lineTo(x - 8, y + 8); g.stroke(); });
  }), [accent]);
}

/** Club shirt face from the club's theme (stripes or white-with-band) plus a back-of-shirt style number. */
function useShirtTexture(club: Club) {
  return useMemo(() => canvasTex(512, 420, (g) => {
    const t = club.theme;
    if (t.crest.style === "stripes") {
      for (let i = 0; i < 10; i++) { g.fillStyle = i % 2 ? t.secondary : t.primary; g.fillRect((i * 512) / 10, 0, 52, 420); }
    } else {
      g.fillStyle = "#f4f4f8"; g.fillRect(0, 0, 512, 420);
      g.fillStyle = t.primary; g.fillRect(0, 150, 512, 26);
    }
    g.fillStyle = t.accent; g.fillRect(0, 0, 512, 12);
    g.font = "bold 150px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.lineWidth = 10; g.strokeStyle = "rgba(0,0,0,.35)"; g.strokeText("10", 256, 250);
    g.fillStyle = t.crest.style === "stripes" ? "#fff" : t.primary; g.fillText("10", 256, 250);
  }), [club]);
}

/* ---------- individual props ---------- */

function Medal({ ribbonA, ribbonB }: { ribbonA: string; ribbonB: string }) {
  const star = useMemo(() => {
    const s = new THREE.Shape();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? 0.07 : 0.16, a = (i / 10) * Math.PI * 2 - Math.PI / 2;
      s[i ? "lineTo" : "moveTo"](Math.cos(a) * r, Math.sin(a) * r);
    }
    s.closePath();
    return new THREE.ExtrudeGeometry(s, { depth: 0.025, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 2 });
  }, []);
  return (
    <group position={[0, -0.05, 0]}>
      {/* ribbon: two angled strips meeting at the top */}
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.12, 0.5, 0]} rotation={[0, 0, s * -0.32]}>
          <boxGeometry args={[0.16, 0.62, 0.012]} />
          <meshStandardMaterial color={s < 0 ? ribbonA : ribbonB} roughness={0.7} />
        </mesh>
      ))}
      <mesh rotation={[Math.PI / 2, 0, 0]}><cylinderGeometry args={[0.3, 0.3, 0.05, 48]} /><meshPhysicalMaterial {...GOLD} clearcoat={0.5} /></mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.027]}><cylinderGeometry args={[0.235, 0.235, 0.012, 48]} /><meshPhysicalMaterial color="#b8892a" metalness={1} roughness={0.35} /></mesh>
      <mesh geometry={star} position={[0, 0, 0.034]}><meshPhysicalMaterial {...GOLD} /></mesh>
    </group>
  );
}

function TacticsBoard({ accent }: { accent: string }) {
  const tex = useBoardTexture(accent);
  return (
    <group rotation={[-0.12, 0, 0]}>
      <mesh><boxGeometry args={[0.98, 0.68, 0.05]} /><meshStandardMaterial color="#3b2a1d" roughness={0.6} /></mesh>
      <mesh position={[0, 0, 0.027]}>
        <planeGeometry args={[0.9, 0.6]} />
        <meshStandardMaterial map={tex} emissiveMap={tex} emissive="#ffffff" emissiveIntensity={0.35} roughness={0.5} />
      </mesh>
      <mesh position={[0.52, -0.26, 0.05]} rotation={[0, 0, 0.5]}><cylinderGeometry args={[0.014, 0.014, 0.3, 8]} /><meshStandardMaterial color="#e8e8ee" /></mesh>
    </group>
  );
}

const SHIRT_W = 1, SHIRT_H = 0.82;
function Shirt({ club }: { club: Club }) {
  const tex = useShirtTexture(club);
  const geo = useMemo(() => {
    const s = new THREE.Shape();
    s.moveTo(-0.12, 0.42); s.lineTo(-0.28, 0.4); s.lineTo(-0.5, 0.22); s.lineTo(-0.42, 0.08); s.lineTo(-0.28, 0.16);
    s.lineTo(-0.28, -0.4); s.lineTo(0.28, -0.4); s.lineTo(0.28, 0.16); s.lineTo(0.42, 0.08); s.lineTo(0.5, 0.22);
    s.lineTo(0.28, 0.4); s.lineTo(0.12, 0.42); s.quadraticCurveTo(0, 0.26, -0.12, 0.42);
    return new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 2 });
  }, []);
  // Extruded caps use raw x/y as UVs; remap so the canvas spans the shirt's bounding box.
  useMemo(() => { tex.repeat.set(1 / SHIRT_W, 1 / SHIRT_H); tex.offset.set(0.5, 0.5 - 0.01 / SHIRT_H - 0.01); tex.needsUpdate = true; }, [tex]);
  return (
    <mesh geometry={geo} position={[0, 0, -0.03]}>
      <meshStandardMaterial map={tex} roughness={0.75} side={THREE.DoubleSide} />
    </mesh>
  );
}

function CoinStack() {
  return (
    <group position={[0, -0.28, 0]}>
      {[0, 1, 2, 3, 4].map((i) => (
        <mesh key={i} position={[Math.sin(i * 2.1) * 0.012, 0.05 + i * 0.066, Math.cos(i * 1.7) * 0.012]} rotation={[0, i * 0.7, 0]}>
          <cylinderGeometry args={[0.27, 0.27, 0.058, 40]} />
          <meshPhysicalMaterial {...GOLD} />
        </mesh>
      ))}
      <mesh position={[0.34, 0.2, 0.1]} rotation={[0.2, 0.3, Math.PI / 2 - 0.5]}>
        <cylinderGeometry args={[0.2, 0.2, 0.05, 32]} /><meshPhysicalMaterial {...GOLD} />
      </mesh>
    </group>
  );
}

/** Miniature stadium: striped pitch, raked stands (a flattened lathe), a ring of roof and four floodlight masts. */
function MiniStadium({ club }: { club: Club }) {
  const pitch = useMemo(() => canvasTex(256, 160, (g) => {
    for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#1d7d3c" : "#25904a"; g.fillRect((i * 256) / 8, 0, 32, 160); }
    g.strokeStyle = "#fff"; g.lineWidth = 3; g.strokeRect(8, 8, 240, 144);
    g.beginPath(); g.moveTo(128, 8); g.lineTo(128, 152); g.stroke(); g.beginPath(); g.arc(128, 80, 22, 0, 7); g.stroke();
  }), []);
  const stands = useMemo(() => {
    const pts = [[0.5, 0], [0.62, 0.0], [0.82, 0.22], [0.9, 0.3], [0.9, 0.0]].map(([x, y]) => new THREE.Vector2(x, y));
    return new THREE.LatheGeometry(pts, 48);
  }, []);
  return (
    <group position={[0, -0.18, 0]} scale={0.7}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]} scale={[1, 0.62, 1]}>
        <circleGeometry args={[0.52, 40]} />
        <meshStandardMaterial map={pitch} roughness={0.9} />
      </mesh>
      <mesh geometry={stands} scale={[1.18, 1, 0.78]}>
        <meshStandardMaterial color={club.theme.seatColors[0]} emissive={club.theme.seatColors[1] ?? club.theme.primary} emissiveIntensity={0.25} roughness={0.7} side={THREE.DoubleSide} />
      </mesh>
      {[[-0.82, -0.52], [0.82, -0.52], [-0.82, 0.52], [0.82, 0.52]].map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position={[0, 0.3, 0]}><cylinderGeometry args={[0.012, 0.015, 0.6, 6]} /><meshStandardMaterial color="#9aa3b5" metalness={0.8} roughness={0.4} /></mesh>
          <mesh position={[0, 0.62, 0]}><boxGeometry args={[0.1, 0.06, 0.03]} /><meshStandardMaterial color="#fff" emissive="#fff4d6" emissiveIntensity={4} toneMapped={false} /></mesh>
        </group>
      ))}
    </group>
  );
}

/* ---------- selector ---------- */

export function FruitModel({ category, club }: { category: Category; club: Club }) {
  const t = club.theme;
  switch (category) {
    case "player":    return <Football radius={0.34} spin={false} />;
    case "historic":  return <Football radius={0.34} spin={false} tint="#a8825a" />; // aged leather
    case "trophy":    return <group scale={0.27} position={[0, 0.27, 0]}><Trophy color={t.accent} spin={false} emissive={0.5} /></group>;
    case "founded":   return <group scale={0.24}><Crest3D club={club} /></group>;
    case "manager":   return <TacticsBoard accent={t.accent} />;
    case "record":    return <Medal ribbonA={t.primary} ribbonB={t.secondary === "#ffffff" ? t.accent : t.secondary} />;
    case "rebrand":   return <Shirt club={club} />;
    case "financial": return <CoinStack />;
    case "stadium":   return <MiniStadium club={club} />;
  }
}
