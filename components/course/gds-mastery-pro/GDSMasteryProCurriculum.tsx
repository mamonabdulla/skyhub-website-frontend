
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

// Countdown value types for TypeScript.
type CountdownTime = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
};

// Same deadline as GDSMasteryProHero: 25 December 2026, 10:00 AM BD time.
const ADMISSION_DEADLINE = new Date("2026-12-25T10:00:00+06:00");
function getTimeLeft(): CountdownTime {
  const difference = Math.max(0, ADMISSION_DEADLINE.getTime() - Date.now());
  return {
    days: Math.floor(difference / 86400000),
    hours: Math.floor((difference / 3600000) % 24),
    minutes: Math.floor((difference / 60000) % 60),
    seconds: Math.floor((difference / 1000) % 60),
    expired: difference === 0,
  };
}

const modules = [
  {
    title: "Fare Management & Configuration",
    tag: "FOUNDATION MODULE",
    lessons: [
      "GDS-এ Fare Load করার পদ্ধতি",
      "Cancel Fare Load",
      "Ticket Modifier Update",
      "Airline Fare Rules যাচাই",
      "Fare Calculation ও Fare Construction",
    ],
  },
  {
    title: "GDS Setup & Ticketing Operations",
    tag: "ADVANCED",
    lessons: [
      "Galileo ও Sabre-এ Printer Linkage",
      "Ticket Issue-এর আগে প্রয়োজনীয় Checklist",
      "Ticket Quota Check",
      "GDS-এর মাধ্যমে Ticket Issuance",
      "Ticket Mask ব্যবহার ও Management",
      "Issued Ticket Status Check",
      "Issued Ticket Void করার পদ্ধতি",
    ],
  },
  {
    title: "Sales & Reporting Management",
    tag: "ADVANCED",
    lessons: [
      "TINS (Ticket Issuance Number Sequence) Report Check",
      "Ticket Sales Information যাচাই ও Monitoring",
    ],
  },
  {
    title: "Ticket Revalidation",
    tag: "TOP SECRET",
    lessons: [
      "Ticket Revalidation-এর নিয়ম ও পদ্ধতি",
      "Revalidation-এর Conditions ও Operational Procedures",
    ],
  },
  {
    title: "Advanced Re-Issue Operations",
    tag: "ADVANCED",
    lessons: [
      "Fare Difference Calculation",
      "Unused Ticket Reissue",
      "One Way Ticket Reissue",
      "Round Trip Ticket Reissue",
      "Half-Flown Ticket Reissue",
      "Historical Fare Build Up",
      "No-ADC Reissue",
      "Re-Issued Ticket Void",
    ],
  },
  {
    title: "Advanced Refund Operations",
    tag: "PRO LEVEL",
    lessons: [
      "Refund Calculation",
      "Half Used Ticket (Partial Refund)",
      "Unused Ticket Refund",
      "No-ADC Refund",
      "Refund Void",
    ],
  },
  {
    title: "EMD Operations",
    tag: "MOST POWERFUL",
    lessons: [
      "EMD (Electronic Miscellaneous Document) Issue",
      "EMD Refund Processing",
    ],
  },
  {
    title: "BSP Operations & Management",
    tag: "PRO LEVEL",
    lessons: [
      "IATA BSP (Billing and Settlement Plan) Operations",
      "Sales Reconciliation",
      "Refund Application & Processing",
      "ADM (Agency Debit Memo) Management",
      "ACM (Agency Credit Memo) Management",
      "Post Billing Dispute",
      "Billing & Settlement Procedures",
    ],
  },
];

const supportItems = [
  { icon: "◉", label: "ইনস্ট্রাক্টর", value: "Md. Harun Ar Rashid " },
  { icon: "◷", label: "ব্যাচ", value: "৩তম ব্যাচ" },
  { icon: "♙", label: "এনরোলমেন্ট:", value: "২০+" },
  { icon: "♧", label: "লাইভ ক্লাস", value: "২০ টি" },
  { icon: "▣", label: "কোর্স মডিউল", value: "০৮ টি" },
];

