"use client";
/**
 * The Tree of Time.
 *
 * A luminous tree at night, standing over still water. Time is height: the founding is at the
 * roots, the present is the crown. Each milestone is a branch that sprouts at the height of its
 * year (golden-angle spiral, so nothing overlaps) and bears a glowing fruit: gold cups for titles,
 * real footballs for players, lanterns/gems for everything else.
 *
 * Technique notes
 *  - Trunk, roots, limbs and twigs are tapered tubes built in code (lib/tree.ts).
 *  - Growth is a shader effect: a `uGrow` uniform discards fragments past the growth front, so the
 *    tree literally grows up the trunk and branches emerge as the front passes their height.
 *  - A second additive shader overlay draws "sap" veins that flow up the bark.
 *  - ~2,500 leaves are one InstancedMesh (unlit + bloom, so they glow), swaying on the CPU.
 *  - The pool is a MeshReflectorMaterial mirror; fireflies are drei Sparkles; petals drift down.
 *  - Camera control is imperative: a Rig damps the camera to a fruit (or home); grabbing the scene cancels it.
 */
import { Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Billboard, Html, MeshReflectorMaterial, OrbitControls, Sparkles, Stars } from "@react-three/drei";
import * as THREE from "three";
import type { Category, Club, TimelineEvent } from "@/lib/types";
import { buildTree, hash01, TREE_H, taperedTube, type Limb } from "@/lib/tree";
import { CATEGORIES, decadeLabel } from "@/lib/utils";
import { Football } from "./Football";
import { Trophy } from "./Trophy";
import { Confetti } from "./Particles";
import { Glow, HdriEnv, useOnScreen, useReducedMotion } from "./shared";

const HOME_CAM = new THREE.Vector3(0, 7.5, 23);
const HOME_TARGET = new THREE.Vector3(0, 6.6, 0);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));

type Grow = { current: number }; // growth front along the trunk: 0 (seed) .. ~1.2 (fully grown)
type Uni = { value: number };

/* ------------------------------------------------------------------ glow sprite */

let glowTex: THREE.CanvasTexture | null = null;
function getGlowTexture() {
  if (glowTex) return glowTex;
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grd = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grd.addColorStop(0, "rgba(255,255,255,1)");
  grd.addColorStop(0.25, "rgba(255,255,255,.45)");
  grd.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grd; g.fillRect(0, 0, 128, 128);
  glowTex = new THREE.CanvasTexture(c);
  return glowTex;
}

/* ------------------------------------------------------------------ materials */

/** Dark PBR bark whose fragments past `uGrow` (along the limb's length) are discarded. */
function makeBark(uGrow: Uni) {
  const m = new THREE.MeshStandardMaterial({ color: "#2a1e16", roughness: 0.8, metalness: 0.12, envMapIntensity: 0.7 });
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uGrow = uGrow;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nattribute float aV;\nvarying float vV;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvV = aV;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vV;\nuniform float uGrow;")
      .replace("#include <clipping_planes_fragment>", "#include <clipping_planes_fragment>\nif (vV > uGrow) discard;");
  };
  m.customProgramCacheKey = () => "bark-grow";
  return m;
}

/** Additive "sap" overlay: bright pulses race up the limb along wandering vein lines; the growth tip glows. */
function makeVeins(uGrow: Uni, time: Uni, color: THREE.Color) {
  return new THREE.ShaderMaterial({
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false,
    uniforms: { uGrow, uTime: time, uColor: { value: color } },
    vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
    fragmentShader: `
      varying vec2 vUv; uniform float uGrow, uTime; uniform vec3 uColor;
      void main(){
        if (vUv.y > uGrow) discard;
        float wave = pow(max(sin(vUv.y * 55.0 - uTime * 2.4 + sin(vUv.x * 18.0) * 2.0), 0.0), 10.0);
        float vein = smoothstep(0.62, 0.95, sin(vUv.x * 31.0 + sin(vUv.y * 9.0) * 2.5) * 0.5 + 0.5);
        float tip = smoothstep(uGrow - 0.05, uGrow, vUv.y);
        float a = wave * vein + tip * 0.9;
        gl_FragColor = vec4(uColor * (wave * vein * 1.8 + tip * 1.6), a);
      }`,
  });
}

