
"use client";

import { useEffect, useRef, useState } from "react";

const partners = [
  { name: "a", logo: "/images/partners/1.jpg" },
  { name: "b", logo: "/images/partners/2.jpg" },
  { name: "c", logo: "/images/partners/3.jpg" },
  { name: "d", logo: "/images/partners/4.jpg" },
  { name: "e", logo: "/images/partners/5.jpg" },
  { name: "f", logo: "/images/partners/6.jpg" },
  { name: "g", logo: "/images/partners/7.jpg" },
  { name: "h", logo: "/images/partners/8.jpg" },
  { name: "i", logo: "/images/partners/9.jpg" },
  { name: "j", logo: "/images/partners/10.jpg" },
  { name: "k", logo: "/images/partners/11.jpg" },
  { name: "l", logo: "/images/partners/12.jpg" },
  { name: "m", logo: "/images/partners/13.jpg" },
  { name: "n", logo: "/images/partners/14.jpg" },
  { name: "o", logo: "/images/partners/15.jpg" },
  { name: "p", logo: "/images/partners/16.jpg" },
  { name: "q", logo: "/images/partners/17.jpg" },
  { name: "r", logo: "/images/partners/18.jpg" },
  { name: "s", logo: "/images/partners/19.jpg" },
  { name: "t", logo: "/images/partners/20.jpg" },
  { name: "u", logo: "/images/partners/21.jpg" },
  { name: "v", logo: "/images/partners/22.jpg" },
  { name: "w", logo: "/images/partners/23.jpg" },
  { name: "x", logo: "/images/partners/24.jpg" },
  { name: "y", logo: "/images/partners/25.jpg" },
  { name: "z", logo: "/images/partners/26.jpg" },
  { name: "aa", logo: "/images/partners/27.jpg" },
  { name: "ab", logo: "/images/partners/28.jpg" },
];

const SLIDE_INTERVAL = 4500;
const TOTAL_DOTS = 5;

