
"use client";

import Image from "next/image";
import {
  useEffect,
  useRef,
  useState,
  type MouseEvent,
} from "react";

// Business Success Story Images
// Images are ordered by matching design groups.
// Add future images here.


const stories = Array.from({ length: 28 }, (_, index) => ({
  src: `/images/business-success/success-${String(
    index + 1
  ).padStart(2, "0")}.jpg`,
})).filter((story) => story.src !== "/images/business-success/success-21.jpg");


const TOTAL_DOTS = 5;

export default function BusinessSuccessStories() {
  const trackRef = useRef<HTMLDivElement>(null);

  const [selected, setSelected] = useState<number | null>(
    null
  );
  const [activeDot, setActiveDot] = useState(0);

  const selectedRef = useRef<number | null>(null);
  const interactingRef = useRef(false);

  const dragRef = useRef({
    active: false,
    startX: 0,
    scrollLeft: 0,
    moved: false,
  });

  // Keep popup state accessible to auto-scroll.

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
        interactingRef.current ||
        dragRef.current.active ||
        document.hidden
      ) {
        return;
      }

      const card = track.querySelector<HTMLElement>(
        ".business-success__card"
      );

      if (!card) return;

      const styles = window.getComputedStyle(track);

      const gap = parseFloat(styles.columnGap) || 16;

      const distance = card.offsetWidth + gap;

      const maxScroll =
        track.scrollWidth - track.clientWidth;

      if (maxScroll <= 0) return;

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
    event: MouseEvent<HTMLDivElement>
  ) => {
    if (event.button !== 0) return;

    const track = trackRef.current;

    if (!track) return;

    interactingRef.current = true;

    dragRef.current = {
      active: true,
      startX: event.clientX,
      scrollLeft: track.scrollLeft,
      moved: false,
    };

    track.style.scrollBehavior = "auto";
    track.style.scrollSnapType = "none";
  };

  const handleMouseMove = (
    event: MouseEvent<HTMLDivElement>
  ) => {
    const track = trackRef.current;

    if (!track || !dragRef.current.active) return;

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

    dragRef.current.active = false;
    interactingRef.current = false;

    if (track) {
      track.style.scrollBehavior = "";
      track.style.scrollSnapType = "";
    }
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

      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [selected]);

  return (
    <section
      className="business-success"
      aria-labelledby="business-success-title"
    >
      <div className="business-success__container">

        {/* CENTERED HEADING */}

        <div className="business-success__header">
          <span className="business-success__eyebrow">
            BUSINESS SUCCESS STORIES
          </span>

          <h2 id="business-success-title">
            শেখা থেকে নিজের ব্যবসার নতুন শুরু
          </h2>

          <p>
            প্রশিক্ষণ শেষে SkyHub-এর Business Support নিয়ে নিজেদের ব্যবসা শুরু করা আমাদের গ্র্যাজুয়েটদের  কিছু সাফল্যের গল্প
          </p>
        </div>

        {/* HORIZONTAL IMAGE SLIDER */}

        <div
          ref={trackRef}
          className="business-success__track"
          aria-label="Business success story images"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={() => {
            interactingRef.current = true;
          }}
          onTouchEnd={() => {
            interactingRef.current = false;
          }}
          onTouchCancel={() => {
            interactingRef.current = false;
          }}
          onDragStart={(event) =>
            event.preventDefault()
          }
        >
          {stories.map((story, index) => (
            <button
              type="button"
              className="business-success__card"
              key={story.src}
              aria-label={`View business success story ${
                index + 1
              }`}
              onClick={() => {
                if (dragRef.current.moved) {
                  dragRef.current.moved = false;
                  return;
                }

                setSelected(index);
              }}
            >
              <Image
                src={story.src}
                alt={`SkyHub Aviation Academy business success story ${
                  index + 1
                }`}
                width={1080}
                height={1080}
                sizes="(max-width: 600px) 78vw, (max-width: 900px) 33vw, 270px"
                loading="lazy"
                draggable={false}
              />
            </button>
          ))}
        </div>

        {/* PAGINATION DOTS */}

        <div
          className="business-success__pagination"
          aria-label="Business success stories pagination"
        >
          {Array.from(
            { length: TOTAL_DOTS },
            (_, index) => (
              <button
                key={index}
                type="button"
                className={`business-success__dot ${
                  activeDot === index
                    ? "business-success__dot--active"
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
          className="business-success__overlay"
          onClick={() => setSelected(null)}
        >

          {/* PREVIOUS BUTTON */}

          <button
            type="button"
            className="business-success__nav business-success__nav--prev"
            aria-label="Previous business success story"
            onClick={(event) => {
              event.stopPropagation();
              changeStory(-1);
            }}
          >
            ‹
          </button>

          {/* IMAGE MODAL */}

          <div
            className="business-success__modal"
            role="dialog"
            aria-modal="true"
            aria-label="Full business success story"
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <button
              className="business-success__close"
              type="button"
              aria-label="Close image"
              onClick={() => setSelected(null)}
            >
              ×
            </button>

            <img
              key={selected}
              src={stories[selected].src}
              alt={`Full business success story ${selected + 1}`}
              onError={() => {
                console.error(
                  "Business Success Image Failed:",
                  stories[selected].src
                );
              }}
            />
          </div>

          {/* NEXT BUTTON */}

          <button
            type="button"
            className="business-success__nav business-success__nav--next"
            aria-label="Next business success story"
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
