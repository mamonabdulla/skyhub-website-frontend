
"use client";

import { useEffect, useRef, useState } from "react";

export default function FounderInsight() {
  const sectionRef = useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    // Respect users who prefer reduced motion.
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (prefersReducedMotion) {
      setIsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      {
        threshold: 0.18,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className={`founder-insight${isVisible ? " is-visible" : ""}`}
      id="founder-insight"
      aria-labelledby="founder-insight-title"
    >
      <div className="founder-insight__container">
        {/* Section heading */}
        <div className="founder-insight__heading">
          <h2 id="founder-insight-title">
            Industry Insight from our Founder
          </h2>

          <span aria-hidden="true" />
        </div>

        {/* Founder video with offset gradient frame */}
        <div className="founder-insight__visual">
          <div
            className="founder-insight__accent"
            aria-hidden="true"
          />

          <div className="founder-insight__media">
            <iframe
              src="https://www.youtube.com/embed/GC0_upbJpDA"
              title="Industry Insight from our Founder"
              className="founder-insight__video"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>
        </div>
      </div>
    </section>
  );
}