/* ------------------------------------------------------------------ limb (trunk / root / branch / twig) */

interface LimbProps {
  curve: THREE.Curve<THREE.Vector3>;
  radius: (t: number) => number;
  grow: Grow; start: number; rate: number;     // local growth = clamp((G - start) * rate)
  tubular: number; radial: number; bump?: number;
  veinColor?: THREE.Color; time: Uni;
}

function Limb3D({ curve, radius, grow, start, rate, tubular, radial, bump = 0, veinColor, time }: LimbProps) {
  const uGrow = useMemo<Uni>(() => ({ value: 0 }), []);
  const geo = useMemo(() => taperedTube(curve, radius, tubular, radial, bump), [curve, radius, tubular, radial, bump]);
  const veinGeo = useMemo(() => (veinColor ? taperedTube(curve, (t) => radius(t) * 1.05 + 0.004, tubular, radial, bump) : null), [curve, radius, tubular, radial, bump, veinColor]);
  const bark = useMemo(() => makeBark(uGrow), [uGrow]);
  const veins = useMemo(() => (veinColor ? makeVeins(uGrow, time, veinColor) : null), [uGrow, time, veinColor]);

  useFrame(() => { uGrow.value = clamp01((grow.current - start) * rate); });

  return (
    <>
      <mesh geometry={geo} material={bark} castShadow />
      {veinGeo && veins && <mesh geometry={veinGeo} material={veins} />}
    </>
  );
}

/* ------------------------------------------------------------------ fruit */

/** One geometry per category for the non-model fruits. */
function CategoryGeometry({ category }: { category: Category }) {
  switch (category) {
    case "stadium":   return <torusGeometry args={[0.3, 0.1, 16, 40]} />;
    case "manager":   return <coneGeometry args={[0.28, 0.65, 5]} />;
    case "record":    return <octahedronGeometry args={[0.36]} />;
    case "rebrand":   return <dodecahedronGeometry args={[0.31]} />;
    case "financial": return <cylinderGeometry args={[0.3, 0.3, 0.1, 32]} />;
    case "historic":  return <torusKnotGeometry args={[0.22, 0.075, 80, 12]} />;
    default:          return <boxGeometry args={[0.42, 0.42, 0.42]} />; // founded
  }
}

interface FruitProps {
  limb: Limb; theme: Club["theme"]; grow: Grow;
  dim: boolean; active: boolean; hovered: boolean; focus: boolean; reduced: boolean;
  onSelect: (id: string) => void; onHover: (id: string | null) => void;
}

