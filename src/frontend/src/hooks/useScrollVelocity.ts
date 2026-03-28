import { useEffect, useRef, useState } from "react";

/**
 * Tracks scroll Y delta per ~16ms frame.
 * Returns normalized velocity 0–1 (clamp scrollDelta/80).
 * Decays toward 0 when not scrolling (multiply by 0.92 each frame).
 */
export function useScrollVelocity(): number {
  const [velocity, setVelocity] = useState(0);
  const lastScrollY = useRef(window.scrollY);
  const currentVelocity = useRef(0);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const animate = () => {
      const currentY = window.scrollY;
      const delta = Math.abs(currentY - lastScrollY.current);
      lastScrollY.current = currentY;

      // Clamp delta/80 to 0–1 range
      const target = Math.min(delta / 80, 1);

      // Blend toward target, then decay
      if (target > currentVelocity.current) {
        currentVelocity.current = target;
      } else {
        currentVelocity.current *= 0.92;
      }

      if (currentVelocity.current < 0.001) currentVelocity.current = 0;

      setVelocity(currentVelocity.current);
      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  return velocity;
}
