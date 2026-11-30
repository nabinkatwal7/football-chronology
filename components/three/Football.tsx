"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

// Real PBR football (CC0, "Football" by Amal Kumar via Poly Haven): diffuse + normal + ARM textures.
const URL = "/models/football/football_1k.gltf";
useGLTF.preload(URL);

/** The real football model, re-centred and scaled so `radius` is its true radius. Suspends while loading. */
export function Football({ radius = 1, spin = true, tint }: { radius?: number; spin?: boolean; tint?: string }) {
  const { scene } = useGLTF(URL);
  const ref = useRef<THREE.Group>(null!);

  const { obj, scale } = useMemo(() => {
    const obj = scene.clone(true); // clone so many balls can share one loaded model
    const box = new THREE.Box3().setFromObject(obj);
    const size = box.getSize(new THREE.Vector3());
    obj.position.sub(box.getCenter(new THREE.Vector3()));
    obj.traverse((o) => {
      const m = o as THREE.Mesh;
      if (!m.isMesh) return;
      m.castShadow = true; m.receiveShadow = true;
      if (tint) { // aged/coloured copy; clone so the shared model is untouched
        const mat = (m.material as THREE.MeshStandardMaterial).clone();
        mat.color = new THREE.Color(tint);
        mat.roughness = 0.95;
        m.material = mat;
      }
    });
    return { obj, scale: (radius * 2) / Math.max(size.x, size.y, size.z) };
  }, [scene, radius, tint]);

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
