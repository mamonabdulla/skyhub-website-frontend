
"use client";

import Link from "next/link";

const programs = [
  {
    id: "air-ticketing",
    href: "/courses/air-ticketing",
    image: "/images/air-ticketing-course.webp",
    title: "Air Ticketing & Airline Reservation",
    description:
      "এয়ার টিকেটিং, GDS সিস্টেম এবং ট্রাভেল ইন্ডাস্ট্রির প্রয়োজনীয় দক্ষতা অর্জন করুন।",
    price: "৳১৫,০০০",
    batch: "BATCH 79",
    delivery: "ON-SITE",
    duration: "2 MONTHS",
  },
  {
    id: "global-visa",
    href: "/courses/global-visa-processing",
    image: "/images/global-visa-processing.webp",
    title: "Global Visa & Processing",
    description:
      "বিভিন্ন দেশের Visa Documentation ও Processing শিখুন হাতে-কলমে প্রশিক্ষণের মাধ্যমে।",
    price: "৳১০,০০০",
    batch: "BATCH 12",
    delivery: "ON-SITE",
    duration: "2 MONTHS",
  },
  {
    id: "gds-mastery",
    href: "/courses/gds-mastery-pro",
    image: "/images/gds-mastery.webp",
    title: "GDS Mastery Pro",
    description:
      "Complex Reissue, Refund, EMD ও BSP Operations-এর প্র্যাকটিকাল স্কিল অর্জন করুন Live GDS Practice-এর মাধ্যমে।",
    price: "৳১৫,০০০",
    batch: "BATCH 12",
    delivery: "ON-SITE",
    duration: "2 MONTHS",
  },
  {
    id: "travel-accounting",
    href: "/courses/travel-accounting",
    image: "/images/travel-accounting-new.png",
    title: "Travel Agency & Accounts Management",
    description:
      "Travel Agency-এর Daily Sales, Transaction এবং Airline Financial Operations পরিচালনার Practical Skills অর্জন করুন।",
    price: "৳৮,০০০",
    batch: "BATCH 01",
    delivery: "ON-SITE",
    duration: "10 WEEKS",
  },
  {
    id: "ndc-reservation",
    href: "/courses/ndc-reservation",
    image: "/images/ndc-reservation-new.webp",
    title: "NDC Reservation",
    description:
      "NDC Platform-এ Airline Offer, Booking ও Ticketing Operations শিখুন।",
    price: "৳১০,০০০",
    batch: "BATCH 01",
    delivery: "ON-SITE",
    duration: "10 WEEKS",
  },

  // ====================================
  // COMBO COURSES — 3 NEW PAGES
  // ====================================

  {
    id: "combo-1",
    href: "/courses/job-ready-combo",
    image: "/images/job-ready.jpeg",
    title: "Job Ready Combo",
    description: "Combo course description will be added here.",
    price: "৳২৩,০০০",
    batch: "COMBO",
    delivery: "ON-SITE",
    duration: "TBA",
  },
  {
    id: "combo-2",
    href: "/courses/air-ticketing-master",
    image: "/images/air-master.jpeg",
    title: "Air Ticketing Master",
    description: "Combo course description will be added here.",
    price: "৳২৬,০০০",
    batch: "COMBO",
    delivery: "ON-SITE",
    duration: "TBA",
  },
  {
    id: "combo-3",
    href: "/courses/travel-industry-master",
    image: "/images/travel-master.jpeg",
    title: "Travel Industry Master",
    description: "Combo course description will be added here.",
    price: "৳৩৭,০০০",
    batch: "COMBO",
    delivery: "ON-SITE",
    duration: "TBA",
  },
];

export default function ExploreProgram() {
  return (
    <section className="programs-section" id="courses">
      <div className="programs-container">
        <div className="programs-heading">
          <span className="programs-eyebrow">✦ PROGRAMS</span>

          <h2>সকল প্রোগ্রাম</h2>

          <p>
            আপনার লক্ষ্যের অনুযায়ী সেরা কোর্সটি বেছে নিন
          </p>
        </div>

        <div
          className="programs-filters"
          role="group"
          aria-label="Program category"
        >
          <button
            type="button"
            className="programs-filter is-active"
            aria-pressed="true"
          >
            All Programs
          </button>
        </div>

        <div className="programs-grid">
          {programs.map((program) => (
            <article className="program-card" key={program.id}>
              <div className="program-card__image">
                <img
                  src={program.image}
                  alt={program.title}
                  loading="lazy"
                  decoding="async"
                />
              </div>

              <div className="program-card__body">
                <div className="program-card__meta">
                  <span className="program-card__tag">
                    {program.batch}
                  </span>

                  <span className="program-card__tag">
                    {program.delivery}
                  </span>

                  <span className="program-card__duration">
                    {program.duration}
                  </span>
                </div>

                <h3>{program.title}</h3>

                <p>{program.description}</p>

                <div className="program-card__footer">
                  <strong>{program.price}</strong>

                  <Link
                    href={program.href}
                    className="program-card__button"
                    aria-label={`Enroll in ${program.title}`}
                  >
                    Enroll <span>→</span>
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
