"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export interface Timer {
  id: string;
  label: string;
  endsAt: number;
  total: number;
  done: boolean;
}

/** Several kitchen timers at once; beeps and vibrates when one finishes. */
export function useTimers() {
  const [timers, setTimers] = useState<Timer[]>([]);
  // 0 until a timer starts; reading the clock during render would break prerendering.
  const [now, setNow] = useState(0);
  const audio = useRef<AudioContext | null>(null);

  const timersRef = useRef(timers);
  useEffect(() => {
    timersRef.current = timers;
  }, [timers]);

  const running = timers.some((t) => !t.done);
  useEffect(() => {
    if (!running) return;
    const i = setInterval(() => {
      const t = Date.now();
      setNow(t);
      const finished = timersRef.current.filter((x) => !x.done && x.endsAt <= t);
      if (!finished.length) return;
      setTimers((ts) => ts.map((x) => (finished.some((f) => f.id === x.id) ? { ...x, done: true } : x)));
      beep(audio);
      if ("vibrate" in navigator) navigator.vibrate?.([300, 150, 300]);
    }, 500);
    return () => clearInterval(i);
  }, [running]);

  const start = useCallback((label: string, minutes: number) => {
    const ms = minutes * 60_000;
    setTimers((ts) => [
      ...ts.filter((t) => t.label !== label),
      { id: `${label}-${Date.now()}`, label, endsAt: Date.now() + ms, total: ms, done: false },
    ]);
    setNow(Date.now());
  }, []);

  const cancel = useCallback((id: string) => setTimers((ts) => ts.filter((t) => t.id !== id)), []);

  return { timers, now, start, cancel };
}

function beep(ref: React.RefObject<AudioContext | null>) {
  try {
    ref.current ??= new AudioContext();
    const ctx = ref.current;
    [0, 0.35, 0.7].forEach((offset) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = 880;
      g.gain.setValueAtTime(0.0001, ctx.currentTime + offset);
      g.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + offset + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + offset + 0.25);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + offset);
      o.stop(ctx.currentTime + offset + 0.3);
    });
  } catch {
    // Audio can be blocked until the user interacts with the page; the visual alert still shows.
  }
}

export function formatClock(ms: number) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(s / 60);
  return `${m}:${String(s % 60).padStart(2, "0")}`;
}
