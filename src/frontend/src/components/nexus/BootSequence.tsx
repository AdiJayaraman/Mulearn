import { useEffect, useState } from "react";

interface BootSequenceProps {
  onComplete: () => void;
}

const bootLines = [
  { text: "> [BOOTING_FISAT_NEXUS]...", delay: 0 },
  { text: "> [MOUNTING_HORNER_LAB_DATA]...", delay: 600 },
  { text: "> [INITIALIZING_KARMA_ENGINE]...", delay: 1150 },
  { text: "> [COMPILING_PROOF_OF_WORK]...", delay: 1650 },
  { text: "> [STATUS: READY]", delay: 2100, bright: true },
];

// Scramble glitch characters
const GLITCH_CHARS = "!@#$%^&*<>[]{}|\\?/~`";
function scramble(str: string, progress: number) {
  return str
    .split("")
    .map((ch, i) => {
      if (ch === " " || ch === "." || ch === "[" || ch === "]" || ch === "_")
        return ch;
      if (i / str.length < progress) return ch;
      if (Math.random() > 0.7)
        return GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)];
      return ch;
    })
    .join("");
}

export default function BootSequence({ onComplete }: BootSequenceProps) {
  const [visibleLines, setVisibleLines] = useState<number[]>([]);
  const [isExiting, setIsExiting] = useState(false);
  const [glitchText, setGlitchText] = useState<Record<number, string>>({});
  const [progress, setProgress] = useState<Record<number, number>>({});

  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    const intervals: ReturnType<typeof setInterval>[] = [];

    bootLines.forEach((line, i) => {
      const showTimer = setTimeout(() => {
        setVisibleLines((prev) => [...prev, i]);
        // Start typing animation for this line
        let charProgress = 0;
        const typeInterval = setInterval(() => {
          charProgress = Math.min(1, charProgress + 0.08);
          setProgress((prev) => ({ ...prev, [i]: charProgress }));
          setGlitchText((prev) => ({
            ...prev,
            [i]: scramble(line.text, charProgress),
          }));
          if (charProgress >= 1) {
            clearInterval(typeInterval);
            setGlitchText((prev) => ({ ...prev, [i]: line.text }));
          }
        }, 35);
        intervals.push(typeInterval);
      }, line.delay);
      timers.push(showTimer);
    });

    const exitTimer = setTimeout(() => {
      setIsExiting(true);
    }, 2900);

    const completeTimer = setTimeout(() => {
      onComplete();
    }, 3500);

    timers.push(exitTimer, completeTimer);

    return () => {
      timers.forEach(clearTimeout);
      intervals.forEach(clearInterval);
    };
  }, [onComplete]);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        background: "#050505",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        // Circular shutter wipe outward (reveal hero) — starts at 100% and we
        // set clip-path to 0% to "close" the shutter before completing
        clipPath: isExiting
          ? "circle(0% at 50% 50%)"
          : "circle(100% at 50% 50%)",
        transition: isExiting
          ? "clip-path 0.55s cubic-bezier(0.86, 0, 0.07, 1)"
          : "none",
        overflow: "hidden",
      }}
    >
      {/* Scanline overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(0,255,135,0.012) 2px, rgba(0,255,135,0.012) 4px)",
          pointerEvents: "none",
        }}
      />

      {/* Vignette */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 80% 80% at 50% 50%, transparent 40%, rgba(0,0,0,0.8) 100%)",
          pointerEvents: "none",
        }}
      />

      <div
        style={{
          width: "min(640px, 90vw)",
          padding: "2rem",
          border: "1px solid rgba(0,255,135,0.25)",
          background: "rgba(0,255,135,0.025)",
          borderRadius: "4px",
          position: "relative",
          boxShadow:
            "0 0 60px rgba(0,255,135,0.08), inset 0 1px 0 rgba(0,255,135,0.1)",
        }}
      >
        {/* Corner decorations */}
        {["top-left", "top-right", "bottom-left", "bottom-right"].map(
          (corner) => (
            <div
              key={corner}
              style={{
                position: "absolute",
                width: "12px",
                height: "12px",
                borderColor: "rgba(0,255,135,0.5)",
                borderStyle: "solid",
                ...(corner.includes("top") ? { top: -1 } : { bottom: -1 }),
                ...(corner.includes("left") ? { left: -1 } : { right: -1 }),
                borderWidth: corner.includes("top-left")
                  ? "2px 0 0 2px"
                  : corner.includes("top-right")
                    ? "2px 2px 0 0"
                    : corner.includes("bottom-left")
                      ? "0 0 2px 2px"
                      : "0 2px 2px 0",
              }}
            />
          ),
        )}

        {/* Terminal header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            marginBottom: "1.5rem",
            paddingBottom: "1rem",
            borderBottom: "1px solid rgba(0,255,135,0.12)",
          }}
        >
          {[{ c: "#FF5F57" }, { c: "#FEBC2E" }, { c: "#28C840" }].map(
            ({ c }) => (
              <div
                key={c}
                style={{
                  width: 12,
                  height: 12,
                  borderRadius: "50%",
                  background: c,
                  boxShadow: `0 0 6px ${c}55`,
                }}
              />
            ),
          )}
          <span
            style={{
              marginLeft: "auto",
              fontSize: "11px",
              color: "rgba(0,255,135,0.5)",
              fontFamily: '"Geist Mono", monospace',
              letterSpacing: "0.1em",
            }}
          >
            nexus-boot.sh
          </span>
        </div>

        {/* µ Logo with glow */}
        <div
          style={{
            textAlign: "center",
            marginBottom: "1.5rem",
            fontFamily: '"Cabinet Grotesk", sans-serif',
            fontSize: "3.5rem",
            fontWeight: 900,
            color: "#00FF87",
            lineHeight: 1,
            textShadow:
              "0 0 20px rgba(0,255,135,0.8), 0 0 60px rgba(0,255,135,0.4), 0 0 120px rgba(0,255,135,0.2)",
            letterSpacing: "-0.03em",
            animation: "glow-pulse 2s ease-in-out infinite",
          }}
        >
          µ
        </div>

        {/* Boot lines with glitch text */}
        <div
          style={{
            fontFamily: '"Geist Mono", monospace',
            fontSize: "13px",
            lineHeight: 2,
            minHeight: "160px",
          }}
        >
          {bootLines.map((line, i) => {
            const isVisible = visibleLines.includes(i);
            const isCurrent = i === visibleLines.length - 1;
            const displayedText =
              isVisible && (progress[i] ?? 0) < 1
                ? (glitchText[i] ?? line.text)
                : isVisible
                  ? line.text
                  : "";

            return (
              <div
                key={line.text}
                style={{
                  opacity: isVisible ? 1 : 0,
                  transition: "opacity 0.2s ease",
                  color: line.bright ? "#00FF87" : "rgba(0,255,135,0.7)",
                  textShadow: line.bright
                    ? "0 0 10px rgba(0,255,135,0.8)"
                    : "none",
                  fontWeight: line.bright ? 700 : 400,
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                  letterSpacing: "0.03em",
                }}
              >
                <span>{displayedText}</span>
                {isCurrent && !isExiting && (progress[i] ?? 0) >= 1 && (
                  <span
                    style={{
                      display: "inline-block",
                      width: "8px",
                      height: "14px",
                      background: "#00FF87",
                      animation: "cursor-blink 1s step-end infinite",
                      flexShrink: 0,
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>

        {/* Progress bar */}
        <div
          style={{
            marginTop: "1.5rem",
            height: "2px",
            background: "rgba(0,255,135,0.1)",
            borderRadius: "1px",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: "100%",
              width: `${(visibleLines.length / bootLines.length) * 100}%`,
              background: "linear-gradient(90deg, #00FF87, #00D1FF)",
              borderRadius: "1px",
              transition: "width 0.4s ease",
              boxShadow: "0 0 8px rgba(0,255,135,0.6)",
            }}
          />
        </div>
      </div>

      {/* Version tag */}
      <div
        style={{
          position: "absolute",
          bottom: "2rem",
          right: "2rem",
          fontFamily: '"Geist Mono", monospace',
          fontSize: "11px",
          color: "rgba(0,255,135,0.25)",
          letterSpacing: "0.1em",
        }}
      >
        NEXUS v2026.1
      </div>
    </div>
  );
}
