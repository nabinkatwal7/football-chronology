"use client";
import { useMemo } from "react";
import * as THREE from "three";

/** Repeating white net pattern on a transparent canvas (alpha-tested, so it needs no extra geometry). */
function useNetTexture(repeatX: number, repeatY: number) {
  return useMemo(() => {
    const c = document.createElement("canvas");
    c.width = c.height = 64;
    const g = c.getContext("2d")!;
    g.strokeStyle = "rgba(255,255,255,0.9)";
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(0, 0); g.lineTo(64, 64);
    g.moveTo(64, 0); g.lineTo(0, 64);
    g.stroke();
    const t = new THREE.CanvasTexture(c);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeatX, repeatY);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [repeatX, repeatY]);
}

/** Regulation-proportioned goal (7.32 m x 2.44 m) with posts, crossbar, depth stays and a diamond-mesh net. */
export function GoalPost({ position = [0, 0, 0] as [number, number, number], width = 7.32, height = 2.44, depth = 2 }) {
  const r = 0.06;
  const back = useNetTexture(width * 3, height * 3);
  const side = useNetTexture(depth * 3, height * 3);
  const top = useNetTexture(width * 3, depth * 3);
  const white = <meshPhysicalMaterial color="#f4f4f4" roughness={0.3} metalness={0.4} clearcoat={0.5} />;
  const net = (map: THREE.Texture) => (
    <meshBasicMaterial map={map} transparent alphaTest={0.3} side={THREE.DoubleSide} opacity={0.75} />
  );
  return (
    <group position={position}>
      {[-width / 2, width / 2].map((x) => (
        <mesh key={x} position={[x, height / 2, 0]} castShadow>
          <cylinderGeometry args={[r, r, height, 16]} />
          {white}
        </mesh>
      ))}
      <mesh position={[0, height, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[r, r, width + r * 2, 16]} />
        {white}
      </mesh>
      {/* Back net, side nets, roof net */}
      <mesh position={[0, height / 2, -depth]}><planeGeometry args={[width, height]} />{net(back)}</mesh>
      {[-width / 2, width / 2].map((x) => (
        <mesh key={x} position={[x, height / 2, -depth / 2]} rotation={[0, Math.PI / 2, 0]}>
          <planeGeometry args={[depth, height]} />{net(side)}
        </mesh>
      ))}
      <mesh position={[0, height, -depth / 2]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[width, depth]} />{net(top)}</mesh>
    </group>
  );
}