export default function TrustedPartners() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const dragStartX = useRef(0);
  const dragStartScroll = useRef(0);
  const isInteracting = useRef(false);

  const [isPaused, setIsPaused] = useState(false);
  const [activeDot, setActiveDot] = useState(0);

  // Duplicate partners for seamless loop
  const loopedPartners = [...partners, ...partners];

  // ========================================
  // GET LOOP WIDTH
  // ========================================

  const getLoopWidth = () => {
    const viewport = viewportRef.current;
    if (!viewport) return 0;

    const track = viewport.querySelector<HTMLElement>(
      ".trusted-partners__track"
    );

    if (!track) return 0;

    return track.scrollWidth / 2;
  };

  // ========================================
  // AUTO SCROLL - EVERY 4.5 SECONDS
  // ========================================

  useEffect(() => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const timer = window.setInterval(() => {
      if (isInteracting.current || document.hidden) return;

      const track = viewport.querySelector<HTMLElement>(
        ".trusted-partners__track"
      );

      if (!track) return;

      const card = track.querySelector<HTMLElement>(
        ".trusted-partners__card"
      );

      if (!card) return;

      const trackStyle = window.getComputedStyle(track);
      const gap = parseFloat(trackStyle.columnGap) || 0;

      const scrollAmount = card.offsetWidth + gap;
      const loopWidth = track.scrollWidth / 2;

      if (loopWidth <= 0) return;

      if (viewport.scrollLeft >= loopWidth - scrollAmount) {
        viewport.scrollLeft -= loopWidth;
      }

      viewport.scrollBy({
        left: scrollAmount,
        behavior: "smooth",
      });
    }, SLIDE_INTERVAL);

    return () => window.clearInterval(timer);
  }, []);

  // ========================================
  // INFINITE LOOP + PAGINATION PROGRESS
  // ========================================

  const handleScroll = () => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const loopWidth = getLoopWidth();
    if (loopWidth <= 0) return;

    // Calculate progress within original 28 logos.
    const position =
      ((viewport.scrollLeft % loopWidth) + loopWidth) %
      loopWidth;

    const progress = position / loopWidth;

    const currentDot = Math.min(
      TOTAL_DOTS - 1,
      Math.floor(progress * TOTAL_DOTS)
    );

    setActiveDot(currentDot);

    // Preserve seamless loop.
    if (!isDragging.current) {
      if (viewport.scrollLeft >= loopWidth) {
        viewport.scrollLeft -= loopWidth;
      }
    }
  };

  // ========================================
  // PAGINATION DOT CLICK
  // ========================================

  const goToDot = (index: number) => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const loopWidth = getLoopWidth();
    if (loopWidth <= 0) return;

    const targetPosition =
      (index / TOTAL_DOTS) * loopWidth;

    viewport.scrollTo({
      left: targetPosition,
      behavior: "smooth",
    });

    setActiveDot(index);
  };

  // ========================================
  // DESKTOP MOUSE DRAG
  // ========================================

  const handlePointerDown = (
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    if (event.pointerType !== "mouse" || event.button !== 0) {
      return;
    }

    const viewport = viewportRef.current;
    if (!viewport) return;

    isDragging.current = true;
    isInteracting.current = true;
    setIsPaused(true);

    dragStartX.current = event.clientX;
    dragStartScroll.current = viewport.scrollLeft;

    viewport.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    if (!isDragging.current) return;

    const viewport = viewportRef.current;
    if (!viewport) return;

    const distance = event.clientX - dragStartX.current;

    viewport.scrollLeft = dragStartScroll.current - distance;
  };

  const handlePointerUp = (
    event: React.PointerEvent<HTMLDivElement>
  ) => {
    if (!isDragging.current) return;

    isDragging.current = false;
    isInteracting.current = false;
    setIsPaused(false);

    const viewport = viewportRef.current;

    if (viewport?.hasPointerCapture(event.pointerId)) {
      viewport.releasePointerCapture(event.pointerId);
    }

    handleScroll();
  };

  // ========================================
  // JSX
  // ========================================

  return (
    <section
      className="trusted-partners trusted-partners--auto trusted-partners--draggable"
      aria-labelledby="trusted-partners-title"
    >
      <div
        className="trusted-partners__background"
        aria-hidden="true"
      />

      <div className="trusted-partners__container">

        {/* SECTION HEADING */}

        <header className="trusted-partners__heading">
          <h2 id="trusted-partners-title">
            Companies That Trust Our Students
          </h2>

          <span aria-hidden="true" />
        </header>

        {/* AUTO SCROLL + MANUAL DRAG */}

        <div
          ref={viewportRef}
          className={`trusted-partners__viewport ${
            isPaused ? "is-dragging" : ""
          }`}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onScroll={handleScroll}
          onMouseEnter={() => {
            isInteracting.current = true;
          }}
          onMouseLeave={() => {
            if (!isDragging.current) {
              isInteracting.current = false;
            }
          }}
          onTouchStart={() => {
            isInteracting.current = true;
          }}
          onTouchEnd={() => {
            isInteracting.current = false;
          }}
          onTouchCancel={() => {
            isInteracting.current = false;
          }}
          aria-label="Partner company logos"
        >
          <div className="trusted-partners__track">
            {loopedPartners.map((partner, index) => (
              <div
                className="trusted-partners__card"
                key={`${partner.name}-${index}`}
              >
                <img
                  src={partner.logo}
                  alt={
                    index < partners.length
                      ? partner.name
                      : ""
                  }
                  loading="lazy"
                  draggable={false}
                />
              </div>
            ))}
          </div>
        </div>

        {/* PAGINATION DOTS */}

        <div
          className="trusted-partners__pagination"
          aria-label="Partner logos pagination"
        >
          {Array.from(
            { length: TOTAL_DOTS },
            (_, index) => (
              <button
                key={index}
                type="button"
                className={`trusted-partners__dot ${
                  activeDot === index
                    ? "trusted-partners__dot--active"
                    : ""
                }`}
                aria-label={`Go to partner group ${index + 1}`}
                aria-current={
                  activeDot === index ? "step" : undefined
                }
                onClick={() => goToDot(index)}
              />
            )
          )}
        </div>

      </div>
    </section>
  );
}
