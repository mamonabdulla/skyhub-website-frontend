
"use client";

import { useEffect, useRef, useState } from "react";

const reviews = [
  "/images/reviews/review-01.jpg",
  "/images/reviews/review-02.jpg",
  "/images/reviews/review-03.jpg",
  "/images/reviews/review-04.jpg",
  "/images/reviews/review-05.jpg",
  "/images/reviews/review-06.jpg",
  "/images/reviews/review-07.jpg",
  "/images/reviews/review-08.jpg",
  "/images/reviews/review-09.jpg",
  "/images/reviews/review-10.jpg",
  "/images/reviews/review-11.jpg",
  "/images/reviews/review-12.jpg",
  "/images/reviews/review-13.jpg",
  "/images/reviews/review-14.jpg",
];

const AUTO_SCROLL_DELAY = 5000;
const TOTAL_DOTS = 5;

export default function StudentReviews() {
  const trackRef = useRef<HTMLDivElement>(null);
  const popupScrollRef = useRef<HTMLDivElement>(null);

  const [activeReviewIndex, setActiveReviewIndex] =
    useState<number | null>(null);

  const [activeDot, setActiveDot] = useState(0);

  const activeReviewRef = useRef<number | null>(null);
  const isInteractingRef = useRef(false);

  const dragRef = useRef({
    active: false,
    startX: 0,
    scrollLeft: 0,
    moved: false,
  });

  // ========================================
  // POPUP STATE
  // ========================================

  useEffect(() => {
    activeReviewRef.current = activeReviewIndex;
  }, [activeReviewIndex]);

  // ========================================
  // AUTO SCROLL - EVERY 5 SECONDS
  // ========================================

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const timer = window.setInterval(() => {
      if (
        activeReviewRef.current !== null ||
        isInteractingRef.current ||
        dragRef.current.active ||
        document.hidden
      ) {
        return;
      }

      const card = track.querySelector<HTMLElement>(
        ".student-reviews__card"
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
    }, AUTO_SCROLL_DELAY);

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

      setActiveDot(
        Math.min(
          TOTAL_DOTS - 1,
          Math.round(progress * (TOTAL_DOTS - 1))
        )
      );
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

  const goToDot = (index: number) => {
    const track = trackRef.current;
    if (!track) return;

    const maxScroll =
      track.scrollWidth - track.clientWidth;

    track.scrollTo({
      left:
        (maxScroll * index) / (TOTAL_DOTS - 1),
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
      active: true,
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
    isInteractingRef.current = false;

    if (track) {
      track.style.scrollBehavior = "";
      track.style.scrollSnapType = "";
    }
  };

  // ========================================
  // POPUP PREVIOUS / NEXT REVIEW
  // ========================================

  const changeReview = (direction: -1 | 1) => {
    setActiveReviewIndex((current) => {
      if (current === null) return null;

      return (
        current + direction + reviews.length
      ) % reviews.length;
    });
  };

  // Reset vertical scroll when changing review.
  useEffect(() => {
    if (popupScrollRef.current) {
      popupScrollRef.current.scrollTop = 0;
    }
  }, [activeReviewIndex]);

  // ========================================
  // POPUP KEYBOARD CONTROLS
  // ========================================

  useEffect(() => {
    if (activeReviewIndex === null) return;

    const previousOverflow =
      document.body.style.overflow;

    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setActiveReviewIndex(null);
      } else if (event.key === "ArrowLeft") {
        event.preventDefault();
        changeReview(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        changeReview(1);
      }
    };

    window.addEventListener(
      "keydown",
      handleKeyDown
    );

    return () => {
      document.body.style.overflow =
        previousOverflow;

      window.removeEventListener(
        "keydown",
        handleKeyDown
      );
    };
  }, [activeReviewIndex]);

  return (
    <section
      className="student-reviews"
      id="student-reviews"
    >
      <div className="student-reviews__container">

        {/* SECTION HEADING */}

        <div className="student-reviews__heading">
          <h2>
            SkyHub গ্র্যাজুয়েটদের নিজের মুখে শুনুন
          </h2>

          <p>
            আমাদের শিক্ষার্থীদের বাস্তব অভিজ্ঞতা,
            তাদের নিজেদের ভাষায়।
          </p>
        </div>

        {/* HORIZONTAL REVIEW SLIDER */}

        <div
          ref={trackRef}
          className="student-reviews__grid"
          aria-label="Student Facebook reviews"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          onTouchStart={() => {
            isInteractingRef.current = true;
          }}
          onTouchEnd={() => {
            isInteractingRef.current = false;
          }}
          onTouchCancel={() => {
            isInteractingRef.current = false;
          }}
          onDragStart={(event) =>
            event.preventDefault()
          }
        >
          {reviews.map((review, index) => (
            <button
              key={review}
              type="button"
              className="student-reviews__card"
              onClick={() => {
                if (dragRef.current.moved) {
                  dragRef.current.moved = false;
                  return;
                }

                setActiveReviewIndex(index);
              }}
              aria-label={`পুরো রিভিউ দেখুন ${index + 1}`}
            >
              <div className="student-reviews__preview">
                <img
                  src={review}
                  alt={`Facebook Student Review ${
                    index + 1
                  }`}
                  loading="lazy"
                  draggable={false}
                />
              </div>

              <span className="student-reviews__view">
                <span aria-hidden="true">⤢</span>
                পুরো রিভিউ দেখুন
              </span>
            </button>
          ))}
        </div>

        {/* PAGINATION DOTS */}

        <div
          className="student-reviews__pagination"
          aria-label="Student reviews pagination"
        >
          {Array.from(
            { length: TOTAL_DOTS },
            (_, index) => (
              <button
                key={index}
                type="button"
                className={`student-reviews__dot ${
                  activeDot === index
                    ? "student-reviews__dot--active"
                    : ""
                }`}
                aria-label={`Go to review group ${
                  index + 1
                }`}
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

      {/* FULL REVIEW POPUP */}

      {activeReviewIndex !== null && (
        <div
          className="student-reviews__overlay"
          onClick={() =>
            setActiveReviewIndex(null)
          }
        >

          {/* PREVIOUS REVIEW BUTTON */}

          <button
            type="button"
            className="student-reviews__nav student-reviews__nav--prev"
            aria-label="Previous review"
            onClick={(event) => {
              event.stopPropagation();
              changeReview(-1);
            }}
          >
            ‹
          </button>

          {/* REVIEW POPUP */}

          <div
            className="student-reviews__modal"
            role="dialog"
            aria-modal="true"
            aria-label={`Facebook Review ${
              activeReviewIndex + 1
            } of ${reviews.length}`}
            onClick={(event) =>
              event.stopPropagation()
            }
          >
            <button
              type="button"
              className="student-reviews__close"
              onClick={() =>
                setActiveReviewIndex(null)
              }
              aria-label="Close review"
            >
              ×
            </button>

            <div
              ref={popupScrollRef}
              className="student-reviews__full-image"
            >
              <img
                src={reviews[activeReviewIndex]}
                alt={`Full Facebook Student Review ${
                  activeReviewIndex + 1
                }`}
              />
            </div>
          </div>

          {/* NEXT REVIEW BUTTON */}

          <button
            type="button"
            className="student-reviews__nav student-reviews__nav--next"
            aria-label="Next review"
            onClick={(event) => {
              event.stopPropagation();
              changeReview(1);
            }}
          >
            ›
          </button>
        </div>
      )}
    </section>
  );
}
