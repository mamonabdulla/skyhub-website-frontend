
"use client";

import { useEffect, useState } from "react";
import type { CSSProperties } from "react";
import { heroAnimation } from "@/animations/heroAnimations";

/* ========================================
   HERO SLIDES - IMAGE + UNIQUE CONTENT
======================================== */

const heroSlides = [
  {
    image: "/images/hero-slide-2-new.webp",

    eyebrow: "5+ YEARS BUILDING THE NEXT GENERATION OF",
    eyebrowHighlight: "TRAVEL PROFESSIONALS",

    title: (
      <>
        Developing Industry-
        <br />
        Ready Skills —
      </>
    ),

    highlight: "Through Practical Training",

    benefits: [
      {
        icon: "●",
        text: "Industry-Focused Training",
      },
      {
        icon: "▣",
        text: "Real-World Practical Skills",
      },
      {
        icon: "♧",
        text: "Career & Business Support",
      },
    ],
  },

  {
    image: "/images/hero-slide-3-new.webp",

    eyebrow: "FROM CLASSROM CONCEPTS TO ",
    eyebrowHighlight: "REAL TIME OPERATIONS",

    title: (
      <>
        Don't Just Learn-
        <br />
        Aviation —
      </>
    ),

    highlight: "Master the Operations",

    benefits: [
      {
        icon: "●",
        text: "Live GDS Software Experience",
      },
      {
        icon: "▣",
        text: "End-to-End Reservation Workflow",
      },
      {
        icon: "♧",
        text: "Advanced Ticketing Procedures",
      },
    ],
  },

  {
    image: "/images/hero-slide-4-new.webp",

    eyebrow: "EXPLORE THE SKILLS BEHIND THE GLOBAL",
    eyebrowHighlight: "TRAVEL BUSINESS",

    title: (
      <>
        The Travel Industry-
        <br />
         Is Bigger —
      </>
    ),

    highlight: "Than You Think",

    benefits: [
      {
        icon: "●",
        text: "Air Ticketing & Airline Reservations",
      },
      {
        icon: "▣",
        text: "Global Visa Processing",
      },
      {
        icon: "♧",
        text: "GDS Mastery Pro",
      },
    ],
  },

  {
    image: "/images/hero-slide-5-new.webp",

    eyebrow: "EXPLORE CAREER PATHS",
    eyebrowHighlight: "DISCOVER BUSINESS OPPORTUNITIES",

    title: (
      <>
        Turn What You Learn- 
        <br />
          Into —
      </>
    ),

    highlight: "What You Become",

    benefits: [
      {
        icon: "●",
        text: "Career Preparation & Guidance",
      },
      {
        icon: "▣",
        text: "Job Application & Interview Support",
      },
      {
        icon: "♧",
        text: "Travel Business Development Support",
      },
    ],
  },
];

/* ========================================
   SLIDER INTERVAL
======================================== */

const SLIDE_INTERVAL = 4500;

/* ========================================
   TYPES
======================================== */

type SystemCard = {
  icon: string;
  title: string;
  subtitle: string;
  type: string;
};

/* ========================================
   SYSTEM CARDS
======================================== */

const systemCards: SystemCard[] = [
  /*
  {
    icon: "A",
    title: "Amadeus",
    subtitle: "Live GDS\nPractice",
    type: "amadeus",
  },
  {
    icon: "S",
    title: "Sabre",
    subtitle: "Live GDS\nPractice",
    type: "sabre",
  },
  {
    icon: "▣",
    title: "Visa Processing",
    subtitle: "Global Visa\nSolutions",
    type: "visa",
  },
  {
    icon: "◆",
    title: "Travelport",
    subtitle: "Live GDS Practice",
    type: "travelport",
  },
  {
    icon: "●",
    title: "Lifetime Practice",
    subtitle: "Ongoing\nSupport",
    type: "support",
  },
  */
];

/* ========================================
   HERO STATISTICS
======================================== */


const heroStats = [
  {
    icon: "/images/stat-icons/students.png",
    value: "1,800+",
    label: "Learners Trained",
  },
  {
    icon: "/images/stat-icons/placement.png",
    value: "650+",
    label: "Career Support Cases",
  },
  {
    icon: "/images/stat-icons/business.png",
    value: "550+",
    label: "Travel Business Initiatives",
  },
  {
    icon: "/images/stat-icons/partners.png",
    value: "300+",
    label: "Industry Connections",
  },
];


/* ========================================
   HERO COMPONENT
======================================== */

