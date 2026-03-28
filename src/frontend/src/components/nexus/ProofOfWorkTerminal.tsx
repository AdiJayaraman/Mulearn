import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { projects } from "../../data/data";
import ProjectModal from "./ProjectModal";

// ── Matrix Rain ──────────────────────────────────────────────────────────────
const MATRIX_CHARS =
  "アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン0123456789ABCDEFabcdef{}[];()=>/\\".split(
    "",
  );

function MatrixRain() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const CHAR_W = 14;
    let cols = 0;
    let drops: number[] = [];
    let speeds: number[] = [];
    let rafId = 0;
    let lastTime = 0;

    const init = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      canvas.width = parent.clientWidth;
      canvas.height = 400;
      cols = Math.floor(canvas.width / CHAR_W);
      drops = Array.from({ length: cols }, () => -(Math.random() * 40));
      speeds = Array.from({ length: cols }, () => 0.3 + Math.random() * 0.55);
      // Clear with solid fill on resize
      ctx.fillStyle = "rgba(5,5,5,1)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    };

    init();

    const onResize = () => init();
    window.addEventListener("resize", onResize);

    const draw = (now: number) => {
      rafId = requestAnimationFrame(draw);
      if (now - lastTime < 42) return; // ~24fps — intentionally slow for ambiance
      lastTime = now;

      // Trail: semi-transparent overlay fades previous chars
      ctx.globalAlpha = 1;
      ctx.fillStyle = "rgba(5,5,5,0.06)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      ctx.font = `${CHAR_W - 1}px "Geist Mono", monospace`;

      for (let i = 0; i < cols; i++) {
        const y = Math.floor(drops[i]) * CHAR_W;
        if (y < 0) {
          drops[i] += speeds[i];
          continue;
        }

        // Bright head char
        const ch =
          MATRIX_CHARS[Math.floor(Math.random() * MATRIX_CHARS.length)];
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = "#00FF87";
        ctx.fillText(ch, i * CHAR_W, y);

        drops[i] += speeds[i];

        // Reset when column goes off-screen
        if (y > canvas.height + Math.random() * 80) {
          drops[i] = -(Math.random() * 25 + 5);
          speeds[i] = 0.3 + Math.random() * 0.55;
        }
      }

      ctx.globalAlpha = 1; // always restore
    };

    rafId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: "absolute",
        top: 0,
        left: 0,
        width: "100%",
        height: "400px",
        opacity: 0.08,
        pointerEvents: "none",
        zIndex: 0,
      }}
    />
  );
}

