import { useEffect, useRef, useState } from "react";

type CursorState = "default" | "link" | "button";

// Target ring radius per state — transitions via CSS on the circle element itself
const RING_RADIUS: Record<CursorState, number> = {
  default: 16,
  link: 20,
  button: 22,
};

const RING_COLOR: Record<CursorState, string> = {
  default: "#00FF87",
  link: "#00D1FF",
  button: "#FFD700",
};

const DOT_COLOR: Record<CursorState, string> = {
  default: "#00FF87",
  link: "#00D1FF",
  button: "#FFD700",
};

function getStateForTarget(el: HTMLElement | null): CursorState {
  if (!el) return "default";
  if (el.closest("button")) return "button";
  if (el.closest("a") || el.closest("[data-magnetic]")) return "link";
  return "default";
}

interface TrailPoint {
  x: number;
  y: number;
}

export default function CustomCursor() {
  const svgRef = useRef<SVGSVGElement>(null);
  const mainRingRef = useRef<SVGCircleElement>(null);
  const dashRingRef = useRef<SVGCircleElement>(null);
  const dotRef = useRef<SVGCircleElement>(null);
  const crosshairRef = useRef<SVGGElement>(null);
  const glowRingRef = useRef<SVGCircleElement>(null);

  // RAF-driven positions — cursor lerps toward mouse
  const targetPos = useRef({ x: -200, y: -200 });
  const currentPos = useRef({ x: -200, y: -200 });
  // Dot trails slightly behind cursor (extra lag)
  const dotPos = useRef({ x: -200, y: -200 });
  const rafRef = useRef<number>(0);

  const [cursorState, setCursorState] = useState<CursorState>("default");
  const cursorStateRef = useRef<CursorState>("default");
  cursorStateRef.current = cursorState;

  const trailRef = useRef<TrailPoint[]>([]);
  const trailCanvasRef = useRef<HTMLCanvasElement>(null);
  const clickPulseRef = useRef<{ age: number; x: number; y: number } | null>(
    null,
  );

  useEffect(() => {
    const svg = svgRef.current;
    const trailCanvas = trailCanvasRef.current;
    if (!svg || !trailCanvas) return;

    const ctx = trailCanvas.getContext("2d");

    const resizeCanvas = () => {
      trailCanvas.width = window.innerWidth;
      trailCanvas.height = window.innerHeight;
    };
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    const onMouseMove = (e: MouseEvent) => {
      targetPos.current = { x: e.clientX, y: e.clientY };
      trailRef.current.push({ x: e.clientX, y: e.clientY });
      if (trailRef.current.length > 12) trailRef.current.shift();

      const state = getStateForTarget(e.target as HTMLElement);
      setCursorState((prev) => (prev !== state ? state : prev));
    };

    const onMouseOver = (e: MouseEvent) => {
      setCursorState(getStateForTarget(e.target as HTMLElement));
    };

    const onMouseOut = (e: MouseEvent) => {
      const related = e.relatedTarget as HTMLElement | null;
      setCursorState(related ? getStateForTarget(related) : "default");
    };

    const onMouseDown = (e: MouseEvent) => {
      clickPulseRef.current = { age: 0, x: e.clientX, y: e.clientY };
    };

    const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

    const animate = () => {
      // Smooth cursor position (fast lerp)
      currentPos.current.x = lerp(
        currentPos.current.x,
        targetPos.current.x,
        0.18,
      );
      currentPos.current.y = lerp(
        currentPos.current.y,
        targetPos.current.y,
        0.18,
      );
      // Dot lags further behind (slower lerp = more trailing)
      dotPos.current.x = lerp(dotPos.current.x, targetPos.current.x, 0.32);
      dotPos.current.y = lerp(dotPos.current.y, targetPos.current.y, 0.32);

      const cx = currentPos.current.x;
      const cy = currentPos.current.y;
      const dx = dotPos.current.x;
      const dy = dotPos.current.y;

      // Translate the entire SVG to cursor position
      if (svg) svg.style.transform = `translate(${cx}px, ${cy}px)`;
      // Translate dot separately (it lags behind)
      if (dotRef.current) {
        dotRef.current.style.transform = `translate(${dx - cx}px, ${dy - cy}px)`;
      }

      // Draw trail
      if (ctx && trailCanvas) {
        ctx.clearRect(0, 0, trailCanvas.width, trailCanvas.height);

        const trail = trailRef.current;
        const state = cursorStateRef.current;
        const trailColor =
          state === "link"
            ? "0, 209, 255"
            : state === "button"
              ? "255, 215, 0"
              : "0, 255, 135";

        for (let i = 0; i < trail.length - 1; i++) {
          const pt = trail[i];
          const next = trail[i + 1];
          const t = i / trail.length;
          ctx.beginPath();
          ctx.moveTo(pt.x, pt.y);
          ctx.lineTo(next.x, next.y);
          ctx.strokeStyle = `rgba(${trailColor}, ${t * 0.28})`;
          ctx.lineWidth = t * 2;
          ctx.lineCap = "round";
          ctx.stroke();
        }

        // Click pulse
        if (clickPulseRef.current) {
          const { x: px, y: py, age } = clickPulseRef.current;
          const pAlpha = Math.max(0, 0.55 - age / 22);
          ctx.beginPath();
          ctx.arc(px, py, age * 5, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(0, 255, 135, ${pAlpha})`;
          ctx.lineWidth = 1.5;
          ctx.stroke();
          clickPulseRef.current.age += 1;
          if (clickPulseRef.current.age > 22) clickPulseRef.current = null;
        }
      }

      rafRef.current = requestAnimationFrame(animate);
    };

    rafRef.current = requestAnimationFrame(animate);
    document.addEventListener("mousemove", onMouseMove, { passive: true });
    document.addEventListener("mouseover", onMouseOver, { passive: true });
    document.addEventListener("mouseout", onMouseOut, { passive: true });
    document.addEventListener("mousedown", onMouseDown);

    return () => {
      document.removeEventListener("mousemove", onMouseMove);
      document.removeEventListener("mouseover", onMouseOver);
      document.removeEventListener("mouseout", onMouseOut);
      document.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("resize", resizeCanvas);
      cancelAnimationFrame(rafRef.current);
    };
  }, []);

  const r = RING_RADIUS[cursorState];
  const color = RING_COLOR[cursorState];
  const dotColor = DOT_COLOR[cursorState];

  return (
    <>
      {/* Trail canvas */}
      <canvas
        ref={trailCanvasRef}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          zIndex: 99997,
          pointerEvents: "none",
          width: "100%",
          height: "100%",
        }}
      />

      {/* Unified morphing SVG — single element, translate = cursor pos */}
      <svg
        ref={svgRef}
        style={{
          position: "fixed",
          top: 0,
          left: 0,
          zIndex: 99999,
          pointerEvents: "none",
          overflow: "visible",
          width: 0,
          height: 0,
        }}
        aria-hidden="true"
      >
        {/* ── Outer ambient glow ring — always present, color-morphs ── */}
        <circle
          ref={glowRingRef}
          cx={0}
          cy={0}
          r={r + 8}
          fill="none"
          stroke={color}
          strokeWidth="0.5"
          style={{
            opacity: 0.1,
            transition:
              "r 0.22s cubic-bezier(0.16, 1, 0.3, 1), stroke 0.22s ease",
          }}
        />

        {/* ── Main ring — radius, color, strokeWidth all morph ── */}
        <circle
          ref={mainRingRef}
          cx={0}
          cy={0}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={cursorState === "button" ? 1.5 : 1.5}
          // Button state: draw brackets as dasharray gaps
          strokeDasharray={
            cursorState === "button"
              ? `${r * 0.7} ${r * 0.8}` // bracket-like dash pattern
              : cursorState === "default"
                ? "none"
                : "none"
          }
          strokeDashoffset={cursorState === "button" ? `${r * 0.4}` : "0"}
          strokeLinecap="round"
          style={{
            transition: [
              "r 0.22s cubic-bezier(0.16, 1, 0.3, 1)",
              "stroke 0.22s ease",
              "stroke-dasharray 0.22s ease",
              "stroke-dashoffset 0.22s ease",
              "opacity 0.22s ease",
            ].join(", "),
          }}
        />

        {/* ── Spinning dashed ring — only visible on "link" ── */}
        <circle
          ref={dashRingRef}
          cx={0}
          cy={0}
          r={20}
          fill="none"
          stroke="#00D1FF"
          strokeWidth="1"
          strokeDasharray="3 5"
          style={{
            opacity: cursorState === "link" ? 0.6 : 0,
            transition: "opacity 0.22s ease",
            animation: "spin-slow 3s linear infinite",
            transformOrigin: "0 0",
            transformBox: "fill-box",
          }}
        />

        {/* ── Crosshair lines — only visible on "link", fade in ── */}
        <g
          ref={crosshairRef}
          style={{
            opacity: cursorState === "link" ? 0.9 : 0,
            transition: "opacity 0.22s ease",
          }}
        >
          <line
            x1={-12}
            y1={0}
            x2={12}
            y2={0}
            stroke="#00D1FF"
            strokeWidth="1"
          />
          <line
            x1={0}
            y1={-12}
            x2={0}
            y2={12}
            stroke="#00D1FF"
            strokeWidth="1"
          />
        </g>

        {/* ── Center dot — lags behind cursor for trailing feel ── */}
        <circle
          ref={dotRef}
          cx={0}
          cy={0}
          r={cursorState === "button" ? 3 : 2}
          fill={dotColor}
          style={{
            transition:
              "fill 0.22s ease, r 0.22s cubic-bezier(0.16, 1, 0.3, 1)",
            // The translate is driven by RAF (dotPos - cursorPos offset)
          }}
        />
      </svg>
    </>
  );
}