export default function GDSMasteryProCurriculum() {
  const [openModule, setOpenModule] = useState(0);
  const [timeLeft, setTimeLeft] = useState<CountdownTime | null>(null);

  useEffect(() => {
    const updateCountdown = () => setTimeLeft(getTimeLeft());
    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTime = (value: number): string => String(value).padStart(2, "0");

  return (
    <section className="curriculum-page">
      <div className="curriculum-layout">
        <div className="curriculum-main">
          <div className="curriculum-preview">
            <Image
              src="/images/commerce-course-preview.png"
              alt="Course preview"
              fill
              sizes="(max-width: 760px) 100vw, (max-width: 1050px) 65vw, 800px"
              loading="eager"
              fetchPriority="high"
              className="curriculum-preview__image"
            />

            <button
              type="button"
              className="curriculum-preview__play"
              aria-label="কোর্সের ভিডিও দেখুন"
              onClick={() =>
                document
                  .getElementById("course-enrollment")
                  ?.scrollIntoView({ behavior: "smooth", block: "center" })
              }
            >
              ▶
            </button>
          </div>

          <div className="curriculum-heading">
            <div>
              <span className="curriculum-eyebrow">CURRICULUM</span>
              <h2>কোর্স কন্টেন্ট</h2>
            </div>
            <span className="curriculum-total">০৮ টি মডিউল</span>
          </div>

          <div className="curriculum-modules">
            {modules.map((module, index) => {
              const isOpen = openModule === index;

              return (
                <article
                  className={`curriculum-module ${isOpen ? "is-open" : ""}`}
                  key={module.title}
                >
                  <button
                    type="button"
                    className="curriculum-module__trigger"
                    aria-expanded={isOpen}
                    onClick={() => setOpenModule(isOpen ? -1 : index)}
                  >
                    <span className="curriculum-module__number">
                      {String(index + 1).padStart(2, "0")}
                    </span>

                    <span className="curriculum-module__summary">
                      <span className="curriculum-module__title-row">
                        <strong>{module.title}</strong>
                        {module.tag && (
                          <span className="curriculum-module__tag">
                            {module.tag}
                          </span>
                        )}
                      </span>

                      <span className="curriculum-module__meta">
                        ◉ {module.lessons.length} Lessons
                        <span>◷ 2 hours</span>
                      </span>
                    </span>

                    <span className="curriculum-module__chevron">
                      {isOpen ? "⌃" : "⌄"}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="curriculum-lessons">
                      {module.lessons.map((lesson, lessonIndex) => (
                        <div className="curriculum-lesson" key={lesson}>
                          <span className="curriculum-lesson__number">
                            {lessonIndex + 1}
                          </span>
                          <span className="curriculum-lesson__title">
                            {lesson}
                          </span>
                          <span className="curriculum-lesson__lock"></span>
                        </div>
                      ))}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>

        <aside className="curriculum-sidebar">
          <div className="curriculum-buy-card" id="course-enrollment">
            <div className="curriculum-countdown" aria-live="off">
              <p>◷ ভর্তি শেষ হতে বাকি আছে</p>
              <div className="curriculum-countdown__units">
                {[
                  [timeLeft ? formatTime(timeLeft.days) : "--", "দিন"],
                  [timeLeft ? formatTime(timeLeft.hours) : "--", "ঘণ্টা"],
                  [timeLeft ? formatTime(timeLeft.minutes) : "--", "মিনিট"],
                  [timeLeft ? formatTime(timeLeft.seconds) : "--", "সেকেন্ড"],
                ].map(([value, label]) => (
                  <div key={label}>
                    <strong>{value}</strong>
                    <small>{label}</small>
                  </div>
                ))}
              </div>
              {timeLeft?.expired && (
                <p className="curriculum-countdown__expired">ভর্তির সময় শেষ!</p>
              )}
            </div>

            {/* Price + Promo Offer */}
            <div className="curriculum-price">
              <div className="curriculum-price__main">
                <strong>৳১৫,০০০</strong>
                <del>৳২০,০০০</del>
              </div>

              <span className="course-hero__promo-text">
                <span>✓✓</span> স্পেশাল অফার
              </span>

              <span className="course-hero__promo-badge">
                <span>×</span> SKY026
              </span>
            </div>

            
<Link
  href="/admission"
  className="curriculum-enroll-button"
>
  Enroll Now <span>→</span>
</Link>


            <div className="curriculum-course-facts">
              {supportItems.map((item) => (
                <div className="curriculum-course-fact" key={item.label}>
                  <span className="curriculum-course-fact__label">
                    <span>{item.icon}</span> {item.label}
                  </span>
                  <strong>{item.value}</strong>
                </div>
              ))}
            </div>

            
<a
  href="https://wa.me/8801978737737"
  target="_blank"
  rel="noopener noreferrer"
  className="curriculum-support"
  aria-label="WhatsApp Support"
>
  <span className="curriculum-support__icon">♧</span>

  <div>
    <strong>সাপোর্ট</strong>
    <p>24/7 সাপোর্ট সিস্টেম সবসময় আপনার পাশে আছে।</p>
  </div>
</a>

          </div>

          
<div className="curriculum-helpline">
  <div className="curriculum-helpline__details">
    <strong>Student Helpline</strong>

    <a href="tel:+8801978737737">
      +880 1978-737737
    </a>
  </div>

  <a
    href="tel:+8801978737737"
    className="curriculum-helpline__call"
    aria-label="Call Student Helpline"
    title="Call Student Helpline"
  >
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="25"
      height="25"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M22 16.92v3a2 2 0 0 1-2.18 2A19.79 19.79 0 0 1 3.09 5.18 2 2 0 0 1 5.08 3h3a2 2 0 0 1 2 1.72c.12.96.35 1.91.68 2.81a2 2 0 0 1-.45 2.11L9.09 10.91a16 16 0 0 0 4 4l1.27-1.22a2 2 0 0 1 2.11-.45c.9.33 1.85.56 2.81.68A2 2 0 0 1 22 16.92z" />
    </svg>
  </a>
</div>


          <a className="curriculum-sidebar-link" href="#course-enrollment">
            <span>
              <strong>How To Enroll</strong>
              <small>◉ Watch More</small>
            </span>
            <span className="curriculum-sidebar-link__play">▶</span>
          </a>

      
<a
  className="curriculum-sidebar-link"
  href="https://www.facebook.com/groups/skyhubacademy"
  target="_blank"
  rel="noopener noreferrer"
>
  <span>
    <strong>Join Our Community</strong>
    <small>♧ Join the community</small>
  </span>

  <span className="curriculum-sidebar-link__play">
    ↗
  </span>
</a>

        </aside>
      </div>
    </section>
  );
}