// ── ProofOfWorkTerminal ───────────────────────────────────────────────────────
export default function ProofOfWorkTerminal() {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [displayText, setDisplayText] = useState("");
  const [isTyping, setIsTyping] = useState(true);
  const [selectedProject, setSelectedProject] = useState<
    (typeof projects)[0] | null
  >(null);
  const typeRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const currentProject = projects[currentIdx];

  useEffect(() => {
    let charIdx = 0;
    setDisplayText("");
    setIsTyping(true);

    const typeNext = () => {
      const fullText = currentProject.snippet.replace(/\\n/g, "\n");
      if (charIdx < fullText.length) {
        setDisplayText(fullText.slice(0, charIdx + 1));
        charIdx++;
        const delay =
          fullText[charIdx - 1] === "\n" ? 100 : Math.random() * 28 + 18;
        typeRef.current = setTimeout(typeNext, delay);
      } else {
        setIsTyping(false);
        typeRef.current = setTimeout(() => {
          setCurrentIdx((prev) => (prev + 1) % projects.length);
        }, 3200);
      }
    };

    typeRef.current = setTimeout(typeNext, 500);

    return () => {
      if (typeRef.current) clearTimeout(typeRef.current);
    };
  }, [currentProject.snippet]);

  const renderCode = (text: string) => {
    const KEYWORDS = [
      "const",
      "let",
      "var",
      "async",
      "await",
      "function",
      "return",
      "void",
    ];
    const TYPES = ["string", "float", "int", "boolean"];

    return text.split("\n").map((line, lineNum) => {
      const isComment = line.trimStart().startsWith("//");
      const parts: Array<{ text: string; color: string; key: string }> = [];

      if (isComment) {
        parts.push({
          text: line,
          color: "rgba(255,255,255,0.35)",
          key: "comment",
        });
      } else {
        const words = line.split(/(\s+|[{}();,])/);
        words.forEach((word, wIdx) => {
          let color = "rgba(255,255,255,0.85)";
          if (KEYWORDS.includes(word)) color = "#00D1FF";
          else if (TYPES.includes(word)) color = "#00FF87";
          else if (word.startsWith('"') || word.startsWith("'"))
            color = "#FFD700";
          parts.push({ text: word, color, key: `w${wIdx}` });
        });
      }

      return (
        <div
          key={`L${lineNum}-${line.slice(0, 10)}`}
          style={{ display: "flex", gap: "1.5rem" }}
        >
          <span
            style={{
              color: "rgba(255,255,255,0.2)",
              userSelect: "none",
              minWidth: "2ch",
              textAlign: "right",
              flexShrink: 0,
            }}
          >
            {lineNum + 1}
          </span>
          <span>
            {parts.map((p) => (
              <span key={`${lineNum}-${p.key}`} style={{ color: p.color }}>
                {p.text}
              </span>
            ))}
          </span>
        </div>
      );
    });
  };

  return (
    <>
      <section
        style={{
          padding: "8rem 1.5rem",
          maxWidth: "1100px",
          margin: "0 auto",
          position: "relative",
          zIndex: 1,
        }}
      >
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          style={{ marginBottom: "4rem" }}
        >
          <div
            style={{
              fontFamily: '"Geist Mono", monospace',
              fontSize: "11px",
              color: "rgba(0,255,135,0.45)",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              marginBottom: "1rem",
            }}
          >
            {"// PROOF_OF_WORK"}
          </div>
          <h2
            style={{
              fontFamily: '"Cabinet Grotesk", sans-serif',
              fontSize: "clamp(2.5rem, 6vw, 4rem)",
              fontWeight: 900,
              color: "#fff",
              lineHeight: 0.95,
              letterSpacing: "-0.03em",
            }}
          >
            Student <span style={{ color: "#00FF87" }}>Projects</span>
          </h2>
        </motion.div>

        {/* Project tabs */}
        <div style={{ display: "flex", gap: "4px", marginBottom: "0" }}>
          {projects.map((p, i) => (
            <button
              type="button"
              key={p.id}
              data-magnetic
              onClick={() => setCurrentIdx(i)}
              style={{
                padding: "8px 16px",
                background:
                  i === currentIdx
                    ? "rgba(10,10,10,0.95)"
                    : "rgba(255,255,255,0.03)",
                border: "1px solid",
                borderColor:
                  i === currentIdx
                    ? "rgba(0,255,135,0.3)"
                    : "rgba(255,255,255,0.08)",
                borderBottom:
                  i === currentIdx
                    ? "1px solid rgba(10,10,10,0.95)"
                    : "1px solid rgba(255,255,255,0.08)",
                borderRadius: "4px 4px 0 0",
                color: i === currentIdx ? "#00FF87" : "rgba(255,255,255,0.4)",
                fontSize: "12px",
                fontFamily: '"Geist Mono", monospace',
                cursor: "none",
                marginBottom: "-1px",
                position: "relative",
                zIndex: i === currentIdx ? 2 : 1,
                minHeight: "44px",
                transition: "all 0.2s ease",
                letterSpacing: "0.05em",
              }}
            >
              {p.title}
            </button>
          ))}
        </div>

        {/* VS Code window — matrix rain sits behind at z:0, terminal at z:1 */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6, delay: 0.2 }}
          style={{ position: "relative" }}
        >
          <MatrixRain />

          <button
            type="button"
            onClick={() => setSelectedProject(currentProject)}
            style={{
              background: "rgba(10,10,10,0.95)",
              border: "1px solid rgba(0,255,135,0.2)",
              borderRadius: "0 4px 4px 4px",
              overflow: "hidden",
              cursor: "none",
              position: "relative",
              zIndex: 1,
              width: "100%",
              textAlign: "left",
              padding: 0,
              display: "block",
            }}
          >
            {/* Window chrome bar */}
            <div
              style={{
                background: "rgba(18,18,18,0.95)",
                padding: "10px 16px",
                display: "flex",
                alignItems: "center",
                gap: "8px",
                borderBottom: "1px solid rgba(255,255,255,0.06)",
              }}
            >
              {[{ c: "#FF5F57" }, { c: "#FEBC2E" }, { c: "#28C840" }].map(
                ({ c }) => (
                  <div
                    key={c}
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: "50%",
                      background: c,
                      flexShrink: 0,
                    }}
                  />
                ),
              )}
              <span
                style={{
                  marginLeft: "12px",
                  fontSize: "12px",
                  color: "rgba(255,255,255,0.4)",
                  fontFamily: '"Geist Mono", monospace',
                }}
              >
                {currentProject.title.toLowerCase().replace(/\s+/g, "-")}.ts
              </span>
              <span
                style={{
                  marginLeft: "auto",
                  fontSize: "11px",
                  color: "rgba(0,255,135,0.6)",
                  fontFamily: '"Geist Mono", monospace',
                  display: "flex",
                  alignItems: "center",
                  gap: "6px",
                }}
              >
                <span
                  style={{
                    width: 6,
                    height: 6,
                    borderRadius: "50%",
                    background: "#00FF87",
                    display: "inline-block",
                    animation: "glow-pulse 2s ease-in-out infinite",
                  }}
                />
                LIVE
              </span>
            </div>

            {/* Code area */}
            <div
              style={{
                padding: "1.5rem",
                fontFamily: '"Geist Mono", monospace',
                fontSize: "13px",
                lineHeight: "1.8",
                color: "rgba(255,255,255,0.85)",
                minHeight: "240px",
                position: "relative",
                overflow: "hidden",
              }}
            >
              {/* CRT scanlines overlay */}
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "repeating-linear-gradient(0deg, transparent, transparent 28px, rgba(255,255,255,0.012) 28px, rgba(255,255,255,0.012) 29.5px)",
                  pointerEvents: "none",
                  zIndex: 1,
                }}
              />

              <div
                style={{
                  color: "rgba(255,255,255,0.25)",
                  marginBottom: "1rem",
                  position: "relative",
                  zIndex: 2,
                }}
              >
                {"// 📁 "}
                {currentProject.title}
                {" — by "}
                {currentProject.author}
              </div>

              <div style={{ position: "relative", zIndex: 2 }}>
                {renderCode(displayText)}
                {isTyping && (
                  <span
                    style={{
                      display: "inline-block",
                      width: "8px",
                      height: "14px",
                      background: "#00FF87",
                      verticalAlign: "middle",
                      animation: "cursor-blink 1s step-end infinite",
                      marginLeft: "1px",
                    }}
                  />
                )}
              </div>
            </div>

            {/* Status bar */}
            <div
              style={{
                background: "rgba(0,255,135,0.05)",
                borderTop: "1px solid rgba(0,255,135,0.08)",
                padding: "10px 1.5rem",
                display: "flex",
                alignItems: "center",
                gap: "1rem",
                flexWrap: "wrap",
              }}
            >
              <span
                style={{
                  fontSize: "11px",
                  color: "rgba(255,255,255,0.4)",
                  fontFamily: '"Geist Mono", monospace',
                }}
              >
                by {currentProject.author}
              </span>
              <span
                style={{ fontSize: "11px", color: "rgba(255,255,255,0.15)" }}
              >
                |
              </span>
              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                {currentProject.techStack.map((tech) => (
                  <span
                    key={tech}
                    style={{
                      padding: "2px 8px",
                      border: "1px solid rgba(0,209,255,0.2)",
                      borderRadius: "2px",
                      fontSize: "10px",
                      color: "rgba(0,209,255,0.65)",
                      fontFamily: '"Geist Mono", monospace',
                      letterSpacing: "0.04em",
                    }}
                  >
                    {tech}
                  </span>
                ))}
              </div>
              <span
                style={{
                  marginLeft: "auto",
                  fontSize: "12px",
                  color: "#00FF87",
                  fontFamily: '"Cabinet Grotesk", sans-serif',
                  fontWeight: 700,
                }}
              >
                +{currentProject.karmaPoints} karma
              </span>
              <span
                style={{
                  fontSize: "11px",
                  color: "rgba(255,255,255,0.3)",
                  fontFamily: '"Geist Mono", monospace',
                  borderLeft: "1px solid rgba(255,255,255,0.08)",
                  paddingLeft: "1rem",
                }}
              >
                Click to expand →
              </span>
            </div>
          </button>
        </motion.div>
      </section>

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />
    </>
  );
}
