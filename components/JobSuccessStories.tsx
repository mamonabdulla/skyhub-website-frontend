
"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

// Add new images here. Keep the same group together for visual consistency.
const stories = [
  { src: "/images/job-success/success-01.jpg", group: "Dark Blue Classic" },
  { src: "/images/job-success/success-02.jpg", group: "Dark Blue Classic" },
  { src: "/images/job-success/success-03.jpg", group: "Dark Blue Classic" },
  { src: "/images/job-success/success-04.jpg", group: "Dark Blue Classic" },
  { src: "/images/job-success/success-05.jpg", group: "Dark Blue Classic" },
  { src: "/images/job-success/success-06.jpg", group: "Dark Blue Classic" },
  { src: "/images/job-success/success-07.jpg", group: "Dark Blue Classic" },
  { src: "/images/job-success/success-08.jpg", group: "Dark Blue Classic" },

  { src: "/images/job-success/success-09.jpg", group: "Clean Minimal" },
  { src: "/images/job-success/success-10.jpg", group: "Clean Minimal" },
  { src: "/images/job-success/success-11.jpg", group: "Clean Minimal" },
  { src: "/images/job-success/success-12.jpg", group: "Clean Minimal" },
  { src: "/images/job-success/success-13.jpg", group: "Clean Minimal" },
  { src: "/images/job-success/success-14.jpg", group: "Clean Minimal" },

  { src: "/images/job-success/success-15.jpg", group: "Blue Yellow Panel" },
  { src: "/images/job-success/success-16.jpg", group: "Blue Yellow Panel" },
  { src: "/images/job-success/success-17.jpg", group: "Blue Yellow Panel" },

  { src: "/images/job-success/success-18.jpg", group: "Blue Overlay" },
  { src: "/images/job-success/success-19.jpg", group: "Blue Overlay" },
  { src: "/images/job-success/success-20.jpg", group: "Blue Overlay" },
  { src: "/images/job-success/success-21.jpg", group: "Blue Overlay" },

  { src: "/images/job-success/success-22.jpg", group: "Soft Background" },
  { src: "/images/job-success/success-23.jpg", group: "Soft Background" },
  { src: "/images/job-success/success-24.jpg", group: "Soft Background" },
  { src: "/images/job-success/success-25.jpg", group: "Soft Background" },
  { src: "/images/job-success/success-26.jpg", group: "Soft Background" },

  { src: "/images/job-success/success-27.jpg", group: "Grid Orange Accent" },
  { src: "/images/job-success/success-28.jpg", group: "Grid Orange Accent" },
  { src: "/images/job-success/success-29.jpg", group: "Grid Orange Accent" },

  { src: "/images/job-success/success-30.jpg", group: "White Swirl" },
  { src: "/images/job-success/success-31.jpg", group: "White Swirl" },
  { src: "/images/job-success/success-32.jpg", group: "White Swirl" },
  { src: "/images/job-success/success-33.jpg", group: "White Swirl" },

  { src: "/images/job-success/success-34.jpg", group: "Special Designs" },
  { src: "/images/job-success/success-35.jpg", group: "Special Designs" },
  { src: "/images/job-success/success-36.jpg", group: "Special Designs" },
  { src: "/images/job-success/success-37.jpg", group: "Special Designs" },
  { src: "/images/job-success/success-38.jpg", group: "Special Designs" },
  { src: "/images/job-success/success-39.jpg", group: "Special Designs" },
  { src: "/images/job-success/success-40.jpg", group: "Special Designs" },
];

const TOTAL_DOTS = 5;