function Fruit({ limb, theme, grow, dim, active, hovered, focus, reduced, onSelect, onHover }: FruitProps) {
  const { event } = limb;
  const color = CATEGORIES[event.category].color;
  const group = useRef<THREE.Group>(null!);
  const body = useRef<THREE.Group>(null!);
  const glow = useRef<THREE.MeshBasicMaterial>(null!);
  const mat = useRef<THREE.MeshStandardMaterial>(null!);
  const label = useRef<HTMLSpanElement>(null);
  const glowMap = useMemo(() => getGlowTexture(), []);
  const phase = useMemo(() => hash01(event.id) * 6.28, [event.id]);

  useFrame(({ clock }, dt) => {
    const local = clamp01((grow.current - limb.u) * 6);
    const appear = clamp01((local - 0.85) / 0.15);
    const base = dim ? 0.45 : active ? 1.7 : hovered ? 1.35 : 1;
    body.current.scale.setScalar(THREE.MathUtils.damp(body.current.scale.x, base * appear + 0.0001, 7, dt));
    if (!reduced) {
      group.current.position.y = limb.end.y + Math.sin(clock.elapsedTime * 1.1 + phase) * 0.07;
      group.current.rotation.z = Math.sin(clock.elapsedTime * 0.8 + phase) * 0.06;
      body.current.rotation.y += dt * (active ? 1.4 : 0.5);
    }
    if (glow.current) glow.current.opacity = (dim ? 0.08 : active ? 0.85 : hovered ? 0.7 : 0.32) * appear;
    if (mat.current) mat.current.emissiveIntensity = dim ? 0.08 : active ? 2.2 : hovered ? 1.3 : 0.7;
    if (label.current) label.current.style.opacity = String(appear * (dim ? 0.2 : active || hovered ? 1 : focus ? 0 : 0.8));
  });

  return (
    <group ref={group} position={limb.end.toArray()}>
      <Billboard>
        <mesh scale={active ? 2.6 : 1.35}>
          <planeGeometry args={[1.6, 1.6]} />
          <meshBasicMaterial ref={glow} map={glowMap} color={color} transparent opacity={0.5} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
        </mesh>
      </Billboard>

      <group
        ref={body}
        onPointerOver={(e) => { e.stopPropagation(); onHover(event.id); document.body.style.cursor = "pointer"; }}
        onPointerOut={() => { onHover(null); document.body.style.cursor = ""; }}
        onClick={(e) => { e.stopPropagation(); onSelect(event.id); }}
      >
        {event.category === "player" ? (
          <Football radius={0.34} spin={false} />
        ) : event.category === "trophy" ? (
          <group scale={0.27} position={[0, 0.27, 0]}><Trophy color={theme.accent} spin={false} emissive={0.5} /></group>
        ) : (
          <mesh>
            <CategoryGeometry category={event.category} />
            <meshStandardMaterial ref={mat} color={color} emissive={color} emissiveIntensity={0.7} metalness={0.4} roughness={0.2} toneMapped={false} />
          </mesh>
        )}
        <mesh visible={false}><sphereGeometry args={[0.65, 8, 8]} /></mesh>
      </group>

      {active && <pointLight color={color} intensity={14} distance={7} />}

      <Html center position={[0, -0.8, 0]} distanceFactor={12} style={{ pointerEvents: "none" }} zIndexRange={[20, 0]}>
        <span ref={label} className="font-display text-xl leading-none select-none" style={{ color, textShadow: "0 0 10px #000, 0 0 3px #000", opacity: 0 }}>
          {event.year}
        </span>
      </Html>
    </group>
  );
}

/* ------------------------------------------------------------------ leaves */

interface Seed { p: THREE.Vector3; u: number; rot: THREE.Vector3; s: number; phase: number }

