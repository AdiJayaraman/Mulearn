import { useEffect, useRef, useState } from "react";

interface ParallaxCoords {
  x: number;
  y: number;
}

/**
 * Tracks mousemove on window.
 * Returns { x, y } normalized -1 to 1 relative to viewport center.
 * Smoothly interpolates via lerp(current, target, 0.05) in RAF.
 */
export function useMouseParallax(): ParallaxCoords {
  const [coords, setCoords] = useState<ParallaxCoords>({ x: 0, y: 0 });
  const target = useRef<ParallaxCoords>({ x: 0, y: 0 });
  const current = useRef<ParallaxCoords>({ x: 0, y: 0 });
  const rafRef = useRef<number>(0);

  useEffect(() => {
    const onMouseMove = (e: MouseEvent) => {
      target.current = {
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: (e.clientY / window.innerHeight) * 2 - 1,
      };
    };

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

    const animate = () => {
      current.current = {
        x: lerp(current.current.x, target.current.x, 0.05),
        y: lerp(current.current.y, target.current.y, 0.05),
      };
      setCoords({ ...current.current });
      rafRef.current = requestAnimationFrame(animate);
    };

    window.addEventListener("mousemove", onMouseMove);
    rafRef.current = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return coords;
}
