"use client";
/**
 * The Chronoverse — the club's history as a navigable spiral galaxy (not a scroll-driven scene).
 *
 *  - The club's badge floats at the core; time flows outward, so the founding sits at the centre.
 *  - Every category is its own spiral arm; decade rings mark the years.
 *  - A luminous thread winds through all events in chronological order, jumping between arms,
 *    and a comet of light travels along it forever.
 *  - Players are real footballs, trophies are gold cups, other categories get their own shapes.
 *  - Drag to orbit, click an object to fly to it. Filters shrink non-matching objects.
 *  - Camera control is imperative (a Rig damps the camera/controls toward a goal); the user can
 *    interrupt a flight any time by grabbing the scene.
 */
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Billboard, Html, Line, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { Category, Club, TimelineEvent } from "@/lib/types";
import { ARMS, layoutEvents, type Placement } from "@/lib/chronoverse";
import { CATEGORIES, decadeLabel } from "@/lib/utils";
import { Crest3D } from "./Crest3D";
import { Football } from "./Football";
import { Trophy } from "./Trophy";
import { Starfield } from "./Particles";
import { Glow, HdriEnv, useOnScreen, useReducedMotion } from "./shared";

const HOME_CAM = new THREE.Vector3(0, 9, 17);
const HOME_TARGET = new THREE.Vector3(0, 0, 0);

/** One geometry per category so the galaxy reads at a glance (player/trophy use real models instead). */
function CategoryGeometry({ category }: { category: Category }) {
  switch (category) {
    case "stadium":   return <torusGeometry args={[0.32, 0.12, 16, 40]} />;
    case "manager":   return <coneGeometry args={[0.3, 0.7, 5]} />;
    case "record":    return <octahedronGeometry args={[0.38]} />;
    case "rebrand":   return <dodecahedronGeometry args={[0.33]} />;
    case "financial": return <cylinderGeometry args={[0.32, 0.32, 0.1, 32]} />;
    case "historic":  return <torusKnotGeometry args={[0.24, 0.08, 80, 12]} />;
    default:          return <boxGeometry args={[0.45, 0.45, 0.45]} />; // founded
  }
}

