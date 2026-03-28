import { motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { activityFeed } from "../../data/data";
import { useMouseParallax } from "../../hooks/useMouseParallax";
import { useScrollVelocity } from "../../hooks/useScrollVelocity";

// ── Karma Particle Burst ────────────────────────────────────────────────────
interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  opacity: number;
  color: string;
  isText: boolean;
  rotation: number;
  rotationSpeed: number;
  size: number;
}

function useKarmaCanvas(canvasRef: React.RefObject<HTMLCanvasElement | null>) {
  const particlesRef = useRef<Particle[]>([]);
  const rafRef = useRef<number>(0);
  const activeRef = useRef(false);

  const drawLoop = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    particlesRef.current = particlesRef.current.filter((p) => p.opacity > 0.02);

    for (const p of particlesRef.current) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.opacity);

      if (p.isText) {
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rotation);
        ctx.fillStyle = p.color;
        ctx.font = `bold ${10 + p.size}px "Geist Mono", monospace`;
        ctx.fillText("µ", -5, 4);
      } else {
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.08;
      p.vx *= 0.99;
      p.opacity -= 0.022;
      p.rotation += p.rotationSpeed;
    }

    if (particlesRef.current.length > 0) {
      rafRef.current = requestAnimationFrame(drawLoop);
    } else {
      activeRef.current = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }, [canvasRef]);

  const burst = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const cx = canvas.width / 2;
    const cy = canvas.height / 2;

    const newParticles: Particle[] = Array.from({ length: 70 }, () => {
      const angle = Math.random() * Math.PI * 2;
      const speed = 2.5 + Math.random() * 6;
      return {
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 1.5,
        opacity: 1,
        color:
          Math.random() < 0.7
            ? "#00FF87"
            : Math.random() < 0.5
              ? "#00D1FF"
              : "#FFD700",
        isText: Math.random() < 0.3,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.3,
        size: 2 + Math.random() * 3,
      };
    });

    particlesRef.current = [...particlesRef.current, ...newParticles];

    if (!activeRef.current) {
      activeRef.current = true;
      rafRef.current = requestAnimationFrame(drawLoop);
    }
  }, [canvasRef, drawLoop]);

  useEffect(() => {
    return () => cancelAnimationFrame(rafRef.current);
  }, []);

  return burst;
}

