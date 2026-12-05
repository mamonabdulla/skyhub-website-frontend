
"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

const hallOfFameItems = [
  {
    id: 1,
    videoId: "BMcxyyEAUXo",
    title: "জীবনের কোনো বাঁধাই স্বপ্নের পথকে থামাতে পারে না",
    student: "শিক্ষার্থী",
    location: "ঢাকা",
  },
  {
    id: 2,
    videoId: "EQJfx-wnUXc",
    title: "দক্ষতা আমাকে আত্মবিশ্বাসী করেছে",
    student: "শিক্ষার্থী",
    location: "ঢাকা",
  },
  {
    id: 3,
    videoId: "WBxRnc66Thw",
    title: "নিজের ক্যারিয়ার নিয়ে নতুনভাবে ভাবতে শিখেছি",
    student: "শিক্ষার্থী",
    location: "চট্টগ্রাম",
  },
  {
    id: 4,
    videoId: "9crB_z_XXMo",
    title: "SkyHub-এর সাথে শেখার অভিজ্ঞতা ছিল অন্যরকম",
    student: "শিক্ষার্থী",
    location: "ঢাকা",
  },
  {
    id: 5,
    videoId: "2wzuXM4TBIU",
    title: "প্র্যাকটিক্যাল স্কিল আমাকে এগিয়ে দিয়েছে",
    student: "শিক্ষার্থী",
    location: "সিলেট",
  },
];

const visibleOffsets = [-2, -1, 0, 1, 2];

const getPositionClass = (offset: number) => {
  switch (offset) {
    case -2:
      return "is-left-2";
    case -1:
      return "is-left-1";
    case 0:
      return "is-center";
    case 1:
      return "is-right-1";
    case 2:
      return "is-right-2";
    default:
      return "";
  }
};

