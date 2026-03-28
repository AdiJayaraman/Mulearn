import { Cpu, Globe, Link2, Pen, Shield, Wifi } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { domains } from "../../data/data";

type LucideIcon = typeof Globe;

const DOMAIN_ICONS: Record<string, LucideIcon> = {
  web: Globe,
  aiml: Cpu,
  cyber: Shield,
  iot: Wifi,
  blockchain: Link2,
  design: Pen,
};

// CSS class names for per-domain animations
const DOMAIN_ANIM_CLASS: Record<string, string> = {
  web: "domain-icon-rotate",
  aiml: "domain-icon-pulse",
  cyber: "domain-icon-shield",
  iot: "domain-icon-wifi",
  blockchain: "domain-icon-link",
  design: "domain-icon-pen",
};

export default function InterestMatrix() {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  return (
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
          {"// INTEREST_MATRIX"}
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
          Choose Your <span style={{ color: "#00FF87" }}>Domain</span>
        </h2>
      </motion.div>

      {/* 3×2 Grid */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
          gap: "1px",
          border: "1px solid rgba(0,255,135,0.1)",
          borderRadius: "4px",
          overflow: "hidden",
        }}
      >
        {domains.map((domain, i) => {
          const isHovered = hoveredId === domain.id;
          const IconComponent = DOMAIN_ICONS[domain.id] ?? Globe;
          const animClass = DOMAIN_ANIM_CLASS[domain.id] ?? "";

          return (
            <motion.div
              key={domain.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              onMouseEnter={() => setHoveredId(domain.id)}
              onMouseLeave={() => setHoveredId(null)}
              style={{
                position: "relative",
                padding: "2rem",
                background: isHovered
                  ? "radial-gradient(ellipse at center, rgba(0,255,135,0.06) 0%, rgba(0,255,135,0.02) 60%, transparent 100%)"
                  : "rgba(8,8,8,0.9)",
                border: "1px solid transparent",
                borderColor: isHovered
                  ? "rgba(0,255,135,0.6)"
                  : "rgba(0,255,135,0.08)",
                transform: isHovered ? "scale(1.02)" : "scale(1)",
                transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
                cursor: "none",
                minHeight: "200px",
                display: "flex",
                flexDirection: "column",
                justifyContent: "space-between",
                zIndex: isHovered ? 2 : 1,
              }}
            >
              {/* Icon + Name */}
              <div>
                <div
                  className={`domain-icon ${isHovered ? animClass : ""}`}
                  style={{
                    marginBottom: "1rem",
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    color: isHovered ? "#00FF87" : "rgba(0,255,135,0.7)",
                  }}
                >
                  <IconComponent size={32} strokeWidth={1.5} />
                </div>
                <div
                  style={{
                    fontFamily: '"Cabinet Grotesk", sans-serif',
                    fontSize: "1.4rem",
                    fontWeight: 700,
                    color: isHovered ? "#00FF87" : "#fff",
                    transition: "color 0.2s ease",
                    letterSpacing: "-0.01em",
                  }}
                >
                  {domain.name}
                </div>
              </div>

              {/* Hover-reveal content */}
              <div
                style={{
                  opacity: isHovered ? 1 : 0,
                  transform: isHovered ? "translateY(0)" : "translateY(8px)",
                  transition: "opacity 0.25s ease, transform 0.25s ease",
                  marginTop: "1.5rem",
                }}
              >
                <div
                  style={{
                    fontSize: "0.8rem",
                    color: "rgba(255,255,255,0.5)",
                    fontFamily: '"Geist Mono", monospace',
                    marginBottom: "0.75rem",
                    letterSpacing: "0.05em",
                  }}
                >
                  DOMAIN LEAD
                </div>
                <div
                  style={{
                    fontSize: "1rem",
                    color: "#fff",
                    fontFamily: '"Cabinet Grotesk", sans-serif',
                    fontWeight: 600,
                    marginBottom: "1rem",
                  }}
                >
                  {domain.lead}
                </div>
                <a
                  href={domain.roadmapURL}
                  data-magnetic
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "4px",
                    fontSize: "0.85rem",
                    color: "#00D1FF",
                    fontFamily: '"Geist Mono", monospace',
                    textDecoration: "none",
                    letterSpacing: "0.05em",
                    borderBottom: "1px solid rgba(0,209,255,0.4)",
                    paddingBottom: "2px",
                    transition: "color 0.2s ease, border-color 0.2s ease",
                  }}
                >
                  View Roadmap →
                </a>
              </div>

              {/* Corner accent */}
              {isHovered && (
                <div
                  style={{
                    position: "absolute",
                    top: "12px",
                    right: "12px",
                    width: "8px",
                    height: "8px",
                    borderRadius: "50%",
                    background: "#00FF87",
                    boxShadow: "0 0 10px #00FF87",
                  }}
                />
              )}
            </motion.div>
          );
        })}
      </div>
    </section>
  );
}
