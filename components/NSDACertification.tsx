"use client";

import { useEffect, useRef, useState } from "react";

export default function NSDACertification() {
  const sectionRef = useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = useState(false);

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
      className={`nsda-certification${
        isVisible ? " is-visible" : ""
      }`}
      aria-labelledby="nsda-certification-title"
    >
      <div className="nsda-certification__card">

        <div className="nsda-certification__certificate">
          <img
            src="/images/nsda-certificate.webp"
            alt="SkyHub Aviation Academy NSDA Certificate"
          />
        </div>

        <div className="nsda-certification__content">
          <h2 id="nsda-certification-title">
            দক্ষতার স্বীকৃতি এবার আরও এক ধাপ এগিয়ে
          </h2>

          <p>
            আপনার অর্জিত দক্ষতাকে{" "}
            <strong>NSDA Certification</strong>-এর মাধ্যমে
            আরও এক ধাপ এগিয়ে রাখছে SkyHub-এ।
          </p>

          <div className="nsda-certification__points">
            <div className="nsda-certification__point">
              <span>01</span>
              <p>NSDA Certification-এর সুযোগ</p>
            </div>

            <div className="nsda-certification__point">
              <span>03</span>
              <p>SkyHub-এর পরীক্ষা দেওয়ার সুবিধা</p>
            </div>

            <div className="nsda-certification__point">
              <span>02</span>
              <p>প্রয়োজনীয় অ্যাসেসমেন্ট</p>
            </div>

            <div className="nsda-certification__point">
              <span>04</span>
              <p>দক্ষতার মান যাচাইয়ের সুযোগ</p>
            </div>
          </div>
        </div>

        <div className="nsda-certification__logo">
          <img
            src="/images/nsda-logo.webp"
            alt="NSDA"
          />
        </div>

      </div>
    </section>
  );
}