"use client";

import { useEffect, useRef, useState } from "react";

export default function FounderMessage() {
  const sectionRef = useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduceMotion || !("IntersectionObserver" in window)) {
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
        rootMargin: "0px 0px -35px 0px",
      }
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className={`founder-message${isVisible ? " is-visible" : ""}`}
      id="founder-message"
      aria-labelledby="founder-message-title"
    >
      <div className="founder-message__container">
        {/* Message: left on desktop, below image on mobile */}
        <div className="founder-message__content">
          <span className="founder-message__eyebrow">
            <span aria-hidden="true">❞</span>
            FOUNDER'S MESSAGE
          </span>

          <h2 id="founder-message-title">
            A Message From The Founder
          </h2>

          <div className="founder-message__quote">
            <span
              className="founder-message__quote-icon"
              aria-hidden="true"
            >
              ❝
            </span>

            <p>
              আমার কাছে একজন শিক্ষার্থীর সাফল্য মানে, শেখা বিষয়গুলো বাস্তব কাজে আত্মবিশ্বাসের সঙ্গে প্রয়োগ করতে পারা। SkyHub Aviation Academy-তে আমরা সেই প্রস্তুতিকেই গুরুত্ব দিই-হাতে-কলমে প্রশিক্ষণ, নিয়মিত প্র্যাকটিস এবং ইন্ডাস্ট্রির অভিজ্ঞতা ভাগ করে নেওয়ার মাধ্যমে। আমি চাই, এখানে শেখার প্রতিটি ধাপ আপনাকে নিজের যোগ্যতার ওপর আস্থা রাখতে শেখাক। আপনার চেষ্টা আর আমাদের দিকনির্দেশনা মিলেই তৈরি হোক সামনে এগিয়ে যাওয়ার পথ।
            </p>
          </div>

          <div className="founder-message__signature">
            <strong>— MD. HARUN-AR-RASHID</strong>
            <span>
              Founder &amp; Chief Instructor, SkyHub Aviation Academy
            </span>
          </div>
        </div>

        {/* Complete image — no additional card or decorations */}
        <div className="founder-message__profile">
          <img
            src="/images/founder-new.png"
            alt="MD. Harun-Ar-Rashid, Founder and Chief Instructor of SkyHub Aviation Academy"
            className="founder-message__portrait"
            loading="lazy"
          />
        </div>
      </div>
    </section>
  );
}