// ── HeroSection ─────────────────────────────────────────────────────────────
export default function HeroSection() {
  const velocity = useScrollVelocity();
  const parallax = useMouseParallax();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const burst = useKarmaCanvas(canvasRef);
  // Stable glitch state: store the random offsets at the moment the glitch fires
  // so they don't change on every re-render during the glitch window
  const [glitchFrame, setGlitchFrame] = useState<{
    active: boolean;
    learnOffset: number;
    boldlyOffset: number;
  }>({ active: false, learnOffset: 0, boldlyOffset: 0 });

  // Wider range: 600→900 makes the kinetic weight change unmistakeable
  const fontWeight = Math.round(600 + velocity * 300);
  // Width also shifts with velocity — compressed at rest, expanded at speed
  const fontWidth = Math.round(88 + velocity * 24);

  const marqueeText = `${activityFeed.join("  •  ")}  •  ${activityFeed.join("  •  ")}`;

  // Periodic glitch — offsets computed once per glitch trigger (stable during render)
  useEffect(() => {
    let timeout: ReturnType<typeof setTimeout>;
    const schedule = () => {
      const delay = 5000 + Math.random() * 4000;
      timeout = setTimeout(() => {
        // Bake the random offsets into state so they're stable for the glitch duration
        setGlitchFrame({
          active: true,
          learnOffset: Math.random() * 6 - 3,
          boldlyOffset: Math.random() * 4 - 2,
        });
        setTimeout(
          () =>
            setGlitchFrame({ active: false, learnOffset: 0, boldlyOffset: 0 }),
          180,
        );
        schedule();
      }, delay);
    };
    schedule();
    return () => clearTimeout(timeout);
  }, []);

  return (
    <section
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        position: "relative",
        padding: "6rem 1.5rem 0",
        textAlign: "center",
        overflow: "hidden",
      }}
    >
      {/* Depth layer 0 — extreme background glow, slowest */}
      <div
        style={{
          position: "absolute",
          inset: "-40px",
          backgroundImage:
            "radial-gradient(ellipse 90% 60% at 50% 50%, rgba(0,255,135,0.03) 0%, transparent 60%), radial-gradient(ellipse 40% 30% at 20% 80%, rgba(0,209,255,0.04) 0%, transparent 50%)",
          pointerEvents: "none",
          transform: `translate(${parallax.x * 8}px, ${parallax.y * 6}px)`,
          willChange: "transform",
        }}
      />

      {/* Depth layer 1 — grid, slowest parallax */}
      <div
        style={{
          position: "absolute",
          inset: "-20px",
          backgroundImage:
            "linear-gradient(rgba(0,255,135,0.025) 1px, transparent 1px), linear-gradient(90deg, rgba(0,255,135,0.025) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
          pointerEvents: "none",
          transform: `translate(${parallax.x * 15}px, ${parallax.y * 10}px)`,
          willChange: "transform",
        }}
      />

      {/* Depth layer 2 — radial glow, medium parallax */}
      <div
        style={{
          position: "absolute",
          inset: "-30px",
          backgroundImage:
            "radial-gradient(ellipse 60% 40% at 50% 50%, rgba(0,255,135,0.06) 0%, transparent 70%)",
          pointerEvents: "none",
          transform: `translate(${parallax.x * 28}px, ${parallax.y * 20}px)`,
          willChange: "transform",
        }}
      />

      {/* Depth layer 3 — scattered dots, fastest parallax */}
      <div
        style={{
          position: "absolute",
          inset: "-10px",
          backgroundImage:
            "radial-gradient(circle, rgba(0,255,135,0.06) 1px, transparent 1px), radial-gradient(circle, rgba(0,209,255,0.04) 1px, transparent 1px)",
          backgroundSize: "120px 120px, 80px 80px",
          backgroundPosition: "0 0, 40px 40px",
          pointerEvents: "none",
          transform: `translate(${parallax.x * 40}px, ${parallax.y * 30}px)`,
          willChange: "transform",
        }}
      />

      {/* Chapter tag */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        style={{
          display: "inline-flex",
          alignItems: "center",
          gap: "8px",
          padding: "6px 16px",
          border: "1px solid rgba(0,255,135,0.3)",
          borderRadius: "2px",
          marginBottom: "2rem",
          fontFamily: '"Geist Mono", monospace',
          fontSize: "12px",
          color: "rgba(0,255,135,0.8)",
          letterSpacing: "0.15em",
          textTransform: "uppercase",
          position: "relative",
          zIndex: 1,
          background: "rgba(0,255,135,0.03)",
          backdropFilter: "blur(10px)",
        }}
      >
        <span
          style={{
            width: 6,
            height: 6,
            borderRadius: "50%",
            background: "#00FF87",
            boxShadow: "0 0 8px #00FF87",
            display: "inline-block",
            animation: "glow-pulse 2s ease-in-out infinite",
          }}
        />
        FISAT Student Chapter · 2026
      </motion.div>

      {/* Headline — variable font weight driven by scroll velocity */}
      <div
        style={{
          marginBottom: "2.5rem",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "0",
          position: "relative",
          zIndex: 1,
        }}
      >
        <motion.span
          initial={{ x: -160, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.75, delay: 0.35, ease: [0.16, 1, 0.3, 1] }}
          style={{
            fontFamily: '"Cabinet Grotesk", sans-serif',
            fontSize: "clamp(5rem, 14vw, 12rem)",
            // font-variation-settings transitions smoothly at 80ms — fast enough
            // to feel reactive, slow enough not to strobe
            fontVariationSettings: `"wght" ${fontWeight}, "wdth" ${fontWidth}`,
            letterSpacing: "-0.05em",
            lineHeight: 0.88,
            color: "#00FF87",
            textShadow: glitchFrame.active
              ? `${glitchFrame.learnOffset * 1.5}px 0 rgba(0,209,255,0.85), ${-glitchFrame.learnOffset}px 0 rgba(255,0,100,0.65), 0 0 60px rgba(0,255,135,0.5)`
              : "0 0 60px rgba(0,255,135,0.45), 0 0 160px rgba(0,255,135,0.15)",
            display: "block",
            // Split willChange — font-variation is separate from text-shadow
            // to avoid forcing a new stacking context that can break z-index
            willChange: "font-variation-settings",
            transform: glitchFrame.active
              ? `translate(${glitchFrame.learnOffset}px, 0) skewX(${glitchFrame.learnOffset * 0.3}deg)`
              : "translate(0,0)",
            // Dedicated transition for font-variation (80ms) + glitch props (50ms)
            transition:
              "font-variation-settings 80ms ease, text-shadow 50ms ease, transform 50ms ease",
            clipPath: glitchFrame.active
              ? "polygon(0 0, 100% 0, 100% 48%, 0 44%)"
              : "none",
          }}
        >
          LEARN.
        </motion.span>
        <motion.span
          initial={{ x: 160, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 0.75, delay: 0.55, ease: [0.16, 1, 0.3, 1] }}
          style={{
            fontFamily: '"Cabinet Grotesk", sans-serif',
            fontSize: "clamp(5rem, 14vw, 12rem)",
            fontVariationSettings: `"wght" ${fontWeight}, "wdth" ${fontWidth}`,
            letterSpacing: "-0.05em",
            lineHeight: 0.88,
            color: "#fff",
            textShadow: glitchFrame.active
              ? `${-glitchFrame.boldlyOffset}px 0 rgba(0,255,135,0.7), ${glitchFrame.boldlyOffset * 1.2}px 0 rgba(0,209,255,0.55)`
              : "0 0 80px rgba(255,255,255,0.06)",
            display: "block",
            willChange: "font-variation-settings",
            transform: glitchFrame.active
              ? `translate(${glitchFrame.boldlyOffset}px, 0)`
              : "translate(0,0)",
            transition:
              "font-variation-settings 80ms ease, text-shadow 50ms ease, transform 50ms ease",
          }}
        >
          BOLDLY.
        </motion.span>
      </div>

      {/* Subtext */}
      <motion.p
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: 0.85 }}
        style={{
          fontSize: "clamp(1rem, 2.5vw, 1.2rem)",
          color: "rgba(255,255,255,0.5)",
          maxWidth: "520px",
          lineHeight: 1.7,
          marginBottom: "3rem",
          fontFamily: '"Outfit", sans-serif',
          letterSpacing: "0.01em",
          position: "relative",
          zIndex: 1,
        }}
      >
        µLearn FISAT — Building the Next Generation of Engineering Innovators at
        Hormis Nagar
      </motion.p>

      {/* CTA + Karma Particle Canvas */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, delay: 1.1 }}
        style={{ position: "relative", zIndex: 2 }}
      >
        {/* Particle burst canvas — centered behind button, non-interactive */}
        <canvas
          ref={canvasRef}
          width={400}
          height={320}
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            pointerEvents: "none",
            zIndex: 0,
          }}
        />

        <button
          type="button"
          data-magnetic
          onMouseEnter={burst}
          style={{
            transition:
              "transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.2s ease",
            padding: "1rem 3rem",
            background: "#00FF87",
            color: "#050505",
            border: "none",
            borderRadius: "2px",
            fontSize: "1rem",
            fontFamily: '"Cabinet Grotesk", sans-serif',
            fontWeight: 900,
            letterSpacing: "0.1em",
            cursor: "none",
            minHeight: "56px",
            boxShadow:
              "0 0 24px rgba(0,255,135,0.5), 0 0 80px rgba(0,255,135,0.22), inset 0 1px 0 rgba(255,255,255,0.2)",
            animation: "glow-pulse 2s ease-in-out infinite",
            position: "relative",
            zIndex: 1,
            textTransform: "uppercase",
          }}
        >
          JOIN THE CIRCLE →
        </button>
      </motion.div>

      {/* Stats quick bar — tighter margin so it reads as part of a composed
          "info base" together with the scroll hint and activity ticker */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 1.35, duration: 0.7 }}
        style={{
          display: "flex",
          gap: "0",
          marginTop: "3rem",
          flexWrap: "wrap",
          justifyContent: "center",
          border: "1px solid rgba(0,255,135,0.12)",
          borderRadius: "2px",
          overflow: "hidden",
          position: "relative",
          zIndex: 1,
          backdropFilter: "blur(10px)",
          background: "rgba(0,0,0,0.2)",
        }}
      >
        {[
          { label: "Members", value: "450+", accent: "#00FF87" },
          { label: "Learning Circles", value: "15+", accent: "#00D1FF" },
          { label: "Karma Mined", value: "125k+", accent: "#00FF87" },
        ].map((s, i) => (
          <div
            key={s.label}
            style={{
              textAlign: "center",
              padding: "1.5rem 2.5rem",
              borderRight: i < 2 ? "1px solid rgba(0,255,135,0.12)" : "none",
              flex: "1 1 140px",
            }}
          >
            <div
              style={{
                fontFamily: '"Cabinet Grotesk", sans-serif',
                fontSize: "2rem",
                fontWeight: 900,
                color: s.accent,
                letterSpacing: "-0.02em",
                lineHeight: 1,
              }}
            >
              {s.value}
            </div>
            <div
              style={{
                fontSize: "0.7rem",
                color: "rgba(255,255,255,0.35)",
                letterSpacing: "0.12em",
                textTransform: "uppercase",
                marginTop: "0.4rem",
                fontFamily: '"Geist Mono", monospace',
              }}
            >
              {s.label}
            </div>
          </div>
        ))}
      </motion.div>

      {/* Scroll hint — reduced bottom padding so gap to ticker is tight */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2, duration: 1 }}
        style={{
          marginTop: "2rem",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: "8px",
          position: "relative",
          zIndex: 1,
          paddingBottom: "2.5rem",
        }}
      >
        <span
          style={{
            fontSize: "10px",
            color: "rgba(0,255,135,0.35)",
            fontFamily: '"Geist Mono", monospace',
            letterSpacing: "0.2em",
            textTransform: "uppercase",
          }}
        >
          SCROLL
        </span>
        <div
          style={{
            width: "1px",
            height: "40px",
            background:
              "linear-gradient(180deg, rgba(0,255,135,0.4) 0%, transparent 100%)",
            animation: "scroll-hint 2s ease-in-out infinite",
          }}
        />
      </motion.div>

      {/* Activity Pulse Ticker */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          borderTop: "1px solid rgba(0,255,135,0.08)",
          background: "rgba(0,255,135,0.02)",
          overflow: "hidden",
          padding: "0.9rem 0",
          zIndex: 1,
        }}
      >
        <div
          style={{
            display: "flex",
            gap: "0",
            whiteSpace: "nowrap",
            animation: "marquee 25s linear infinite",
          }}
        >
          {(["first", "second"] as const).map((id) => (
            <span
              key={id}
              style={{
                fontFamily: '"Geist Mono", monospace',
                fontSize: "12px",
                color: "rgba(0,255,135,0.6)",
                letterSpacing: "0.05em",
                paddingRight: "4rem",
              }}
            >
              {marqueeText}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