/** All foliage in one InstancedMesh. Leaves are unlit (toneMapped off) so Bloom makes the canopy glow. */
function Leaves({ limbs, theme, grow, reduced }: { limbs: Limb[]; theme: Club["theme"]; grow: Grow; reduced: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null!);
  const dummy = useMemo(() => new THREE.Object3D(), []);

  const seeds = useMemo(() => {
    const out: Seed[] = [];
    const add = (anchor: THREE.Vector3, u: number, n: number, spread: number, key: string) => {
      for (let i = 0; i < n; i++) {
        const k = key + i;
        const v = new THREE.Vector3(hash01(k + "a") - 0.5, (hash01(k + "b") - 0.5) * 0.8, hash01(k + "c") - 0.5).multiplyScalar(spread * 2);
        out.push({ p: anchor.clone().add(v), u, rot: new THREE.Vector3(hash01(k + "d") * 6.28, hash01(k + "e") * 6.28, hash01(k + "f") * 6.28), s: 0.7 + hash01(k + "g") * 0.8, phase: hash01(k + "h") * 6.28 });
      }
    };
    for (const l of limbs) {
      add(l.end, l.u, 16, 0.65, l.event.id + "end");
      l.twigs.forEach((t, i) => add(t.end, l.u, 9, 0.5, l.event.id + "tw" + i));
    }
    // Crown at the very top.
    for (let i = 0; i < 12; i++) {
      const a = i * 2.4, r = 0.4 + hash01("crown" + i) * 1.6;
      add(new THREE.Vector3(Math.cos(a) * r, TREE_H - 0.2 + hash01("cy" + i) * 1.4, Math.sin(a) * r), 0.93, 16, 0.55, "crown" + i);
    }
    return out;
  }, [limbs]);

  useLayoutEffect(() => {
    const m = ref.current, c = new THREE.Color();
    const palette = [theme.primaryLight, theme.accent, theme.primaryLight, theme.secondary, theme.accent].map((h) => new THREE.Color(h));
    seeds.forEach((s, i) => {
      c.copy(palette[Math.floor(hash01("col" + i) * palette.length)]).multiplyScalar(0.75 + hash01("lum" + i) * 0.65);
      m.setColorAt(i, c);
    });
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [seeds, theme]);

  useFrame(({ clock }) => {
    const t = reduced ? 0 : clock.elapsedTime, m = ref.current;
    for (let i = 0; i < seeds.length; i++) {
      const s = seeds[i];
      const g = clamp01((grow.current - s.u) * 6 - 0.25);
      const flutter = Math.sin(t * 1.6 + s.phase);
      dummy.position.set(s.p.x + Math.sin(t * 0.7 + s.phase) * 0.05, s.p.y + flutter * 0.04, s.p.z);
      dummy.rotation.set(s.rot.x + flutter * 0.35, s.rot.y + t * 0.15, s.rot.z);
      dummy.scale.set(s.s * 1.7 * g, s.s * g, s.s * g);
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, seeds.length]} frustumCulled={false}>
      <circleGeometry args={[0.1, 5]} />
      <meshBasicMaterial side={THREE.DoubleSide} toneMapped={false} />
    </instancedMesh>
  );
}

/* ------------------------------------------------------------------ trunk rings, drivers, camera */

/** A glowing ring (with decade label) around the trunk at the height of each decade: reading time off the trunk. */
function DecadeRing({ d, point, radius, u, grow, accent }: { d: number; point: THREE.Vector3; radius: number; u: number; grow: Grow; accent: string }) {
  const g = useRef<THREE.Group>(null!);
  const label = useRef<HTMLSpanElement>(null);
  useFrame(() => {
    const a = clamp01((grow.current - u) * 8);
    g.current.scale.setScalar(a + 0.0001);
    if (label.current) label.current.style.opacity = String(a * 0.7);
  });
  return (
    <group ref={g} position={point}>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius + 0.08, 0.018, 8, 64]} />
        <meshBasicMaterial color={accent} toneMapped={false} transparent opacity={0.7} />
      </mesh>
      <Html center position={[radius + 0.75, 0, 0]} distanceFactor={14} style={{ pointerEvents: "none" }} zIndexRange={[10, 0]}>
        <span ref={label} className="text-[11px] tracking-[0.25em] text-white select-none" style={{ opacity: 0 }}>{decadeLabel(d)}</span>
      </Html>
    </group>
  );
}

/** Advances the growth front. A bump of `token` replants the seed. */
function GrowthDriver({ grow, token, reduced }: { grow: Grow; token: number; reduced: boolean }) {
  useEffect(() => { grow.current = reduced ? 1.3 : 0; }, [token, reduced, grow]);
  useFrame((_, dt) => { if (grow.current < 1.3) grow.current = Math.min(1.3, grow.current + dt * 0.16); });
  return null;
}

/** Updates the shared shader time uniform. */
function TimeDriver({ time }: { time: Uni }) {
  useFrame(({ clock }) => { time.value = clock.elapsedTime; });
  return null;
}

/** Damps the camera and orbit target toward a goal (a fruit, or home); the user grabbing the scene cancels it. */
function Rig({ focus, token, reduced }: { focus: THREE.Vector3 | null; token: number; reduced: boolean }) {
  const controls = useThree((s) => s.controls) as any;
  const camera = useThree((s) => s.camera);
  const goal = useRef<{ cam: THREE.Vector3; target: THREE.Vector3 } | null>(null);

  useEffect(() => {
    if (focus) {
      const out = new THREE.Vector3(focus.x, 0, focus.z);
      if (out.lengthSq() < 0.01) out.set(0, 0, 1);
      out.normalize();
      goal.current = { cam: focus.clone().addScaledVector(out, 7.6).add(new THREE.Vector3(0, 1.3, 0)), target: focus.clone() };
    } else {
      goal.current = { cam: HOME_CAM.clone(), target: HOME_TARGET.clone() };
    }
  }, [focus, token]);

  useEffect(() => {
    if (!controls) return;
    const stop = () => { goal.current = null; };
    controls.addEventListener("start", stop);
    return () => controls.removeEventListener("start", stop);
  }, [controls]);

  useFrame((_, dt) => {
    const g = goal.current;
    if (!g || !controls) return;
    const k = reduced ? 1 : 1 - Math.exp(-dt * 2.6);
    camera.position.lerp(g.cam, k);
    controls.target.lerp(g.target, k);
    controls.update();
    if (camera.position.distanceTo(g.cam) < 0.03 && controls.target.distanceTo(g.target) < 0.03) goal.current = null;
  });
  return null;
}

