import {
  AnimatePresence,
  type TargetAndTransition,
  type VariantLabels,
  motion,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import ReactDOM from "react-dom";

interface LedgerStats {
  members: number;
  learningCircles: number;
  karmaMined: number;
}

interface FISATLedgerProps {
  stats: LedgerStats;
}

// ── Count-up hook ────────────────────────────────────────────────────────────
function useCountUp(target: number, duration: number, triggered: boolean) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!triggered) return;
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration, triggered]);

  return count;
}

// ── Radar animation ──────────────────────────────────────────────────────────
function RadarCard({ count }: { count: number }) {
  return (
    <div
      style={{
        position: "relative",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "1rem",
        height: "100%",
        padding: "2rem",
      }}
    >
      <div
        style={{
          position: "relative",
          width: "120px",
          height: "120px",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            style={{
              position: "absolute",
              width: `${i * 40}px`,
              height: `${i * 40}px`,
              borderRadius: "50%",
              border: "1px solid rgba(0,255,135,0.4)",
              animation: `pulse-ring ${1.5 + i * 0.5}s cubic-bezier(0.215, 0.61, 0.355, 1) infinite`,
              animationDelay: `${i * 0.3}s`,
            }}
          />
        ))}
        <div
          style={{
            position: "absolute",
            width: "8px",
            height: "8px",
            borderRadius: "50%",
            background: "#00FF87",
            boxShadow: "0 0 12px #00FF87",
          }}
        />
      </div>
      <div>
        <div
          style={{
            fontFamily: '"Cabinet Grotesk", sans-serif',
            fontSize: "3rem",
            fontWeight: 900,
            color: "#00FF87",
            lineHeight: 1,
            textAlign: "center",
          }}
        >
          {count}+
        </div>
        <div
          style={{
            fontSize: "0.75rem",
            color: "rgba(255,255,255,0.4)",
            letterSpacing: "0.15em",
            textTransform: "uppercase",
            textAlign: "center",
            marginTop: "0.5rem",
          }}
        >
          Active Learning Circles
        </div>
      </div>
    </div>
  );
}

// ── Karma ring SVG ───────────────────────────────────────────────────────────
function KarmaRing({ value, max }: { value: number; max: number }) {
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const progress = value / max;
  const dashOffset = circumference * (1 - progress);

  return (
    <svg
      width="128"
      height="128"
      viewBox="0 0 128 128"
      role="img"
      aria-label="Karma progress ring"
    >
      <circle
        cx="64"
        cy="64"
        r={radius}
        fill="none"
        stroke="rgba(0,209,255,0.1)"
        strokeWidth="7"
      />
      <circle
        cx="64"
        cy="64"
        r={radius}
        fill="none"
        stroke="rgba(0,209,255,0.06)"
        strokeWidth="14"
      />
      <circle
        cx="64"
        cy="64"
        r={radius}
        fill="none"
        stroke="#00D1FF"
        strokeWidth="7"
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={dashOffset}
        transform="rotate(-90 64 64)"
        style={{
          filter:
            "drop-shadow(0 0 6px rgba(0,209,255,0.9)) drop-shadow(0 0 16px rgba(0,209,255,0.4))",
          transition: "stroke-dashoffset 2s cubic-bezier(0.16, 1, 0.3, 1)",
        }}
      />
      <text
        x="64"
        y="64"
        textAnchor="middle"
        dominantBaseline="middle"
        fill="#00D1FF"
        fontSize="16"
        fontFamily='"Geist Mono", monospace'
        fontWeight="700"
      >
        {Math.round(progress * 100)}%
      </text>
    </svg>
  );
}

// ── Glass Bloom Card ─────────────────────────────────────────────────────────
// The glow border is achieved with a wrapper div (not ::before overflow-hidden issue)
interface GlassBloomProps {
  children: React.ReactNode;
  style?: React.CSSProperties;
  innerStyle?: React.CSSProperties;
  onClick?: () => void;
  layoutId?: string;
  initial?: TargetAndTransition | VariantLabels | boolean;
  whileInView?: TargetAndTransition | VariantLabels;
  viewport?: { once?: boolean; amount?: number | "some" | "all" };
  transition?: object;
}

function GlassBloomCard({
  children,
  style,
  innerStyle,
  onClick,
  layoutId,
  initial,
  whileInView,
  viewport,
  transition,
}: GlassBloomProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = wrapperRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const dx = e.clientX - (rect.left + rect.width / 2);
    const dy = e.clientY - (rect.top + rect.height / 2);
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
    el.style.setProperty("--glow-angle", `${angle}deg`);
  };

  const handleMouseLeave = () => {
    const el = wrapperRef.current;
    if (!el) return;
    el.style.setProperty("--glow-angle", "0deg");
  };

  return (
    <motion.div
      ref={wrapperRef}
      layoutId={layoutId}
      initial={initial}
      whileInView={whileInView}
      viewport={viewport}
      transition={transition}
      className="glass-bloom"
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      onClick={onClick}
      style={{
        borderRadius: "4px",
        cursor: onClick ? "none" : "default",
        // Glass surface on the outer wrapper (no overflow:hidden here)
        background: "rgba(5,5,5,0.6)",
        backdropFilter: "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        ...style,
      }}
    >
      {/* Inner container handles overflow clipping separately */}
      <div
        style={{
          borderRadius: "4px",
          overflow: "hidden",
          height: "100%",
          ...innerStyle,
        }}
      >
        {children}
      </div>
    </motion.div>
  );
}

