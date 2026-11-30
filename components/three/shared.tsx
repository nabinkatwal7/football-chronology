"use client";
import { useEffect, useRef, useState } from "react";
import { Environment, Lightformer } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette, Noise } from "@react-three/postprocessing";

export function useReducedMotion() {
  const [r, setR] = useState(false);
  useEffect(() => {
    const m = window.matchMedia("(prefers-reduced-motion: reduce)");
    setR(m.matches);
    const f = () => setR(m.matches);
    m.addEventListener("change", f);
    return () => m.removeEventListener("change", f);
  }, []);
  return r;
}

/** True while the wrapper element is on screen; scenes pause their render loop when false. */
export function useOnScreen<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  const [on, setOn] = useState(true);
  useEffect(() => {
    if (!ref.current) return;
    const io = new IntersectionObserver(([e]) => setOn(e.isIntersecting));
    io.observe(ref.current);
    return () => io.disconnect();
  }, []);
  return { ref, on };
}

/**
 * Local image-based lighting built from Lightformers: gives metals something to reflect
 * without downloading an HDR file (so scenes work offline and never suspend on a network fetch).
 */
export function StudioEnv() {
  return (
    <Environment resolution={128}>
      <Lightformer form="rect" intensity={4} position={[0, 5, -6]} scale={[10, 3, 1]} />
      <Lightformer form="rect" intensity={2} position={[-6, 1, 2]} rotation-y={Math.PI / 2} scale={[6, 4, 1]} />
      <Lightformer form="rect" intensity={2} position={[6, 1, 2]} rotation-y={-Math.PI / 2} scale={[6, 4, 1]} />
      <Lightformer form="ring" intensity={3} color="#ffe8b0" position={[0, -2, 5]} scale={4} />
    </Environment>
  );
}

/**
 * Real stadium HDRI (CC0, Poly Haven) for image-based lighting and, optionally, as the visible
 * background. With `ground`, the photo's floor is projected onto a plane so objects stand on it.
 */
export function HdriEnv({ file, background = false, ground = false, intensity = 1, bgIntensity = 1 }: {
  file: string; background?: boolean; ground?: boolean; intensity?: number; bgIntensity?: number;
}) {
  return (
    <Environment
      files={file}
      background={background}
      environmentIntensity={intensity}
      backgroundIntensity={bgIntensity}
      ground={ground ? { height: 6, radius: 40, scale: 100 } : undefined}
    />
  );
}

/** Bloom post-processing; only bright (emissive) materials glow. */
export function Glow({ intensity = 0.9, threshold = 0.65, cinematic = false }: { intensity?: number; threshold?: number; cinematic?: boolean }) {
  return (
    <EffectComposer multisampling={0}>
      <Bloom intensity={intensity} luminanceThreshold={threshold} luminanceSmoothing={0.2} mipmapBlur />
      {cinematic ? <Vignette offset={0.25} darkness={0.75} /> : <></>}
      {cinematic ? <Noise opacity={0.04} /> : <></>}
    </EffectComposer>
  );
}