/** Damps the camera and orbit target toward a goal (a node, or "home"); the user grabbing the scene cancels it. */
function Rig({ focus, token, reduced }: { focus: [number, number, number] | null; token: number; reduced: boolean }) {
  const controls = useThree((s) => s.controls) as any;
  const camera = useThree((s) => s.camera);
  const goal = useRef<{ cam: THREE.Vector3; target: THREE.Vector3 } | null>(null);

  useEffect(() => {
    if (focus) {
      const p = new THREE.Vector3(...focus);
      const out = new THREE.Vector3(p.x, 0, p.z);
      if (out.lengthSq() < 0.01) out.set(0, 0, 1);
      out.normalize();
      goal.current = { cam: p.clone().addScaledVector(out, 5.6).add(new THREE.Vector3(0, 2.2, 0)), target: p };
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
    const k = reduced ? 1 : 1 - Math.exp(-dt * 3.2);
    camera.position.lerp(g.cam, k);
    controls.target.lerp(g.target, k);
    controls.update();
    if (camera.position.distanceTo(g.cam) < 0.03 && controls.target.distanceTo(g.target) < 0.03) goal.current = null;
  });
  return null;
}

interface NodeProps {
  event: TimelineEvent; place: Placement; theme: Club["theme"];
  dim: boolean; active: boolean; hovered: boolean; reduced: boolean; focus: boolean;
  onSelect: (id: string) => void; onHover: (id: string | null) => void;
}

function Node({ event, place, theme, dim, active, hovered, reduced, focus, onSelect, onHover }: NodeProps) {
  const group = useRef<THREE.Group>(null!);
  const mat = useRef<THREE.MeshStandardMaterial>(null!);
  const color = CATEGORIES[event.category].color;

  useFrame((_, dt) => {
    const target = dim ? 0.4 : active ? 1.6 : hovered ? 1.4 : 1;
    group.current.scale.setScalar(THREE.MathUtils.damp(group.current.scale.x, target, 6, dt));
    if (mat.current) mat.current.emissiveIntensity = THREE.MathUtils.damp(mat.current.emissiveIntensity, dim ? 0.05 : active ? 2 : hovered ? 1.2 : 0.55, 6, dt);
    if (!reduced) group.current.rotation.y += dt * (active ? 1.4 : 0.5);
  });

  return (
    <group position={place.pos}>
      <group
        ref={group}
        onPointerOver={(e) => { e.stopPropagation(); onHover(event.id); document.body.style.cursor = "pointer"; }}
        onPointerOut={() => { onHover(null); document.body.style.cursor = ""; }}
        onClick={(e) => { e.stopPropagation(); onSelect(event.id); }}
      >
        {event.category === "player" ? (
          <Football radius={0.34} spin={false} />
        ) : event.category === "trophy" ? (
          <group scale={0.26} position={[0, 0.25, 0]}><Trophy color={theme.accent} spin={false} emissive={0.4} /></group>
        ) : (
          <mesh>
            <CategoryGeometry category={event.category} />
            <meshStandardMaterial ref={mat} color={color} emissive={color} emissiveIntensity={0.55} metalness={0.5} roughness={0.25} toneMapped={false} />
          </mesh>
        )}
        {/* Invisible, larger hit target so small nodes are easy to click */}
        <mesh visible={false}><sphereGeometry args={[0.6, 8, 8]} /></mesh>
      </group>

      {active && (
        <Billboard>
          <mesh>
            <ringGeometry args={[0.7, 0.76, 48]} />
            <meshBasicMaterial color={color} toneMapped={false} />
          </mesh>
        </Billboard>
      )}

      <Html center position={[0, -0.75, 0]} distanceFactor={11} style={{ pointerEvents: "none" }} zIndexRange={[20, 0]}>
        <span className="font-display text-xl leading-none select-none" style={{ color, opacity: dim ? 0.2 : active || hovered ? 1 : focus ? 0 : 0.75, textShadow: "0 0 8px #000" }}>
          {event.year}
        </span>
      </Html>
    </group>
  );
}

/** Concentric rings at each decade, with labels, so radius reads as time. */
function DecadeRings({ min, max, radiusAt, focus }: { min: number; max: number; radiusAt: (y: number) => number; focus: boolean }) {
  const rings = useMemo(() => {
    const out: { d: number; r: number }[] = [];
    for (let d = Math.ceil(min / 10) * 10; d <= max; d += 10) out.push({ d, r: radiusAt(d) });
    return out;
  }, [min, max, radiusAt]);
  return (
    <>
      {rings.map(({ d, r }, i) => {
        const a = i * 0.55;
        return (
          <group key={d}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <ringGeometry args={[r - 0.012, r + 0.012, 160]} />
              <meshBasicMaterial color="#ffffff" transparent opacity={0.13} side={THREE.DoubleSide} />
            </mesh>
            <Html center position={[Math.cos(a) * r, 0, Math.sin(a) * r]} distanceFactor={14} style={{ pointerEvents: "none" }} zIndexRange={[10, 0]}>
              <span className="text-[11px] tracking-widest text-white/45 select-none" style={{ opacity: focus ? 0 : 1 }}>{decadeLabel(d)}</span>
            </Html>
          </group>
        );
      })}
    </>
  );
}

/** The thread through time: a smooth curve through every event in order, plus a comet that rides it. */
function Thread({ points, theme, reduced }: { points: THREE.Vector3[]; theme: Club["theme"]; reduced: boolean }) {
  const comet = useRef<THREE.Mesh>(null!);
  const curve = useMemo(() => new THREE.CatmullRomCurve3(points, false, "catmullrom", 0.4), [points]);
  const { pts, cols } = useMemo(() => {
    const pts = curve.getPoints(Math.max(points.length * 14, 60));
    const a = new THREE.Color(theme.accent), b = new THREE.Color(theme.primaryLight);
    const cols = pts.map((_, i) => a.clone().lerp(b, i / (pts.length - 1)));
    return { pts, cols };
  }, [curve, points.length, theme]);

  useFrame(({ clock }) => {
    if (reduced) return;
    comet.current.position.copy(curve.getPoint((clock.elapsedTime * 0.03) % 1));
  });

  return (
    <>
      <Line points={pts} vertexColors={cols} lineWidth={1.6} transparent opacity={0.6} />
      <mesh ref={comet}>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshBasicMaterial color="#ffffff" toneMapped={false} />
        <pointLight color={theme.accent} intensity={6} distance={4} />
      </mesh>
    </>
  );
}

/** Category legend floating at the end of each spiral arm. */
function ArmLabels({ outerRadius }: { outerRadius: number }) {
  return (
    <>
      {ARMS.map((c, i) => {
        const a = (i / ARMS.length) * Math.PI * 2 + 3.4; // arm angle at the rim (matches TWIST in layout)
        const m = CATEGORIES[c];
        return (
          <Html key={c} center position={[Math.cos(a) * (outerRadius + 1.2), 0, Math.sin(a) * (outerRadius + 1.2)]} distanceFactor={14} style={{ pointerEvents: "none" }} zIndexRange={[10, 0]}>
            <span className="text-xs font-semibold px-2 py-0.5 rounded-full whitespace-nowrap select-none" style={{ background: m.color + "26", color: m.color }}>
              {m.icon} {m.label}
            </span>
          </Html>
        );
      })}
    </>
  );
}

interface Props {
  club: Club;
  events: TimelineEvent[];      // all events, chronological (layout is stable under filtering)
  matchIds: Set<string>;        // events passing the current filters
  activeId: string | null;
  onSelect: (id: string) => void;
  tour: boolean;
  homeToken: number;            // bump to fly back to the overview
  zoomEnabled: boolean;         // wheel zoom only after the user clicks into the scene (keeps page scroll usable)
}

function Scene({ club, events, matchIds, activeId, onSelect, tour, homeToken, zoomEnabled }: Props) {
  const reduced = useReducedMotion();
  const [hovered, setHovered] = useState<string | null>(null);
  const { placements, min, max, radiusAt } = useMemo(() => layoutEvents(events), [events]);
  const points = useMemo(() => events.map((e) => new THREE.Vector3(...placements.get(e.id)!.pos)), [events, placements]);
  const focus = activeId ? placements.get(activeId)?.pos ?? null : null;
  const hoverEvent = hovered ? events.find((e) => e.id === hovered) : null;
  const starSize = useMemo<[number, number, number]>(() => [70, 36, 70], []);

  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[5, 10, 6]} intensity={2} />
      <HdriEnv file={club.theme.hdri} intensity={0.8} />

      {/* Core: the club badge, with a warm light */}
      <group position={[0, 0.2, 0]} scale={0.5}><Crest3D club={club} /></group>
      <pointLight position={[0, 1, 0]} color={club.theme.primaryLight} intensity={20} distance={14} />

      <DecadeRings min={min} max={max} radiusAt={radiusAt} focus={!!activeId} />
      <ArmLabels outerRadius={radiusAt(max)} />
      <Thread points={points} theme={club.theme} reduced={reduced} />

      {events.map((e) => (
        <Node
          key={e.id} event={e} place={placements.get(e.id)!} theme={club.theme}
          dim={!matchIds.has(e.id)} active={activeId === e.id} hovered={hovered === e.id} reduced={reduced} focus={!!activeId}
          onSelect={onSelect} onHover={setHovered}
        />
      ))}

      {hoverEvent && hovered !== activeId && (
        <Html position={placements.get(hoverEvent.id)!.pos} center style={{ pointerEvents: "none", transform: "translateY(-46px)" }} zIndexRange={[30, 0]}>
          <div className="glass rounded-lg px-3 py-1.5 text-sm font-semibold whitespace-nowrap text-white" style={{ background: "rgba(8,9,14,.85)" }}>
            {hoverEvent.icon} {hoverEvent.title}
          </div>
        </Html>
      )}

      <Starfield count={1600} size={starSize} color={club.theme.primaryLight} />

      <OrbitControls makeDefault enableDamping dampingFactor={0.08} enablePan={false} enableZoom={zoomEnabled}
        minDistance={3} maxDistance={32} maxPolarAngle={Math.PI * 0.85}
        autoRotate={!reduced && !activeId && !tour} autoRotateSpeed={0.45} />
      <Rig focus={focus} token={homeToken} reduced={reduced} />
      <Glow intensity={0.7} threshold={0.7} />
    </>
  );
}

export default function Chronoverse(props: Props) {
  const { ref, on } = useOnScreen<HTMLDivElement>();
  return (
    <div ref={ref} className="absolute inset-0">
      <Canvas dpr={[1, 1.5]} frameloop={on ? "always" : "never"} camera={{ position: HOME_CAM.toArray(), fov: 50, far: 300 }} gl={{ antialias: false }}>
        <Suspense fallback={null}>
          <Scene {...props} />
        </Suspense>
      </Canvas>
    </div>
  );
}
