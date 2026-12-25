import { useRef, useState } from "react";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
  useMotionValueEvent,
} from "framer-motion";
import { ArrowUpRight, Github, Shield } from "lucide-react";
import type { CarouselProject } from "../pages/ProjectCard";
import "./horizontalWorkShowcase.css";

interface HorizontalWorkShowcaseProps {
  projects: CarouselProject[];
}

export default function HorizontalWorkShowcase({
  projects,
}: HorizontalWorkShowcaseProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const count = projects.length;
  const maxIndex = Math.max(count - 1, 1);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const smooth = useSpring(scrollYProgress, {
    stiffness: 110,
    damping: 26,
    mass: 0.3,
    restDelta: 0.001,
  });

  // 0 → 0.86: slide horizontally across all projects
  // 0.86 → 1.0: hold final slide and scale down smoothly (Tibebe signature exit)
  const trackProgress = useTransform(smooth, [0.02, 0.84], [0, 1]);
  const xPercent = useTransform(
    trackProgress,
    (v) => `-${v * maxIndex * 100}%`
  );
  const frameScale = useTransform(smooth, [0.85, 1], [1, 0.88]);
  const frameRadius = useTransform(smooth, [0.85, 1], [0, 26]);
  const frameBorderOpacity = useTransform(smooth, [0.85, 1], [0, 0.14]);
  const frameBorderColor = useTransform(
    frameBorderOpacity,
    (v) => `rgba(255, 255, 255, ${v.toFixed(3)})`
  );

  useMotionValueEvent(trackProgress, "change", (v) => {
    const idx = Math.min(count - 1, Math.max(0, Math.round(v * maxIndex)));
    if (idx !== activeIndex) {
      setActiveIndex(idx);
    }
  });

  const formattedIndex = String(activeIndex + 1).padStart(2, "0");
  const formattedTotal = String(count).padStart(2, "0");

  return (
    <div
      ref={containerRef}
      className="hws-track-section"
      style={{ height: `calc(100svh + ${count * 72}vh)` }}
    >
      <div className="hws-pin">
        <motion.div
          className="hws-frame"
          style={{
            scale: frameScale,
            borderRadius: frameRadius,
            borderColor: frameBorderColor,
          }}
        >
          {/* Top Chrome */}
          <div className="hws-chrome hws-chrome--top">
            <div className="hws-label-group">
              <span className="hws-eyebrow">Interactive Showcase</span>
              <span className="hws-heading">Featured Projects</span>
            </div>
            <div className="hws-counter" aria-hidden="true">
              <span className="hws-counter-now">{formattedIndex}</span>
              <span className="hws-counter-sep"> / </span>
              <span className="hws-counter-total">{formattedTotal}</span>
            </div>
          </div>

          {/* Horizontal Sliding Track */}
          <div className="hws-viewport">
            <motion.div
              className="hws-slides"
              style={{ x: xPercent }}
            >
              {projects.map((proj, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <article
                    key={proj.id}
                    className={`hws-slide ${isActive ? "is-active" : ""}`}
                  >
                    <div className="hws-slide-inner">
                      {/* Copy Side */}
                      <div className="hws-copy">
                        <span className="hws-slide-idx">
                          Project {String(idx + 1).padStart(2, "0")}
                        </span>
                        <h3 className="hws-slide-title">{proj.title}</h3>

                        {proj.description && (
                          <p className="hws-slide-desc">{proj.description}</p>
                        )}

                        {proj.securityScore && (
                          <div className="hws-security-pill">
                            <Shield size={12} />
                            <span>{proj.securityScore}</span>
                          </div>
                        )}

                        {proj.technologies && proj.technologies.length > 0 && (
                          <div className="hws-tech-row">
                            {proj.technologies.map((t, j) => (
                              <span key={j} className="hws-tech-pill">
                                {t}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="hws-actions">
                          {proj.demo && proj.demo !== "#" && (
                            <a
                              href={proj.demo}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hws-btn hws-btn--primary"
                            >
                              <span>{proj.demoLabel || "Live Preview"}</span>
                              <ArrowUpRight size={14} />
                            </a>
                          )}
                          {proj.github && (
                            <a
                              href={proj.github}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="hws-btn hws-btn--ghost"
                            >
                              <Github size={14} />
                              <span>Source</span>
                              <ArrowUpRight size={13} />
                            </a>
                          )}
                        </div>
                      </div>

                      {/* Visual Side — Portrait Mobile Frame (No Cropping / Zoom) */}
                      <div className="hws-visual">
                        {(proj.backgroundImage || proj.image) && (
                          <img
                            src={proj.backgroundImage || proj.image}
                            alt=""
                            aria-hidden="true"
                            className="hws-ambient-bg"
                          />
                        )}

                        <div className="hws-phone-wrap">
                          <div className="hws-phone-frame">
                            <div className="hws-phone-notch" aria-hidden="true" />
                            <div className="hws-phone-screen">
                              {proj.video ? (
                                <video
                                  src={proj.video}
                                  autoPlay
                                  loop
                                  muted
                                  playsInline
                                  poster={proj.backgroundImage || proj.image}
                                  className="hws-media"
                                />
                              ) : (
                                <img
                                  src={proj.image || proj.backgroundImage}
                                  alt={proj.title}
                                  className="hws-media"
                                  loading="lazy"
                                />
                              )}
                            </div>
                          </div>

                          {proj.securityBadge && (
                            <span className="hws-media-badge">
                              {proj.securityBadge}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </motion.div>
          </div>

          {/* Bottom Chrome & Scroll Progress Bar */}
          <div className="hws-chrome hws-chrome--bottom" aria-hidden="true">
            <span className="hws-hint">Scroll to explore</span>
            <div className="hws-bar-track">
              <motion.div
                className="hws-bar-fill"
                style={{ scaleX: trackProgress }}
              />
            </div>
            <span className="hws-hint hws-hint--right">
              {formattedTotal} builds · One engineer
            </span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
