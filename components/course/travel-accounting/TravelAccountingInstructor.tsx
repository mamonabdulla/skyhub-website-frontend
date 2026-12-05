
"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

const instructors = [
  {
    role: "CHIEF INSTRUCTOR",
    type: "chief",
    name: "Md. Harun Ar Rashid",
    photo: "/images/instructors/harun.jpeg",
    description:
      "Specialist in Travelport, Sabre and Amadeus GDS, with expertise in Airline Reservation, NDC Reservation and Advanced GDS Operations.",
    logos: ["/images/instructors/logos/t.png",
            "/images/instructors/logos/s.png",
            "/images/instructors/logos/a.png"
    ],
  },
  
  {
    role: "SENIOR INSTRUCTOR",
    type: "senior",
    name: "Azizul Hakim Pavel",
    photo: "/images/instructors/pavel.jpeg",
    description:
      "Specialized in Travel Agency Accounting, covering financial operations, agency accounts and travel business transactions.",
    logos: ["/images/instructors/logos/a.png"],
  },
  

];

export default function TravelAccountingInstructor() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const cards = section.querySelectorAll(".instructor-card");
    const heading = section.querySelector(
      ".instructor-section__heading"
    );

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    if (reduceMotion || !("IntersectionObserver" in window)) {
      heading?.classList.add("is-visible");
      cards.forEach((card) => card.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.08,
        rootMargin: "0px 0px -25px 0px",
      }
    );

    if (heading) observer.observe(heading);
    cards.forEach((card) => observer.observe(card));

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className="instructor-section"
      aria-labelledby="travel-accounting-instructor-heading"
    >
      <div className="instructor-section__container">
        <h2
          id="travel-accounting-instructor-heading"
          className="instructor-section__heading"
        >
          ইনস্ট্রাক্টর
        </h2>

        <div className="instructor-section__grid">
          {instructors.map((instructor, index) => (
            <article
              className="instructor-card"
              key={instructor.name}
              style={
                {
                  "--card-index": index,
                } as React.CSSProperties
              }
            >
              <div className="instructor-card__top">
                <div className="instructor-card__details">
                  <span
                    className={`instructor-card__badge ${
                      instructor.type === "lead"
                        ? "instructor-card__badge--lead"
                        : "instructor-card__badge--assistant"
                    }`}
                  >
                    <span aria-hidden="true">
                      {instructor.type === "lead" ? "♙" : "♧"}
                    </span>

                    {instructor.role}
                  </span>

                  <h3 className="instructor-card__name">
                    {instructor.name}
                  </h3>

                  <p className="instructor-card__description">
                    {instructor.description}
                  </p>
                </div>

                <div className="instructor-card__photo-wrap">
                  <Image
                    src={instructor.photo}
                    alt={instructor.name}
                    width={76}
                    height={76}
                    className="instructor-card__photo"
                    sizes="(max-width: 600px) 58px, 76px"
                  />
                </div>
              </div>

              <div className="instructor-card__logos">
                {instructor.logos.map((logo, index) => (
                  <Image
                    key={`${instructor.name}-${logo}-${index}`}
                    src={logo}
                    alt={`${instructor.name} organization logo ${index + 1}`}
                    width={130}
                    height={36}
                    className="instructor-card__logo"
                  />
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
