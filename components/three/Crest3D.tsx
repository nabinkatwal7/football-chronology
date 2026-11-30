"use client";
import { useEffect, useMemo, useState } from "react";
import * as THREE from "three";
import type { Club } from "@/lib/types";
import { assetUrl } from "@/lib/utils";

/** Shield outline shared by the extruded body and the textured front face. */
function shieldShape() {
  const s = new THREE.Shape();
  s.moveTo(-1, 1.25);
  s.lineTo(1, 1.25);
  s.lineTo(1, -0.1);
  s.bezierCurveTo(1, -0.9, 0.4, -1.3, 0, -1.5);
  s.bezierCurveTo(-0.4, -1.3, -1, -0.9, -1, -0.1);
  s.closePath();
  return s;
}

/** Paint a stylised crest (not the real trademarked badge) from the club's theme. */
function paintCrest(club: Club): THREE.CanvasTexture {
  const { theme } = club;
  const W = 512, H = 640;
  const c = document.createElement("canvas");
  c.width = W; c.height = H;
  const g = c.getContext("2d")!;

  if (theme.crest.style === "stripes") {
    // Blaugrana-style vertical stripes under a coloured header.
    g.fillStyle = theme.secondary; g.fillRect(0, 0, W, H);
    g.fillStyle = theme.primary;
    for (let i = 0; i < 8; i += 2) g.fillRect((i * W) / 8, H * 0.42, W / 8, H);
    g.fillStyle = theme.accent; g.fillRect(0, 0, W, H * 0.12);
    g.fillStyle = theme.primary; g.fillRect(0, H * 0.12, W / 2, H * 0.3);
    g.fillStyle = theme.secondary; g.fillRect(W / 2, H * 0.12, W / 2, H * 0.3);
    g.fillStyle = "#fff";
    g.font = "bold 150px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(theme.crest.initials, W / 2, H * 0.68);
  } else {
    // White field, royal band and gold crown, in the style of a royal club.
    g.fillStyle = "#f7f7fb"; g.fillRect(0, 0, W, H);
    g.fillStyle = theme.primary; g.fillRect(0, H * 0.46, W, H * 0.16);
    g.fillStyle = theme.accent;
    g.beginPath();
    g.moveTo(W * 0.25, H * 0.34); g.lineTo(W * 0.25, H * 0.14); g.lineTo(W * 0.38, H * 0.24);
    g.lineTo(W * 0.5, H * 0.08); g.lineTo(W * 0.62, H * 0.24); g.lineTo(W * 0.75, H * 0.14);
    g.lineTo(W * 0.75, H * 0.34); g.closePath(); g.fill();
    g.fillStyle = theme.primary;
    g.font = "bold 190px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
    g.fillText(theme.crest.initials, W / 2, H * 0.78);
  }
  // Inset gold border.
  g.strokeStyle = theme.accent; g.lineWidth = 14; g.strokeRect(7, 7, W - 14, H - 14);

  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

/** Load the club's real badge as a texture (via the same-origin proxy). Null until loaded, or forever if it fails. */
function useBadgeTexture(url?: string) {
  const [tex, setTex] = useState<THREE.Texture | null>(null);
  useEffect(() => {
    if (!url) return;
    let alive = true;
    new THREE.TextureLoader().load(
      assetUrl(url),
      (t) => { t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; if (alive) setTex(t); },
      undefined,
      () => {}
    );
    return () => { alive = false; };
  }, [url]);
  return tex;
}

/**
 * Real badge: a stack of alpha-tested planes gives the flat PNG a little physical thickness
 * and a visible edge as it spins.
 */
function BadgeSlab({ tex }: { tex: THREE.Texture }) {
  const img = tex.image as { width: number; height: number };
  const h = 3, w = h * (img.width / img.height);
  const layers = [-0.12, -0.08, -0.04, 0, 0.04, 0.08, 0.12];
  return (
    <group>
      {layers.map((z, i) => (
        <mesh key={z} position={[0, 0.1, z]}>
          <planeGeometry args={[w, h]} />
          <meshStandardMaterial
            map={tex} alphaTest={0.5} side={THREE.DoubleSide} roughness={0.4} metalness={0.2}
            emissive="#ffffff" emissiveMap={tex} emissiveIntensity={i === layers.length - 1 ? 0.25 : 0.05}
          />
        </mesh>
      ))}
    </group>
  );
}

/** A 3D crest: the real badge when available, otherwise a gold-bevelled shield with a painted face. */
export function Crest3D({ club }: { club: Club }) {
  const badge = useBadgeTexture(club.remote?.badge);
  return badge ? <BadgeSlab tex={badge} /> : <PaintedShield club={club} />;
}

/** Fallback: a thick 3D shield, gold-bevelled extruded body with a painted front face. */
function PaintedShield({ club }: { club: Club }) {
  const { body, front, texture } = useMemo(() => {
    const shape = shieldShape();
    const body = new THREE.ExtrudeGeometry(shape, {
      depth: 0.25, bevelEnabled: true, bevelSize: 0.06, bevelThickness: 0.06, bevelSegments: 4, curveSegments: 32,
    });
    // ShapeGeometry UVs are raw x/y; remap the bounding box to 0..1 so the canvas fits the shield.
    const front = new THREE.ShapeGeometry(shape, 32);
    front.computeBoundingBox();
    const bb = front.boundingBox!;
    const pos = front.attributes.position, uv = front.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      uv.setXY(i, (pos.getX(i) - bb.min.x) / (bb.max.x - bb.min.x), (pos.getY(i) - bb.min.y) / (bb.max.y - bb.min.y));
    }
    return { body, front, texture: paintCrest(club) };
  }, [club]);

  return (
    <group>
      <mesh geometry={body}>
        <meshStandardMaterial color={club.theme.accent} metalness={1} roughness={0.25} />
      </mesh>
      <mesh geometry={front} position={[0, 0, 0.25 + 0.062]}>
        <meshStandardMaterial map={texture} emissiveMap={texture} emissive="#ffffff" emissiveIntensity={0.25} roughness={0.35} />
      </mesh>
    </group>
  );
}
