import { motion } from "motion/react";
import { chapterInfo, socialLinks } from "../../data/data";

export default function Footer() {
  const year = new Date().getFullYear();
  const hostname =
    typeof window !== "undefined" ? window.location.hostname : "";
  const caffeineUrl = `https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(hostname)}`;

  return (
    <footer
      style={{
        position: "relative",
        overflow: "hidden",
        borderTop: "1px solid rgba(0,255,135,0.1)",
        padding: "5rem 1.5rem 2rem",
        zIndex: 1,
      }}
    >
      {/* Giant µ background */}
      <div
        style={{
          position: "absolute",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          fontFamily: '"Cabinet Grotesk", sans-serif',
          fontSize: "40vw",
          fontWeight: 900,
          color: "rgba(255,255,255,0.025)",
          lineHeight: 1,
          userSelect: "none",
          pointerEvents: "none",
          whiteSpace: "nowrap",
          letterSpacing: "-0.05em",
        }}
      >
        µ
      </div>

      <div
        style={{
          maxWidth: "1100px",
          margin: "0 auto",
          position: "relative",
          zIndex: 2,
        }}
      >
        {/* Logo + tagline row */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: "2rem",
            flexWrap: "wrap",
            marginBottom: "4rem",
          }}
        >
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
            >
              <div
                style={{
                  fontFamily: '"Cabinet Grotesk", sans-serif',
                  fontSize: "3rem",
                  fontWeight: 900,
                  color: "#00FF87",
                  lineHeight: 1,
                  letterSpacing: "-0.03em",
                  textShadow: "0 0 40px rgba(0,255,135,0.3)",
                  marginBottom: "0.5rem",
                }}
              >
                µLearn FISAT
              </div>
              <div
                style={{
                  fontFamily: '"Geist Mono", monospace',
                  fontSize: "12px",
                  color: "rgba(255,255,255,0.4)",
                  letterSpacing: "0.1em",
                }}
              >
                {chapterInfo.location}
              </div>
            </motion.div>
          </div>

          {/* Links */}
          <div
            style={{
              display: "flex",
              gap: "3rem",
              flexWrap: "wrap",
            }}
          >
            <div>
              <div
                style={{
                  fontFamily: '"Geist Mono", monospace',
                  fontSize: "10px",
                  color: "rgba(0,255,135,0.5)",
                  letterSpacing: "0.2em",
                  textTransform: "uppercase",
                  marginBottom: "1rem",
                }}
              >
                Community
              </div>
              <div
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "0.75rem",
                }}
              >
                <a
                  href={socialLinks.discord}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-magnetic
                  style={{
                    color: "rgba(255,255,255,0.6)",
                    textDecoration: "none",
                    fontSize: "0.9rem",
                    fontFamily: '"Outfit", sans-serif',
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    transition: "color 0.2s ease",
                  }}
                >
                  <span
                    style={{
                      color: "rgba(0,255,135,0.5)",
                      fontSize: "12px",
                      fontFamily: '"Geist Mono", monospace',
                    }}
                  >
                    ⬡
                  </span>
                  Discord
                </a>
                <a
                  href={socialLinks.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-magnetic
                  style={{
                    color: "rgba(255,255,255,0.6)",
                    textDecoration: "none",
                    fontSize: "0.9rem",
                    fontFamily: '"Outfit", sans-serif',
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    transition: "color 0.2s ease",
                  }}
                >
                  <span
                    style={{
                      color: "rgba(0,255,135,0.5)",
                      fontSize: "12px",
                      fontFamily: '"Geist Mono", monospace',
                    }}
                  >
                    ◈
                  </span>
                  Instagram
                </a>
              </div>
            </div>

            <div>
              <div
                style={{
                  fontFamily: '"Geist Mono", monospace',
                  fontSize: "10px",
                  color: "rgba(0,255,135,0.5)",
                  letterSpacing: "0.2em",
                  textTransform: "uppercase",
                  marginBottom: "1rem",
                }}
              >
                Contact
              </div>
              <a
                href={`mailto:${chapterInfo.contactEmail}`}
                data-magnetic
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "8px",
                  padding: "10px 20px",
                  border: "1px solid rgba(0,255,135,0.4)",
                  borderRadius: "2px",
                  color: "#00FF87",
                  textDecoration: "none",
                  fontSize: "0.85rem",
                  fontFamily: '"Cabinet Grotesk", sans-serif',
                  fontWeight: 600,
                  letterSpacing: "0.05em",
                  minHeight: "44px",
                  transition: "all 0.2s ease",
                  background: "rgba(0,255,135,0.04)",
                }}
              >
                Contact Lead →
              </a>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div
          style={{
            height: "1px",
            background:
              "linear-gradient(90deg, transparent, rgba(0,255,135,0.15), transparent)",
            marginBottom: "2rem",
          }}
        />

        {/* Bottom row */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "1rem",
            flexWrap: "wrap",
          }}
        >
          <div
            style={{
              fontFamily: '"Geist Mono", monospace',
              fontSize: "11px",
              color: "rgba(255,255,255,0.3)",
              letterSpacing: "0.05em",
            }}
          >
            © {year} µLearn FISAT. All rights reserved.
          </div>
          <a
            href={caffeineUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{
              fontFamily: '"Geist Mono", monospace',
              fontSize: "11px",
              color: "rgba(255,255,255,0.25)",
              textDecoration: "none",
              letterSpacing: "0.05em",
              transition: "color 0.2s ease",
            }}
          >
            Built with ♥ using caffeine.ai
          </a>
        </div>
      </div>
    </footer>
  );
}
