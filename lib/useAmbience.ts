"use client";
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Synthesised stadium atmosphere via Web Audio (no audio files): low-passed brown noise swelling slowly
 * like a distant crowd, plus a soft chime when an event is selected. Needs a user gesture to start.
 */
export function useAmbience() {
  const ctx = useRef<AudioContext | null>(null);
  const [on, setOn] = useState(false);

  const start = () => {
    const AC = window.AudioContext || (window as any).webkitAudioContext;
    const c: AudioContext = new AC();
    ctx.current = c;

    const len = c.sampleRate * 4;
    const buf = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      let last = 0;
      for (let i = 0; i < len; i++) { last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.5; } // brown noise
    }
    const src = c.createBufferSource();
    src.buffer = buf; src.loop = true;
    const lp = c.createBiquadFilter();
    lp.type = "lowpass"; lp.frequency.value = 850;
    const gain = c.createGain();
    gain.gain.value = 0;
    const lfo = c.createOscillator(); // slow swell of the "crowd"
    lfo.frequency.value = 0.11;
    const lfoDepth = c.createGain();
    lfoDepth.gain.value = 0.045;
    lfo.connect(lfoDepth).connect(gain.gain);
    src.connect(lp).connect(gain).connect(c.destination);
    src.start(); lfo.start();
    gain.gain.setTargetAtTime(0.11, c.currentTime, 1.5);
  };

  const toggle = useCallback(() => {
    if (!ctx.current) { start(); setOn(true); return; }
    if (ctx.current.state === "running") { ctx.current.suspend(); setOn(false); }
    else { ctx.current.resume(); setOn(true); }
  }, []);

  /** A short bell-like note; `seed` picks a pentatonic pitch so a tour through history sounds melodic. */
  const chime = useCallback((seed: number) => {
    const c = ctx.current;
    if (!c || c.state !== "running") return;
    const scale = [523.25, 587.33, 659.25, 783.99, 880, 987.77, 1174.66];
    const o = c.createOscillator(), g = c.createGain();
    o.type = "sine"; o.frequency.value = scale[Math.abs(seed) % scale.length];
    g.gain.setValueAtTime(0.0001, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.06, c.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 1.4);
    o.connect(g).connect(c.destination);
    o.start(); o.stop(c.currentTime + 1.5);
  }, []);

  useEffect(() => () => { ctx.current?.close(); }, []);

  return { on, toggle, chime };
}
