import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseVx: number;
  baseVy: number;
  radius: number;
  hue: number; // 0 = green, 1 = blue
}

export default function NeuralBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseRef = useRef({ x: -1000, y: -1000 });
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number>(0);
  const clickRef = useRef<{ x: number; y: number; age: number } | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const COUNT = 90;
    const CONNECTION_DIST = 160;
    const MOUSE_DIST = 220;
    const MOUSE_REPEL_DIST = 80;

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    const initParticles = () => {
      particlesRef.current = Array.from({ length: COUNT }, () => {
        const vx = (Math.random() - 0.5) * 0.4;
        const vy = (Math.random() - 0.5) * 0.4;
        return {
          x: Math.random() * window.innerWidth,
          y: Math.random() * window.innerHeight,
          vx,
          vy,
          baseVx: vx,
          baseVy: vy,
          radius: 1 + Math.random() * 1.2,
          hue: Math.random() > 0.75 ? 1 : 0,
        };
      });
    };

    resize();
    initParticles();

    const onResize = () => {
      resize();
    };

    const onMouseMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY };
    };

    const onClick = (e: MouseEvent) => {
      clickRef.current = { x: e.clientX, y: e.clientY, age: 0 };
    };

    window.addEventListener("resize", onResize);
    window.addEventListener("mousemove", onMouseMove);
    window.addEventListener("click", onClick);

    const draw = () => {
      const { width, height } = canvas;
      ctx.clearRect(0, 0, width, height);

      const particles = particlesRef.current;
      const mouse = mouseRef.current;

      // Advance click ripple
      if (clickRef.current) {
        clickRef.current.age += 1;
        if (clickRef.current.age > 60) clickRef.current = null;
      }

      // Draw click ripple wave
      if (clickRef.current) {
        const { x, y, age } = clickRef.current;
        const radius = age * 6;
        const alpha = Math.max(0, 0.4 - age / 60);
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(0, 255, 135, ${alpha})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Second wave offset
        if (age > 8) {
          const r2 = (age - 8) * 6;
          const a2 = Math.max(0, 0.25 - (age - 8) / 52);
          ctx.beginPath();
          ctx.arc(x, y, r2, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(0, 209, 255, ${a2})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      // Update positions with mouse influence
      for (const p of particles) {
        const dxm = p.x - mouse.x;
        const dym = p.y - mouse.y;
        const dm = Math.sqrt(dxm * dxm + dym * dym);

        // Mouse repulsion within close range
        if (dm < MOUSE_REPEL_DIST && dm > 0) {
          const strength = (MOUSE_REPEL_DIST - dm) / MOUSE_REPEL_DIST;
          p.vx += (dxm / dm) * strength * 0.15;
          p.vy += (dym / dm) * strength * 0.15;
        }

        // Blend back toward base velocity (damping)
        p.vx = p.vx * 0.97 + p.baseVx * 0.03;
        p.vy = p.vy * 0.97 + p.baseVy * 0.03;

        // Speed limit
        const speed = Math.sqrt(p.vx * p.vx + p.vy * p.vy);
        if (speed > 1.5) {
          p.vx = (p.vx / speed) * 1.5;
          p.vy = (p.vy / speed) * 1.5;
        }

        p.x += p.vx;
        p.y += p.vy;

        // Wrap edges
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;
      }

      // Draw connections
      for (let i = 0; i < particles.length; i++) {
        const a = particles[i];
        const dxm = a.x - mouse.x;
        const dym = a.y - mouse.y;
        const dm = Math.sqrt(dxm * dxm + dym * dym);
        const nearMouse = dm < MOUSE_DIST;

        for (let j = i + 1; j < particles.length; j++) {
          const b = particles[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < CONNECTION_DIST) {
            const distAlpha = 1 - dist / CONNECTION_DIST;

            // Lines near cursor are brighter
            const mouseBoost = nearMouse ? 1 - dm / MOUSE_DIST : 0;
            const alpha = distAlpha * (0.08 + mouseBoost * 0.22);

            // Color shift: green-to-blue gradient based on particle hues
            const mixHue = (a.hue + b.hue) / 2;
            if (mixHue > 0.5) {
              ctx.strokeStyle = `rgba(0, 209, 255, ${alpha})`;
            } else {
              ctx.strokeStyle = `rgba(0, 255, 135, ${alpha})`;
            }

            ctx.lineWidth = nearMouse ? 1.2 : 0.8;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Draw particles
      for (const p of particles) {
        const dxm = p.x - mouse.x;
        const dym = p.y - mouse.y;
        const dm = Math.sqrt(dxm * dxm + dym * dym);
        const glowBoost = dm < MOUSE_DIST ? (1 - dm / MOUSE_DIST) * 0.6 : 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius + glowBoost * 2, 0, Math.PI * 2);

        if (p.hue > 0.5) {
          ctx.fillStyle = `rgba(0, 209, 255, ${0.4 + glowBoost * 0.5})`;
        } else {
          ctx.fillStyle = `rgba(0, 255, 135, ${0.35 + glowBoost * 0.5})`;
        }
        ctx.fill();

        // Glow ring on close-to-cursor particles
        if (glowBoost > 0.3) {
          ctx.beginPath();
          ctx.arc(p.x, p.y, (p.radius + 2) * (1 + glowBoost), 0, Math.PI * 2);
          ctx.strokeStyle =
            p.hue > 0.5
              ? `rgba(0, 209, 255, ${glowBoost * 0.3})`
              : `rgba(0, 255, 135, ${glowBoost * 0.3})`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      rafRef.current = requestAnimationFrame(draw);
    };

    rafRef.current = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("click", onClick);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        zIndex: 0,
        pointerEvents: "none",
        width: "100%",
        height: "100%",
      }}
    />
  );
}
