import { useEffect, useRef, useState } from "react";

const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * Animates a number from its current displayed value toward `target`.
 * Retargets on each `target` change without snapping — so a stale→fresh
 * update (e.g. cached 204k then API 236k) reads as one continuous climb.
 */
export function useCountUp(target: number, durationMs = 1500): number {
  const [displayed, setDisplayed] = useState(0);
  const rafRef = useRef<number | null>(null);
  const fromRef = useRef(0);

  useEffect(() => {
    if (target <= 0) return;
    fromRef.current = displayed;
    const start = performance.now();
    const delta = target - fromRef.current;

    const step = (now: number) => {
      const t = Math.min(1, (now - start) / durationMs);
      const eased = easeOutCubic(t);
      setDisplayed(fromRef.current + delta * eased);
      if (t < 1) rafRef.current = requestAnimationFrame(step);
    };

    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(step);

    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target, durationMs]);

  return displayed;
}