export default function Hero() {
  const [activeSlide, setActiveSlide] = useState(0);

  const currentSlide = heroSlides[activeSlide];

  /* ========================================
     AUTOMATIC BACKGROUND SLIDER
  ======================================== */

  useEffect(() => {
    if (heroSlides.length <= 1) return;

    const interval = window.setInterval(() => {
      setActiveSlide((previousSlide) => {
        return (previousSlide + 1) % heroSlides.length;
      });
    }, SLIDE_INTERVAL);

    return () => {
      window.clearInterval(interval);
    };
  }, []);

  return (
    <section className="hero">

      {/* ========================================
          HERO BACKGROUND SLIDER
      ======================================== */}

      <div
        className="hero__background"
        aria-hidden="true"
      >
        {heroSlides.map((slide, index) => (
          <div
            key={slide.image}
            className={`hero__background-slide ${
              activeSlide === index
                ? "hero__background-slide--active"
                : ""
            }`}
            style={{
              backgroundImage: `url("${slide.image}")`,
            }}
          />
        ))}
      </div>

      {/* ========================================
          HERO MAIN CONTAINER
      ======================================== */}

      <div className="hero__container">

        {/* HERO CONTENT */}

        <div className="hero__content" key={activeSlide}>

          {/* EYEBROW - CHANGES WITH SLIDE */}

          <div
            className="hero__eyebrow"
            data-animation={heroAnimation.eyebrow}
          >
            <span className="hero__eyebrow-icon">
              ✈
            </span>

            <span>
              {currentSlide.eyebrow}{" "}

              {currentSlide.eyebrowHighlight && (
                <strong>
                  {currentSlide.eyebrowHighlight}
                </strong>
              )}
            </span>
          </div>

          {/* MAIN HEADING - CHANGES WITH SLIDE */}

          <h1
            className="hero__title"
            data-animation={heroAnimation.title}
          >
            {currentSlide.title}
          </h1>

          {/* HIGHLIGHT HEADING - CHANGES WITH SLIDE */}

          {currentSlide.highlight && (
            <h2
              className="hero__highlight"
              data-animation={heroAnimation.highlight}
            >
              {currentSlide.highlight}
            </h2>
          )}

      {/* HERO BUTTONS */}

<div
  className="hero__actions"
  data-animation={heroAnimation.actions}
>
  <a
    href="/courses/explore"
    className="hero__primary-button"
  >
    <img
      src="/images/icons/search.png"
      alt=""
      aria-hidden="true"
      className="hero__button-icon hero__button-icon--search"
    />

    <span>
      Explore Courses
    </span>

    <span className="hero__button-arrow">
      →
    </span>
  </a>

  <a
    href="https://wa.me/8801978737737"
    target="_blank"
    rel="noopener noreferrer"
    className="hero__secondary-button"
  >
    <img
      src="/images/icons/discussion.png"
      alt=""
      aria-hidden="true"
      className="hero__button-icon hero__button-icon--discussion"
    />

    <span>
      Talk to a Counselor
    </span>
  </a>
</div>

          {/* HERO BENEFITS - CHANGES WITH SLIDE */}

          <div
            className="hero__benefits"
            data-animation={heroAnimation.benefits}
          >
            {currentSlide.benefits.map((benefit, index) => (
              <div
                className="hero__benefit"
                key={benefit.text}
              >
                <span className="hero__benefit-icon">
                  {benefit.icon}
                </span>

                <span>
                  {benefit.text}
                </span>

                {index < currentSlide.benefits.length - 1 && (
                  <span className="hero__benefit-divider" />
                )}
              </div>
            ))}
          </div>

        </div>

        {/* ========================================
            HERO VISUAL
        ======================================== */}

        <div className="hero__visual">

          {/* SYSTEM CARDS */}

          <div className="hero__system-cards">
            {systemCards.map((card, index) => (
              <div
                className={`hero__system-card hero__system-card--${card.type}`}
                key={card.title}
                style={
                  {
                    "--card-index": index,
                  } as CSSProperties
                }
              >
                <div className="hero__system-icon">
                  {card.icon}
                </div>

                <div className="hero__system-info">
                  <strong>
                    {card.title}
                  </strong>

                  <span>
                    {card.subtitle
                      .split("\n")
                      .map((line: string) => (
                        <span key={line}>
                          {line}
                          <br />
                        </span>
                      ))}
                  </span>
                </div>

                <span className="hero__system-arrow">
                  ›
                </span>
              </div>
            ))}
          </div>

          {/* HERO TAGLINE - UNCHANGED */}

          <div className="hero__tagline">
            <span>More Than</span>
            <span>Training</span>
            <span>A Brighter</span>
            <span>Tomorrow</span>

            <i />
          </div>

        </div>

      </div>

      {/* ========================================
          HERO STATISTICS
      ======================================== */}

      
<div className="hero__statistics">
  {heroStats.map((stat) => (
    <div className="hero__stat" key={stat.label}>

      <div className="hero__stat-icon">
        <img
          src={stat.icon}
          alt=""
          aria-hidden="true"
        />
      </div>

      <div className="hero__stat-content">
        <strong>{stat.value}</strong>
        <span>{stat.label}</span>
      </div>

    </div>
  ))}
</div>


    </section>
  );
}