// ── Expanded card overlay via portal ─────────────────────────────────────────
interface ExpandedCardProps {
  cardId: string;
  onClose: () => void;
  children: React.ReactNode;
}

function ExpandedCardOverlay({ cardId, onClose, children }: ExpandedCardProps) {
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    // Lock body scroll
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", handleKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return ReactDOM.createPortal(
    <>
      {/* Backdrop */}
      <motion.div
        key="expanded-backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25 }}
        onClick={onClose}
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(5,5,5,0.88)",
          zIndex: 9998,
          backdropFilter: "blur(6px)",
          WebkitBackdropFilter: "blur(6px)",
        }}
      />

      {/* Expanding card — shares layoutId with the grid card */}
      <motion.div
        key={`expanded-${cardId}`}
        layoutId={cardId}
        transition={{ type: "spring", stiffness: 380, damping: 32 }}
        style={{
          position: "fixed",
          inset: "5%",
          zIndex: 9999,
          background: "rgba(8,8,8,0.97)",
          backdropFilter: "blur(30px)",
          WebkitBackdropFilter: "blur(30px)",
          borderRadius: "8px",
          border: "1px solid rgba(0,255,135,0.2)",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "3rem",
          boxShadow:
            "0 0 80px rgba(0,255,135,0.12), 0 0 240px rgba(0,255,135,0.04), inset 0 1px 0 rgba(0,255,135,0.08)",
          overflow: "auto",
        }}
      >
        <button
          type="button"
          onClick={onClose}
          style={{
            position: "absolute",
            top: "1.5rem",
            right: "1.5rem",
            background: "transparent",
            border: "1px solid rgba(0,255,135,0.3)",
            borderRadius: "2px",
            color: "rgba(0,255,135,0.7)",
            fontSize: "1.5rem",
            cursor: "none",
            width: "40px",
            height: "40px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            transition: "all 0.2s ease",
            flexShrink: 0,
          }}
          aria-label="Close expanded card"
        >
          ×
        </button>
        {children}
      </motion.div>
    </>,
    document.body,
  );
}

// ── Card content sub-components ───────────────────────────────────────────────
function MembersContent({
  memberCount,
  triggered,
}: {
  memberCount: number;
  triggered: boolean;
}) {
  return (
    <div style={{ padding: "2.5rem", position: "relative", height: "100%" }}>
      {/* Left accent bar */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          bottom: 0,
          width: "2px",
          background:
            "linear-gradient(180deg, #00FF87 0%, rgba(0,255,135,0.05) 100%)",
          borderRadius: "2px 0 0 2px",
        }}
      />
      <div
        style={{
          fontFamily: '"Geist Mono", monospace',
          fontSize: "11px",
          color: "rgba(0,255,135,0.5)",
          letterSpacing: "0.15em",
          textTransform: "uppercase",
          marginBottom: "1rem",
        }}
      >
        TOTAL_MEMBERS
      </div>
      <div
        style={{
          fontFamily: '"Cabinet Grotesk", sans-serif',
          fontSize: "clamp(4.5rem, 11vw, 8rem)",
          fontWeight: 900,
          color: "#00FF87",
          lineHeight: 0.88,
          letterSpacing: "-0.05em",
          textShadow:
            "0 0 80px rgba(0,255,135,0.5), 0 0 160px rgba(0,255,135,0.18)",
        }}
      >
        {memberCount.toLocaleString()}+
      </div>
      <div
        style={{
          marginTop: "1.5rem",
          fontSize: "1rem",
          color: "rgba(255,255,255,0.5)",
          fontFamily: '"Outfit", sans-serif',
        }}
      >
        Engineers, Designers &amp; Innovators shaping the future
      </div>
      <div style={{ marginTop: "2rem" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            marginBottom: "6px",
          }}
        >
          <span
            style={{
              fontSize: "11px",
              color: "rgba(255,255,255,0.3)",
              fontFamily: '"Geist Mono", monospace',
            }}
          >
            YoY Growth
          </span>
          <span
            style={{
              fontSize: "11px",
              color: "#00FF87",
              fontFamily: '"Geist Mono", monospace',
            }}
          >
            +34%
          </span>
        </div>
        <div
          style={{
            height: "3px",
            background: "rgba(255,255,255,0.08)",
            borderRadius: "2px",
            overflow: "hidden",
          }}
        >
          <div
            style={{
              height: "100%",
              width: triggered ? "34%" : "0%",
              background: "linear-gradient(90deg, #00FF87, #00D1FF)",
              transition: "width 2s cubic-bezier(0.16, 1, 0.3, 1) 0.3s",
              borderRadius: "2px",
            }}
          />
        </div>
      </div>
    </div>
  );
}

