
"use client";

import { useState } from "react";

const categories = [
  "Featured",
  //"All Programs",
  "Combo",
  "Offered",
  "Online",
  "Upcoming Batch",
];

const programs = [
  {
    id: "air-ticketing",
    href: "/courses/air-ticketing",
    image: "/images/air-ticketing-course.webp",
    category: "Upcoming Batch",
    featured: true,
    title: "Air Ticketing & Airline Reservation",
    description:
      "এয়ার টিকেটিং, GDS সিস্টেম এবং ট্রাভেল ইন্ডাস্ট্রির প্রয়োজনীয় দক্ষতা অর্জন করুন।",
    price: "৳১৫,০০০",
    actualPrice: "৳২০,০০০",
    batch: "BATCH 79",
    delivery: "ON-SITE",
    duration: "2 MONTHS",
  },
  {
    id: "global-visa",
    href: "/courses/global-visa-processing",
    image: "/images/global-visa-processing.webp",
    category: "Upcoming Batch",
    featured: true,
    title: "Global Visa & Processing",
    description:
      "বিভিন্ন দেশের Visa Documentation ও Processing শিখুন হাতে-কলমে প্রশিক্ষণের মাধ্যমে।",
    price: "৳১০,০০০",
    actualPrice: "৳১৬,০০০",
    batch: "BATCH 12",
    delivery: "ON-SITE",
    duration: "2 MONTHS",
  },
  {
    id: "gds-mastery",
    href: "/courses/gds-mastery-pro",
    image: "/images/gds-mastery.webp",
    category: "Upcoming Batch",
    featured: true,
    title: "GDS Mastery Pro",
    description:
      "Complex Reissue, Refund, EMD ও BSP Operations-এর প্র্যাকটিকাল স্কিল অর্জন করুন Live GDS Practice এর মাধ্যমে।",
    price: "৳১৫,০০০",
    actualPrice: "৳২০,০০০",
    batch: "BATCH 04",
    delivery: "ON-SITE",
    duration: "2 MONTHS",
  },
  {
    id: "travel-accounting",
    href: "/courses/travel-accounting",
    image: "/images/travel-accounting-new.png",
    category: "Upcoming Batch",
    featured: false,
    title: "Travel Agency & Accounts Management",
    description:
      "Travel Agency-এর Daily Sales, Transaction এবং Airline Financial Operations পরিচালনার Practical Skills অর্জন করুন।",
    price: "৳৮,০০০",
    batch: "BATCH 30",
    delivery: "ON-SITE",
    duration: "10 WEEKS",
  },
  {
    id: "ndc-reservation",
    href: "/courses/ndc-reservation",
    image: "/images/ndc-reservation-new.webp",
    category: "Upcoming Batch",
    featured: false,
    title: "NDC Reservation",
    description:
      "NDC Platform-এ Airline Offer, Booking ও Ticketing Operations শিখুন।",
    price: "৳১০,০০০",
    batch: "BATCH 30",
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
    category: "Combo",
    featured: false,
    title: "Job Ready Combo",
    description: "Combo course description will be added here.",
    price: "৳২৩,০০০",
    actualPrice: "৳২৭,০০০",
    batch: "COMBO",
    delivery: "ON-SITE",
    duration: "TBA",
  },
  {
    id: "combo-2",
    href: "/courses/air-ticketing-master",
    image: "/images/air-master.jpeg",
    category: "Combo",
    featured: false,
    title: "Air Ticketing Master",
    description: "Combo course description will be added here.",
    price: "৳২৬,০০০",
    actualPrice: "৳৩০,০০০",
    batch: "COMBO",
    delivery: "ON-SITE",
    duration: "TBA",
  },
  {
    id: "combo-3",
    href: "/courses/travel-industry-master",
    image: "/images/travel-master.jpeg",
    category: "Combo",
    featured: false,
    title: "Travel Industry Master",
    description: "Combo course description will be added here.",
    price: "৳৩৭,০০০",
    actualPrice: "৳৪২,০০০",
    batch: "COMBO",
    delivery: "ON-SITE",
    duration: "TBA",
  },
];

export default function Programs() {
  const [activeCategory, setActiveCategory] = useState("Featured");

  const filteredPrograms =
    activeCategory === "Featured" ||
    activeCategory === "Upcoming Batch"
      ? programs.filter((program) => program.featured)
      : activeCategory === "All Programs"
      ? programs
      : programs.filter(
          (program) => program.category === activeCategory
        );

  return (
    <section className="programs-section" id="courses">
      <div className="programs-container">
        <div className="programs-heading">
          <span className="programs-eyebrow">✦ EXPLORE OUR COURSES</span>

          <h2>একটি ইন্ডাস্ট্রি অসংখ্য ক্যারিয়ারের সম্ভাবনা</h2>

          <p>
            আপনার ক্যারিয়ার লক্ষ্যের সাথে মানানসই কোর্সটি বেছে নিন
          </p>
        </div>

        <div
          className="programs-filters"
          role="group"
          aria-label="Filter programs"
        >
          {categories.map((category) => (
            <button
              key={category}
              type="button"
              className={`programs-filter ${
                activeCategory === category ? "is-active" : ""
              }`}
              onClick={() => setActiveCategory(category)}
              aria-pressed={activeCategory === category}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="programs-grid">
          {filteredPrograms.map((program) => (
            <article className="program-card" key={program.id}>
              <div className="program-card__image">
                <img src={program.image} alt={program.title} />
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
                  <div className="program-card__pricing">
                    <strong>{program.price}</strong>

                    {program.actualPrice && (
                      <del className="program-card__actual-price">
                        {program.actualPrice}
                      </del>
                    )}
                  </div>

                  <a
                    href={program.href}
                    className="program-card__button"
                  >
                    Enroll <span>→</span>
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>

        {(activeCategory === "Featured" ||
          activeCategory === "Upcoming Batch" ||
          activeCategory === "Combo") && (
          <div className="programs-view-all">
            <button
              type="button"
              onClick={() => {
                window.location.href = "/courses/explore";
              }}
            >
              View All Programs <span>→</span>
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
