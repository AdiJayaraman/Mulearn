import { AnimatePresence, motion } from "motion/react";
import { useEffect } from "react";

interface ProjectData {
  id: string;
  title: string;
  author: string;
  techStack: string[];
  description: string;
  githubURL: string;
  karmaPoints: number;
  snippet: string;
}

interface ProjectModalProps {
  project: ProjectData | null;
  onClose: () => void;
}

export default function ProjectModal({ project, onClose }: ProjectModalProps) {
  // Close on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [onClose]);

  // Prevent body scroll
  useEffect(() => {
    if (project) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [project]);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          onClick={onClose}
          style={{
            position: "fixed",
            inset: 0,
            zIndex: 1000,
            background: "rgba(0,0,0,0.8)",
            backdropFilter: "blur(8px)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "1.5rem",
          }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: "min(640px, 100%)",
              background: "rgba(10,10,10,0.95)",
              border: "1px solid rgba(0,255,135,0.25)",
              borderRadius: "6px",
              overflow: "hidden",
              backdropFilter: "blur(20px)",
              boxShadow:
                "0 0 60px rgba(0,255,135,0.1), 0 0 120px rgba(0,0,0,0.8)",
              position: "relative",
            }}
          >
            {/* Accent glow top */}
            <div
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                height: "2px",
                background: "linear-gradient(90deg, #00FF87, #00D1FF)",
              }}
            />

            {/* Modal header */}
            <div
              style={{
                padding: "1.5rem 2rem 1rem",
                display: "flex",
                alignItems: "flex-start",
                justifyContent: "space-between",
                gap: "1rem",
              }}
            >
              <div>
                <div
                  style={{
                    fontFamily: '"Geist Mono", monospace',
                    fontSize: "11px",
                    color: "rgba(0,255,135,0.5)",
                    letterSpacing: "0.15em",
                    textTransform: "uppercase",
                    marginBottom: "0.5rem",
                  }}
                >
                  PROOF_OF_WORK
                </div>
                <h2
                  style={{
                    fontFamily: '"Cabinet Grotesk", sans-serif',
                    fontSize: "1.75rem",
                    fontWeight: 900,
                    color: "#fff",
                    letterSpacing: "-0.02em",
                    lineHeight: 1.1,
                  }}
                >
                  {project.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.1)",
                  borderRadius: "4px",
                  color: "rgba(255,255,255,0.6)",
                  width: "36px",
                  height: "36px",
                  cursor: "none",
                  fontSize: "1.2rem",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  flexShrink: 0,
                  transition: "all 0.2s ease",
                }}
              >
                ×
              </button>
            </div>

            {/* Content */}
            <div style={{ padding: "0 2rem 2rem" }}>
              {/* Description */}
              <p
                style={{
                  fontSize: "0.95rem",
                  color: "rgba(255,255,255,0.65)",
                  lineHeight: 1.7,
                  marginBottom: "1.5rem",
                  fontFamily: '"Outfit", sans-serif',
                }}
              >
                {project.description}
              </p>

              {/* Author + Karma */}
              <div
                style={{
                  display: "flex",
                  gap: "1.5rem",
                  marginBottom: "1.5rem",
                  flexWrap: "wrap",
                }}
              >
                <div>
                  <div
                    style={{
                      fontSize: "11px",
                      color: "rgba(255,255,255,0.35)",
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                      fontFamily: '"Geist Mono", monospace',
                    }}
                  >
                    Author
                  </div>
                  <div
                    style={{
                      color: "#fff",
                      fontFamily: '"Cabinet Grotesk", sans-serif',
                      fontWeight: 600,
                      marginTop: "2px",
                    }}
                  >
                    {project.author}
                  </div>
                </div>
                <div>
                  <div
                    style={{
                      fontSize: "11px",
                      color: "rgba(255,255,255,0.35)",
                      letterSpacing: "0.1em",
                      textTransform: "uppercase",
                      fontFamily: '"Geist Mono", monospace',
                    }}
                  >
                    Karma Points
                  </div>
                  <div
                    style={{
                      color: "#00FF87",
                      fontFamily: '"Cabinet Grotesk", sans-serif',
                      fontWeight: 700,
                      marginTop: "2px",
                      fontSize: "1.1rem",
                    }}
                  >
                    +{project.karmaPoints.toLocaleString()}
                  </div>
                </div>
              </div>

              {/* Tech stack */}
              <div style={{ marginBottom: "1.5rem" }}>
                <div
                  style={{
                    fontSize: "11px",
                    color: "rgba(255,255,255,0.35)",
                    letterSpacing: "0.1em",
                    textTransform: "uppercase",
                    fontFamily: '"Geist Mono", monospace',
                    marginBottom: "8px",
                  }}
                >
                  Tech Stack
                </div>
                <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                  {project.techStack.map((tech) => (
                    <span
                      key={tech}
                      style={{
                        padding: "4px 12px",
                        border: "1px solid rgba(0,209,255,0.3)",
                        borderRadius: "2px",
                        fontSize: "12px",
                        color: "#00D1FF",
                        fontFamily: '"Geist Mono", monospace',
                        background: "rgba(0,209,255,0.05)",
                        letterSpacing: "0.05em",
                      }}
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* CTA */}
              <a
                href={project.githubURL}
                target="_blank"
                rel="noopener noreferrer"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "0.875rem 1.5rem",
                  background: "#00FF87",
                  color: "#050505",
                  textDecoration: "none",
                  borderRadius: "2px",
                  fontSize: "0.9rem",
                  fontFamily: '"Cabinet Grotesk", sans-serif',
                  fontWeight: 700,
                  letterSpacing: "0.05em",
                  minHeight: "44px",
                  transition: "box-shadow 0.2s ease",
                  boxShadow: "0 0 20px rgba(0,255,135,0.3)",
                }}
              >
                View on GitHub →
              </a>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
