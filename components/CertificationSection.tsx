
"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const certifications = [
  {
    title: "সিভিল এভিয়েশন প্রক্রিয়ায় প্রয়োজনীয় দিকনির্দেশনা",
    image: "/images/caab.webp",
    button: "বিস্তারিত জানুন",
    href: "https://wa.me/8801978737737",
  },
  {
    title: "ট্রেড লাইসেন্স প্রক্রিয়ায় প্রয়োজনীয় সহায়তা",
    image: "/images/trade-license-new.png",
    button: "বিস্তারিত জানুন",
    href: "https://wa.me/8801978737737",
  },
  {
    title: "IATA-এর জন্য প্রয়োজনীয় সহায়তা",
    image: "/images/iata-new.webp",
    button: "IATA সম্পর্কে জানুন",
    href: "https://wa.me/8801978737737",
  },
];

export default function CertificationSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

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
        threshold: 0.15,
        rootMargin: "0px 0px -40px 0px",
      }
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className={`certification-section${isVisible ? " is-visible" : ""}`}
    >
      {/* Hero Banner */}
      <div className="certification-hero">
        <div className="certification-hero__content">
          <span className="certification-hero__eyebrow"></span>

          <h2 className="certification-hero__title">
            Travel Business-এর নতুন অধ্যায় শুরু হোক SkyHub-এর হাত ধরে
          </h2>

          <p className="certification-hero__description">
            নিজের Travel Agency শুরু কিংবা চলমান বিজনেস এগিয়ে নিতে আমাদের স্টুডেন্টদের দেয়া হয় A to Z Business Support। যেখানে Legal Documentation, Travel Product ও  Technical Support-সহ তাদের Business Plan ও Goal অনুযায়ী প্রয়োজনীয় দিকনির্দেশনা ও সহযোগিতা।

          </p>

          <div className="certification-hero__actions">
            <a
              href="https://wa.me/8801978737737"
              target="_blank"
              rel="noopener noreferrer"
              className="certification-button certification-button--primary"
            >
              Business Support সম্পর্কে জানুন
              <span aria-hidden="true">➜</span>
            </a>

            <a
              href="https://wa.me/8801978737737"
              target="_blank"
              rel="noopener noreferrer"
              className="certification-button certification-button--secondary"
            >
              যোগাযোগ করুন
              <span aria-hidden="true">➜</span>
            </a>
          </div>
        </div>

        {/* Right Side Image */}
        
      </div>

      {/* Certification Cards */}
      <div className="certification-cards">
        {certifications.map((item) => (
          <article
            className="certification-card"
            key={item.href + item.title}
          >
            <div className="certification-card__image">
              <Image
                src={item.image}
                alt={item.title}
                fill
                sizes="(max-width: 640px) 34vw, 110px"
                className="certification-card__img"
              />
            </div>

            <div className="certification-card__content">
              <h3 className="certification-card__title">
                {item.title}
              </h3>

              <a
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="certification-card__link"
              >
                {item.button}
                <span aria-hidden="true">➜</span>
              </a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