/* ------------------------------------------------------------------ scene */

interface Props {
  club: Club;
  events: TimelineEvent[];      // all events, chronological
  matchIds: Set<string>;        // events passing the current filters
  activeId: string | null;
  onSelect: (id: string) => void;
  tour: boolean;
  homeToken: number;            // bump to fly back to the overview
  regrowToken: number;          // bump to replant and regrow the tree
  zoomEnabled: boolean;
}

function Scene({ club, events, matchIds, activeId, onSelect, tour, homeToken, regrowToken, zoomEnabled }: Props) {
  const reduced = useReducedMotion();
  const [hovered, setHovered] = useState<string | null>(null);
  const grow = useRef(0); // shared growth front (a ref object, so reads/writes never re-render)
  const time = useMemo<Uni>(() => ({ value: 0 }), []);
  const tree = useMemo(() => buildTree(events), [events]);
  const veinColor = useMemo(() => new THREE.Color(club.theme.accent).multiplyScalar(1.1), [club]);
  const twigVein = undefined;
  const petalColors = useMemo(() => [club.theme.primaryLight, "#ffffff", club.theme.accent], [club]);
  const petalSpread = useMemo<[number, number, number]>(() => [20, 18, 20], []);

  const rTrunk = tree.trunkRadius;
  // One stable radius function per limb, so hovering (a re-render) never rebuilds geometry.
  const rBranch = useMemo(() => new Map(tree.limbs.map((l) => [l.event.id, (t: number) => l.r0 * (1 - t) ** 0.9 + 0.012])), [tree]);
  const rTwig = useMemo(() => (t: number) => 0.035 * (1 - t) + 0.006, []);
  const rRoot = useMemo(() => (t: number) => 0.32 * (1 - t) ** 1.3 + 0.03, []);

  const focus = useMemo(() => {
    const l = tree.limbs.find((x) => x.event.id === activeId);
    return l ? l.end.clone() : null;
  }, [tree, activeId]);

  const hoverLimb = hovered ? tree.limbs.find((l) => l.event.id === hovered) : null;
  const decades = useMemo(() => {
    const out: { d: number; u: number }[] = [];
    for (let d = Math.ceil(tree.min / 10) * 10; d <= tree.max; d += 10) out.push({ d, u: tree.uAt(d) });
    return out;
  }, [tree]);

  return (
    <>
      <color attach="background" args={["#03040a"]} />
      <fog attach="fog" args={["#03040a", 24, 58]} />
      <ambientLight intensity={0.18} />
      <directionalLight position={[-10, 16, 8]} intensity={1.3} color="#9db8ff" />
      <pointLight position={[0, TREE_H * 0.62, 0]} intensity={14} distance={16} color={club.theme.accent} />
      <HdriEnv file={club.theme.hdri} intensity={0.3} />

      {/* Sky: stars and a bloom-lit moon */}
      <Stars radius={90} depth={40} count={2600} factor={4} saturation={0} fade speed={reduced ? 0 : 0.4} />
      <mesh position={[-34, 30, -46]}>
        <sphereGeometry args={[3.2, 32, 32]} />
        <meshBasicMaterial color="#e6eeff" toneMapped={false} />
      </mesh>

      {/* Mirror pool */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.32, 0]}>
        <circleGeometry args={[34, 96]} />
        <MeshReflectorMaterial
          resolution={512} mixBlur={1} mixStrength={9} blur={[300, 100]} roughness={1}
          depthScale={1.2} minDepthThreshold={0.4} maxDepthThreshold={1.4}
          color="#0b0e18" metalness={0.6} mirror={0}
        />
      </mesh>

      {/* Trunk, roots, branches, twigs */}
      <Limb3D curve={tree.trunk} radius={rTrunk} grow={grow} start={0} rate={1} tubular={140} radial={24} bump={0.05} veinColor={veinColor} time={time} />
      {tree.roots.map((c, i) => (
        <Limb3D key={"r" + i} curve={c} radius={rRoot} grow={grow} start={0} rate={4} tubular={36} radial={10} bump={0.04} veinColor={veinColor} time={time} />
      ))}
      {tree.limbs.map((l) => {
        const rb = rBranch.get(l.event.id)!;
        return (
          <group key={l.event.id}>
            <Limb3D curve={l.curve} radius={rb} grow={grow} start={l.u} rate={6} tubular={36} radial={10} bump={0.03} veinColor={veinColor} time={time} />
            {l.twigs.map((t, i) => (
              <Limb3D key={i} curve={t.curve} radius={rTwig} grow={grow} start={l.u + 0.04} rate={6} tubular={14} radial={6} veinColor={twigVein} time={time} />
            ))}
          </group>
        );
      })}

      <Leaves limbs={tree.limbs} theme={club.theme} grow={grow} reduced={reduced} />

      {decades.map(({ d, u }) => (
        <DecadeRing key={d} d={d} u={u} point={tree.trunk.getPointAt(u)} radius={tree.trunkRadius(u)} grow={grow} accent={club.theme.accent} />
      ))}

      {tree.limbs.map((l) => (
        <Fruit
          key={l.event.id} limb={l} theme={club.theme} grow={grow}
          dim={!matchIds.has(l.event.id)} active={activeId === l.event.id} hovered={hovered === l.event.id}
          focus={!!activeId} reduced={reduced} onSelect={onSelect} onHover={setHovered}
        />
      ))}

      {hoverLimb && hovered !== activeId && (
        <Html position={hoverLimb.end.toArray()} center style={{ pointerEvents: "none", transform: "translateY(-52px)" }} zIndexRange={[30, 0]}>
          <div className="rounded-lg px-3 py-1.5 text-sm font-semibold whitespace-nowrap text-white border border-white/15" style={{ background: "rgba(8,9,14,.88)" }}>
            {hoverLimb.event.icon} {hoverLimb.event.title}
          </div>
        </Html>
      )}

      {/* Atmosphere */}
      <Sparkles count={180} scale={[18, 14, 18]} position={[0, 7, 0]} size={4} speed={reduced ? 0 : 0.35} color={club.theme.accent} opacity={0.9} />
      <group position={[0, TREE_H * 0.55, 0]}>
        <Confetti colors={petalColors} spread={petalSpread} count={140} size={0.09} animate={!reduced} />
      </group>

      <OrbitControls makeDefault target={HOME_TARGET.toArray()} enableDamping dampingFactor={0.07} enablePan={false} enableZoom={zoomEnabled}
        minDistance={4} maxDistance={38} maxPolarAngle={Math.PI * 0.51}
        autoRotate={!reduced && !activeId && !tour} autoRotateSpeed={0.4} />
      <GrowthDriver grow={grow} token={regrowToken} reduced={reduced} />
      <TimeDriver time={time} />
      <Rig focus={focus} token={homeToken} reduced={reduced} />
      <Glow intensity={0.95} threshold={0.62} />
    </>
  );
}

export default function TimeTree(props: Props) {
  const { ref, on } = useOnScreen<HTMLDivElement>();
  return (
    <div ref={ref} className="absolute inset-0">
      <Canvas dpr={[1, 1.5]} frameloop={on ? "always" : "never"} camera={{ position: HOME_CAM.toArray(), fov: 48, far: 400 }} gl={{ antialias: false }}>
        <Suspense fallback={null}>
          <Scene {...props} />
        </Suspense>
      </Canvas>
    </div>
  );
}
