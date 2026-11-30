"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

// Real PBR football (CC0, "Football" by Amal Kumar via Poly Haven): diffuse + normal + ARM textures.
const URL = "/models/football/football_1k.gltf";
useGLTF.preload(URL);

/** The real football model, re-centred and scaled so `radius` is its true radius. Suspends while loading. */
export function Football({ radius = 1, spin = true }: { radius?: number; spin?: boolean }) {
  const { scene } = useGLTF(URL);
  const ref = useRef<THREE.Group>(null!);

  const { obj, scale } = useMemo(() => {
    const obj = scene.clone(true); // clone so many balls can share one loaded model
    const box = new THREE.Box3().setFromObject(obj);
    const size = box.getSize(new THREE.Vector3());
    obj.position.sub(box.getCenter(new THREE.Vector3()));
    obj.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    return { obj, scale: (radius * 2) / Math.max(size.x, size.y, size.z) };
  }, [scene, radius]);

  useFrame((_, dt) => {
    if (!spin) return;
    ref.current.rotation.y += dt * 0.4;
    ref.current.rotation.x += dt * 0.1;
  });

  return (
    <group ref={ref} scale={scale}>
      <primitive object={obj} />
    </group>
  );
}