export default function AFSHallOfFame() {
  const sectionRef = useRef<HTMLElement>(null);

  const [isVisible, setIsVisible] = useState(false);
  const [activeIndex, setActiveIndex] = useState(2);
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null);
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  // Section animation
  useEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (
      prefersReducedMotion ||
      !("IntersectionObserver" in window)
    ) {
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
        threshold: 0.15,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  // Lock website scrolling while video is open
  useEffect(() => {
    if (!selectedVideo) return;

    const body = document.body;
    const html = document.documentElement;

    const scrollY = window.scrollY;

    // Save previous styles
    const previousBodyOverflow = body.style.overflow;
    const previousHtmlOverflow = html.style.overflow;
    const previousBodyPosition = body.style.position;
    const previousBodyTop = body.style.top;
    const previousBodyWidth = body.style.width;

    // Disable website scrolling
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.width = "100%";

    // Close with Escape key
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedVideo(null);
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      // Restore previous styles
      html.style.overflow = previousHtmlOverflow;
      body.style.overflow = previousBodyOverflow;
      body.style.position = previousBodyPosition;
      body.style.top = previousBodyTop;
      body.style.width = previousBodyWidth;

      // Restore previous scroll position
      window.scrollTo(0, scrollY);

      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedVideo]);

  const previousSlide = () => {
    setActiveIndex((current) =>
      current === 0
        ? hallOfFameItems.length - 1
        : current - 1
    );
  };

  const nextSlide = () => {
    setActiveIndex((current) =>
      current === hallOfFameItems.length - 1
        ? 0
        : current + 1
    );
  };

  // AUTO SLIDE — EVERY 10 SECONDS
useEffect(() => {
  // Video modal open থাকলে autoplay বন্ধ থাকবে
  if (selectedVideo) return;

  const autoSlide = setInterval(() => {
    setActiveIndex((current) =>
      (current + 1) % hallOfFameItems.length
    );
  }, 5000);

  return () => clearInterval(autoSlide);
}, [selectedVideo]);

  const getItemIndex = (offset: number) => {
    const total = hallOfFameItems.length;

    return (
      (activeIndex + offset + total) % total
    );
  };

  return (
    <section
      ref={sectionRef}
      className={`afs-hall-of-fame${
        isVisible ? " is-visible" : ""
      }`}
      aria-labelledby="afs-hall-of-fame-title"
    >
      <div className="afs-hall-of-fame__container">

        {/* HEADING */}

        <header className="afs-hall-of-fame__heading">
          <h2 id="afs-hall-of-fame-title">
            <span>শুনুন শিক্ষার্থীদের</span> নিজের মুখে
          </h2>

          <p>
            SkyHub Aviation Academy-এর সাথে তাদের পথচলার গল্প
          </p>
        </header>

        {/* CAROUSEL */}

        <div className="afs-hall-of-fame__carousel">

          {/* PREVIOUS */}

          <button
            type="button"
            className="afs-hall-of-fame__arrow afs-hall-of-fame__arrow--prev"
            onClick={previousSlide}
            aria-label="Previous testimonial"
          >
            <span aria-hidden="true">‹</span>
          </button>

          {/* VIEWPORT */}

          <div className="afs-hall-of-fame__viewport">
            {visibleOffsets.map((offset) => {
              const index = getItemIndex(offset);
              const item = hallOfFameItems[index];

              const isCenter = offset === 0;

              return (
                <article
                  key={`${item.id}-${offset}`}
                  className={`afs-hall-of-fame__slide ${getPositionClass(
                    offset
                  )}`}
                  onClick={() => {
                    if (!isCenter) {
                      setActiveIndex(index);
                    }
                  }}
                  aria-label={
                    isCenter
                      ? "Current testimonial"
                      : `View testimonial ${index + 1}`
                  }
                >
                  <img
                    src={`https://img.youtube.com/vi/${item.videoId}/hqdefault.jpg`}
                    alt={`${item.student} testimonial`}
                    draggable={false}
                  />

                  {isCenter && (
                    <div className="afs-hall-of-fame__overlay">

                      {/* PLAY BUTTON */}

                      <button
                        type="button"
                        className="afs-hall-of-fame__play"
                        aria-label="Play testimonial video"
                        onClick={(event) => {
                          event.stopPropagation();
                          setSelectedVideo(item.videoId);
                        }}
                      >
                        <span>▶</span>
                      </button>

                      {/* CAPTION */}

                      <div className="afs-hall-of-fame__caption">
                        <h3>{item.title}</h3>

                        <p>
                          <span>{item.student}</span>
                          <span>•</span>
                          <span>{item.location}</span>
                        </p>
                      </div>

                    </div>
                  )}
                </article>
              );
            })}
          </div>

          {/* NEXT */}

          <button
            type="button"
            className="afs-hall-of-fame__arrow afs-hall-of-fame__arrow--next"
            onClick={nextSlide}
            aria-label="Next testimonial"
          >
            <span aria-hidden="true">›</span>
          </button>

        </div>

        {/* DOTS */}

        <div
          className="afs-hall-of-fame__dots"
          role="tablist"
          aria-label="Testimonials"
        >
          {hallOfFameItems.map((item, index) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={index === activeIndex}
              aria-label={`Show testimonial ${index + 1}`}
              className={`afs-hall-of-fame__dot${
                index === activeIndex ? " is-active" : ""
              }`}
              onClick={() => setActiveIndex(index)}
            />
          ))}
        </div>

        {/* ACTION BUTTONS */}

        <div className="afs-hall-of-fame__actions">

          <button
            type="button"
            className="afs-hall-of-fame__share-button"
          >
            <span
              className="afs-hall-of-fame__share-icon"
              aria-hidden="true"
            >
              ↗
            </span>

            <span>
              শিক্ষার্থীদের সাফল্যের গল্প
            </span>
          </button>

          <button
            type="button"
            className="afs-hall-of-fame__hall-button"
          >
            <span aria-hidden="true">♕</span>

            <span>
              শিক্ষার্থীদের মতামত
            </span>
          </button>

        </div>

      </div>

      {/* VIDEO MODAL */}

      {isMounted && selectedVideo &&
        createPortal(
          <div
            className="afs-video-modal"
            onClick={() => setSelectedVideo(null)}
          >
            <div
              className="afs-video-modal__content"
              onClick={(event) => event.stopPropagation()}
            >
              <button
                type="button"
                className="afs-video-modal__close"
                onClick={() => setSelectedVideo(null)}
                aria-label="Close video"
              >
                ×
              </button>

              
<iframe
  src={`https://www.youtube.com/embed/${selectedVideo}?autoplay=1&fs=0`}
  title="Student Testimonial Video"
  allow="autoplay; accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
  referrerPolicy="strict-origin-when-cross-origin"
/>

            </div>
          </div>,
          document.body
        )}

    </section>
  );
}
