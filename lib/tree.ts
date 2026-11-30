import * as THREE from "three";
import type { TimelineEvent } from "./types";

/**
 * Procedural "Tree of Time". Time is height: the founding sprouts at the roots, the present is the
 * crown. Every event owns a branch that leaves the trunk at the height of its year, spiralling
 * round the trunk by the golden angle so nothing overlaps. All maths is deterministic.
 */
export const TREE_H = 14;

export function hash01(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return ((h >>> 0) % 10000) / 10000;
}

/** Tapered tube along a curve. Writes uv (u around, v along) and an `aV` attribute used by the grow-in shaders. */
export function taperedTube(curve: THREE.Curve<THREE.Vector3>, radiusAt: (t: number) => number, tubular = 64, radial = 10, bump = 0) {
  const frames = curve.computeFrenetFrames(tubular, false);
  const pos: number[] = [], uv: number[] = [], av: number[] = [], idx: number[] = [];
  for (let i = 0; i <= tubular; i++) {
    const t = i / tubular;
    const P = curve.getPointAt(t), N = frames.normals[i], B = frames.binormals[i];
    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      // Bark irregularity: low-frequency ridges that wind slowly up the trunk.
      const r = radiusAt(t) * (1 + bump * (0.6 * Math.sin(a * 5 + t * 11) + 0.4 * Math.sin(a * 9 - t * 23)));
      const c = Math.cos(a), s = Math.sin(a);
      pos.push(P.x + (N.x * c + B.x * s) * r, P.y + (N.y * c + B.y * s) * r, P.z + (N.z * c + B.z * s) * r);
      uv.push(j / radial, t);
      av.push(t);
    }
  }
  for (let i = 0; i < tubular; i++)
    for (let j = 0; j < radial; j++) {
      const a = i * (radial + 1) + j, b = a + radial + 1;
      idx.push(a, b, a + 1, b, b + 1, a + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute("aV", new THREE.Float32BufferAttribute(av, 1));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

export interface Twig { curve: THREE.CatmullRomCurve3; end: THREE.Vector3 }
export interface Limb {
  event: TimelineEvent;
  u: number;                 // where on the trunk (0..1) the branch leaves; also when it sprouts
  curve: THREE.CatmullRomCurve3;
  twigs: Twig[];
  end: THREE.Vector3;        // fruit position
  r0: number;
}

export function buildTree(events: TimelineEvent[]) {
  const years = events.map((e) => e.year);
  const min = Math.min(...years), max = Math.max(...years), span = Math.max(max - min, 1);
  const uAt = (year: number) => 0.1 + 0.82 * ((year - min) / span);

  // Trunk: a gentle S-curve so it feels grown, not extruded.
  const trunk = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.3, 0), new THREE.Vector3(0.25, 3, 0.15), new THREE.Vector3(-0.25, 7, -0.12),
    new THREE.Vector3(0.18, 11, 0.12), new THREE.Vector3(0, TREE_H, 0),
  ]);
  const trunkRadius = (t: number) => 0.2 + 0.85 * Math.pow(1 - t, 1.6) + 0.55 * Math.pow(Math.max(0, 1 - t * 9), 2); // flared base

  // Roots spread across the water's edge.
  const roots: THREE.CatmullRomCurve3[] = [];
  for (let i = 0; i < 7; i++) {
    const a = i * 0.9 + 0.3, L = 2.6 + hash01("root" + i) * 2.2;
    roots.push(new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 0.3, 0.9, Math.sin(a) * 0.3),
      new THREE.Vector3(Math.cos(a) * L * 0.4, 0.35, Math.sin(a) * L * 0.4),
      new THREE.Vector3(Math.cos(a + 0.2) * L * 0.8, 0.0, Math.sin(a + 0.2) * L * 0.8),
      new THREE.Vector3(Math.cos(a + 0.3) * L, -0.28, Math.sin(a + 0.3) * L),
    ]));
  }

  const limbs: Limb[] = events.map((event, i) => {
    const t = (event.year - min) / span;
    const u = uAt(event.year);
    const h = hash01(event.id);
    const S = trunk.getPointAt(u);
    const phi = i * 2.399963;                       // golden angle
    const dir = new THREE.Vector3(Math.cos(phi), 0, Math.sin(phi));
    const side = new THREE.Vector3(-dir.z, 0, dir.x);
    const L = (2.1 + 3.4 * (1 - 0.7 * t)) * (0.85 + 0.3 * h); // lower (older) limbs are longer: an oak-like silhouette
    const up = new THREE.Vector3(0, 1, 0);
    const pts = [
      S.clone(),
      S.clone().addScaledVector(dir, L * 0.3).addScaledVector(up, 0.45),
      S.clone().addScaledVector(dir, L * 0.65).addScaledVector(side, (h - 0.5) * 1.2).addScaledVector(up, 0.9 + 0.5 * h),
      S.clone().addScaledVector(dir, L).addScaledVector(side, (h - 0.5) * 1.6).addScaledVector(up, 0.8 + 0.7 * h),
    ];
    const curve = new THREE.CatmullRomCurve3(pts);
    const twigs: Twig[] = [];
    for (let k = 0; k < 3; k++) {
      const at = 0.45 + k * 0.22;
      const P = curve.getPointAt(at), Tn = curve.getTangentAt(at);
      const sgn = k % 2 ? 1 : -1;
      const out = Tn.clone().multiplyScalar(0.7).addScaledVector(side, sgn * 0.8).addScaledVector(up, 0.5).normalize();
      const len = 0.9 + hash01(event.id + k) * 0.9;
      const e = P.clone().addScaledVector(out, len);
      twigs.push({ curve: new THREE.CatmullRomCurve3([P, P.clone().addScaledVector(out, len * 0.5).addScaledVector(up, 0.12), e]), end: e });
    }
    return { event, u, curve, twigs, end: pts[3].clone(), r0: 0.07 + 0.05 * (1 - t) };
  });

  return { min, max, span, uAt, trunk, trunkRadius, roots, limbs };
}