function CirclesContent({ circleCount }: { circleCount: number }) {
  return <RadarCard count={circleCount} />;
}

function KarmaContent({
  karmaCount,
  karmaProgress,
}: {
  karmaCount: number;
  karmaProgress: number;
}) {
  return (
    <div
      style={{
        padding: "2rem",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: "1rem",
        height: "100%",
      }}
    >
      <div
        style={{
          fontFamily: '"Geist Mono", monospace',
          fontSize: "11px",
          color: "rgba(0,255,135,0.5)",
          letterSpacing: "0.15em",
          textTransform: "uppercase",
        }}
      >
        KARMA_MINED
      </div>
      <KarmaRing value={karmaProgress} max={1} />
      <div
        style={{
          fontFamily: '"Cabinet Grotesk", sans-serif',
          fontSize: "2.5rem",
          fontWeight: 900,
          color: "#00D1FF",
          lineHeight: 1,
          textShadow: "0 0 30px rgba(0,209,255,0.4)",
        }}
      >
        {karmaCount >= 1000 ? `${(karmaCount / 1000).toFixed(0)}k` : karmaCount}
        +
      </div>
      <div
        style={{
          fontSize: "0.75rem",
          color: "rgba(255,255,255,0.4)",
          letterSpacing: "0.1em",
          textTransform: "uppercase",
        }}
      >
        Total Karma Points
      </div>
    </div>
  );
}

// ── Main export ───────────────────────────────────────────────────────────────
export default function FISATLedger({ stats }: FISATLedgerProps) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [triggered, setTriggered] = useState(false);
  const [selectedCard, setSelectedCard] = useState<string | null>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTriggered(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 },
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  const memberCount = useCountUp(stats.members, 2000, triggered);
  const circleCount = useCountUp(stats.learningCircles, 1500, triggered);
  const karmaCount = useCountUp(stats.karmaMined, 2000, triggered);
  const karmaProgress = triggered ? karmaCount / stats.karmaMined : 0;

  return (
    <>
      <section
        ref={sectionRef}
        style={{
          padding: "8rem 1.5rem",
          maxWidth: "100%",
          position: "relative",
          zIndex: 1,
        }}
      >
        {/* Section divider */}
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "1px",
            background:
              "linear-gradient(90deg, transparent 0%, rgba(0,255,135,0.2) 30%, rgba(0,255,135,0.2) 70%, transparent 100%)",
          }}
        />

        <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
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
              {"// FISAT_LEDGER"}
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
              By the <span style={{ color: "#00FF87" }}>Numbers</span>
            </h2>
            <p
              style={{
                marginTop: "1rem",
                fontSize: "0.8rem",
                color: "rgba(255,255,255,0.3)",
                fontFamily: '"Geist Mono", monospace',
                letterSpacing: "0.05em",
              }}
            >
              Click any card to expand →
            </p>
          </motion.div>

          {/* Bento grid */}
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
              gap: "1rem",
            }}
          >
            {/* Card 1 — Members (spans 2 columns on wide screens) */}
            <GlassBloomCard
              layoutId="members"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.1 }}
              onClick={() => setSelectedCard("members")}
              style={{
                gridColumn: "span 2",
                borderTop: "1px solid rgba(0,255,135,0.15)",
                minHeight: "240px",
              }}
            >
              <MembersContent memberCount={memberCount} triggered={triggered} />
            </GlassBloomCard>

            {/* Card 2 — Learning Circles */}
            <GlassBloomCard
              layoutId="circles"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.2 }}
              onClick={() => setSelectedCard("circles")}
              style={{
                borderTop: "1px solid rgba(0,209,255,0.2)",
                minHeight: "260px",
              }}
            >
              <CirclesContent circleCount={circleCount} />
            </GlassBloomCard>

            {/* Card 3 — Karma */}
            <GlassBloomCard
              layoutId="karma"
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.3 }}
              onClick={() => setSelectedCard("karma")}
              style={{
                borderTop: "1px solid rgba(0,209,255,0.15)",
              }}
            >
              <KarmaContent
                karmaCount={karmaCount}
                karmaProgress={karmaProgress}
              />
            </GlassBloomCard>
          </div>
        </div>
      </section>

      {/* Expanded card spring-morph overlay */}
      <AnimatePresence>
        {selectedCard && (
          <ExpandedCardOverlay
            cardId={selectedCard}
            onClose={() => setSelectedCard(null)}
          >
            {selectedCard === "members" && (
              <div style={{ width: "100%", maxWidth: "620px" }}>
                <MembersContent
                  memberCount={memberCount}
                  triggered={triggered}
                />
              </div>
            )}
            {selectedCard === "circles" && (
              <CirclesContent circleCount={circleCount} />
            )}
            {selectedCard === "karma" && (
              <KarmaContent
                karmaCount={karmaCount}
                karmaProgress={karmaProgress}
              />
            )}
          </ExpandedCardOverlay>
        )}
      </AnimatePresence>
    </>
  );
}