export default function JobSuccessStories() {
  const trackRef = useRef<HTMLDivElement>(null);

  const [selected, setSelected] = useState<number | null>(null);
  const [activeDot, setActiveDot] = useState(0);

  const selectedRef = useRef<number | null>(null);
  const isInteractingRef = useRef(false);

  const dragRef = useRef({
    isDragging: false,
    startX: 0,
    scrollLeft: 0,
    moved: false,
  });

  // Keep popup state available to the auto-scroll interval.
  useEffect(() => {
    selectedRef.current = selected;
  }, [selected]);

  // ========================================
  // AUTO SCROLL - EVERY 5 SECONDS
  // ========================================

  useEffect(() => {
    const track = trackRef.current;

    if (!track) return;

    const timer = window.setInterval(() => {
      if (
        selectedRef.current !== null ||
        isInteractingRef.current ||
        dragRef.current.isDragging
      ) {
        return;
      }

      const card = track.querySelector<HTMLElement>(
        ".job-success__card"
      );

      if (!card) return;

      const styles = window.getComputedStyle(track);
      const gap = parseFloat(styles.columnGap) || 16;

      const distance = card.offsetWidth + gap;

      const maxScroll =
        track.scrollWidth - track.clientWidth;

      if (maxScroll <= 0) return;

      // Return to first image after reaching the end.
      if (track.scrollLeft >= maxScroll - 5) {
        track.scrollTo({
          left: 0,
          behavior: "smooth",
        });
      } else {
        track.scrollBy({
          left: distance,
          behavior: "smooth",
        });
      }
    }, 5000);

    return () => window.clearInterval(timer);
  }, []);

  // ========================================
  // PAGINATION DOTS
  // ========================================

  useEffect(() => {
    const track = trackRef.current;

    if (!track) return;

    const updateActiveDot = () => {
      const maxScroll =
        track.scrollWidth - track.clientWidth;

      if (maxScroll <= 0) {
        setActiveDot(0);
        return;
      }

      const progress = Math.max(
        0,
        Math.min(1, track.scrollLeft / maxScroll)
      );

      const currentDot = Math.min(
        TOTAL_DOTS - 1,
        Math.round(progress * (TOTAL_DOTS - 1))
      );

      setActiveDot(currentDot);
    };

    track.addEventListener("scroll", updateActiveDot, {
      passive: true,
    });

    window.addEventListener("resize", updateActiveDot);

    updateActiveDot();

    return () => {
      track.removeEventListener(
        "scroll",
        updateActiveDot
      );

      window.removeEventListener(
        "resize",
        updateActiveDot
      );
    };
  }, []);

  // Click a dot to scroll to that gallery position.
  const goToDot = (index: number) => {
    const track = trackRef.current;

    if (!track) return;

    const maxScroll =
      track.scrollWidth - track.clientWidth;

    if (maxScroll <= 0) return;

    track.scrollTo({
      left: (maxScroll * index) / (TOTAL_DOTS - 1),
      behavior: "smooth",
    });
  };

  // ========================================
  // DESKTOP MOUSE DRAG
  // ========================================

  const handleMouseDown = (
    event: React.MouseEvent<HTMLDivElement>
  ) => {
    if (event.button !== 0) return;

    const track = trackRef.current;
    if (!track) return;

    isInteractingRef.current = true;

    dragRef.current = {
      isDragging: true,
      startX: event.clientX,
      scrollLeft: track.scrollLeft,
      moved: false,
    };

    track.style.scrollBehavior = "auto";
    track.style.scrollSnapType = "none";
  };

  const handleMouseMove = (
    event: React.MouseEvent<HTMLDivElement>
  ) => {
    const track = trackRef.current;

    if (!track || !dragRef.current.isDragging) return;

    const distance =
      event.clientX - dragRef.current.startX;

    if (Math.abs(distance) > 5) {
      dragRef.current.moved = true;
    }

    if (!dragRef.current.moved) return;

    track.scrollLeft =
      dragRef.current.scrollLeft - distance;
  };

  const handleMouseUp = () => {
    const track = trackRef.current;

    dragRef.current.isDragging = false;
    isInteractingRef.current = false;

    if (track) {
      track.style.scrollBehavior = "";
      track.style.scrollSnapType = "";
    }
  };

  const handleMouseLeave = () => {
    handleMouseUp();
  };

  // ========================================
  // POPUP PREVIOUS / NEXT NAVIGATION
  // ========================================

  const changeStory = (direction: -1 | 1) => {
    setSelected((current) =>
      current === null
        ? null
        : (current + direction + stories.length) % stories.length
    );
  };

  // ========================================
  // ========================================
  // IMAGE POPUP + KEYBOARD NAVIGATION
  // ========================================

  useEffect(() => {
    if (selected === null) return;

    const previous = document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelected(null);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        changeStory(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        changeStory(1);
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [selected]);

  return (
    <section
      className="job-success"
      aria-labelledby="job-success-title"
    >
      <div className="job-success__container">

        {/* SECTION HEADING */}

        <div className="job-success__header">
          <div>
            <span className="job-success__eyebrow">
              STUDENT SUCCESS STORIES
            </span>

            <h2 id="job-success-title">
              আমাদের শিক্ষার্থীদের ক্যারিয়ারে নতুন শুরু
            </h2>

            <p>
              প্রশিক্ষণ শেষে ক্যারিয়ার গাইডলাইন ও Job Placement Support-এর মাধ্যমে বাস্তব কর্মক্ষেত্রে এগিয়ে যাওয়া শিক্ষার্থীদের কিছু মুহূর্ত
            </p>
          </div>
        </div>

        {/* AUTO + MANUAL SCROLL */}

        <div
          ref={trackRef}
          className="job-success__track"
          aria-label="Job success story images"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseLeave}
          onTouchStart={() => {
            isInteractingRef.current = true;
          }}
          onTouchEnd={() => {
            isInteractingRef.current = false;
          }}
          onTouchCancel={() => {
            isInteractingRef.current = false;
          }}
          onDragStart={(event) => event.preventDefault()}
        >
          {stories.map((story, index) => (
            <button
              type="button"
              className="job-success__card"
              key={story.src}
              onClick={() => {
                if (dragRef.current.moved) {
                  dragRef.current.moved = false;
                  return;
                }

                setSelected(index);
              }}
              aria-label={`View success story ${index + 1}`}
            >
              <Image
                src={story.src}
                alt={`SkyHub Aviation Academy job success story ${index + 1}`}
                width={1080}
                height={1080}
                sizes="(max-width: 600px) 72vw, (max-width: 900px) 42vw, 270px"
                loading="lazy"
                draggable={false}
              />
            </button>
          ))}
        </div>

        {/* PAGINATION DOTS */}

        <div
          className="job-success__pagination"
          aria-label="Success stories pagination"
        >
          {Array.from(
            { length: TOTAL_DOTS },
            (_, index) => (
              <button
                key={index}
                type="button"
                className={`job-success__dot ${
                  activeDot === index
                    ? "job-success__dot--active"
                    : ""
                }`}
                aria-label={`Go to gallery position ${index + 1}`}
                aria-current={
                  activeDot === index
                    ? "step"
                    : undefined
                }
                onClick={() => goToDot(index)}
              />
            )
          )}
        </div>
      </div>

      {/* FULL IMAGE POPUP */}

      {selected !== null && (
        <div
          className="job-success__overlay"
          onClick={() => setSelected(null)}
        >

          {/* PREVIOUS BUTTON */}

          <button
            type="button"
            className="job-success__nav job-success__nav--prev"
            aria-label="Previous success story"
            onClick={(event) => {
              event.stopPropagation();
              changeStory(-1);
            }}
          >
            ‹
          </button>

          <div
            className="job-success__modal"
            role="dialog"
            aria-modal="true"
            aria-label="Full job success story"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              className="job-success__close"
              type="button"
              aria-label="Close image"
              onClick={() => setSelected(null)}
            >
              ×
            </button>

            
<img
  key={selected}
  src={stories[selected].src}
  alt={`Full job success story ${selected + 1}`}
  onError={() => {
    console.error(
      "Job Success Image Failed:",
      stories[selected].src
    );
  }}
/>

          </div>

          {/* NEXT BUTTON */}

          <button
            type="button"
            className="job-success__nav job-success__nav--next"
            aria-label="Next success story"
            onClick={(event) => {
              event.stopPropagation();
              changeStory(1);
            }}
          >
            ›
          </button>

        </div>
      )}
    </section>
  );
}
