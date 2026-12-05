
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
// Same deadline as TravelAccountingHero
// 15 November 2026, 10:00 AM Bangladesh Time
type CountdownTime = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
};

const ADMISSION_DEADLINE = new Date("2026-11-15T10:00:00+06:00");

function calculateTimeLeft(): CountdownTime {
  const difference = Math.max(
    0,
    ADMISSION_DEADLINE.getTime() - Date.now()
  );

  return {
    days: Math.floor(difference / 86400000),
    hours: Math.floor((difference / 3600000) % 24),
    minutes: Math.floor((difference / 60000) % 60),
    seconds: Math.floor((difference / 1000) % 60),
    expired: difference === 0,
  };
}

const formatTime = (value: number): string => String(value).padStart(2, "0");

const modules = [
  {
    title: "Travel Agency Accounts Management",
    tag: "FOUNDATION MODULE",
    lessons: [
      "Travel Agency Accounts Department-এর কার্যপদ্ধতি",
      "Travel Business-এর Financial Management",
      "Travel Agency Accounting-এর বিশেষায়িত বিষয় ও Operations",
    ],
  },
  {
    title: "Daily Sales & Transaction Management",
    tag: "ADVANCED",
    lessons: [
      "Daily Sales Record Management",
      "Purchase & Financial Transaction Record",
      "Daily Transaction Monitoring",
      "Transaction Information সংরক্ষণ ও Update",
    ],
  },
  {
    title: "Customer & Vendor Accounts Management",
    tag: "ADVANCED",
    lessons: [
      "Customer Ledger Management",
      "Customer Due & Advance Payment Management",
      "Outstanding Balance Management",
      "Airline, Consolidator & Supplier Accounts Management",
      "Vendor Payment & Due Management",
    ],
  },
  {
    title: "Financial Record Management",
    tag: "TOP SECRET",
    lessons: [
      "Financial Documents & Records সংরক্ষণ",
      "Daily Financial Records Update",
      "Flight Date Management",
      "Payment Follow-up Management",
      "Upcoming Flight & Due Payment Monitoring",
    ],
  },
  {
    title: "Airline Financial Operations",
    lessons: [
      "ADM (Agency Debit Memo) Management",
      "ACM (Agency Credit Memo) Management",
      "AIT (Advance Income Tax) Report Management",
      "Refund & Settlement Management",
      "LCC Carrier Top-up Management",
    ],
  },
  {
    title: "Financial Reconciliation & Reporting",
    tag: "PRO LEVEL",
    lessons: [
      "Sales & Payment Record Reconciliation",
      "Financial Record Matching & Verification",
      "Revenue Report Preparation & Management",
      "Asset Report Preparation & Management",
      "Daily & Monthly Expense Report Management",
      "Financial Discrepancy Identification",
    ],
  },
  {
    title: "Client Financial Communication",
    tag: "MOST POWERFUL",
    lessons: [
      "Customer Payment & Due Communication",
      "Refund & Settlement-related Communication",
      "Business Client Financial Communication",
      "Vendor & Supplier Payment Coordination",
    ],
  },
];

const supportItems = [
  { icon: "◉", label: "ইনস্ট্রাক্টর", value: "Azizul Hakim Pavel" },
  { icon: "◷", label: "ব্যাচ", value: "৩০তম ব্যাচ" },
  { icon: "♙", label: "এনরোলমেন্ট:", value: "২০+" },
  { icon: "♧", label: "লাইভ ক্লাস", value: "৫ টি" },
  { icon: "▣", label: "কোর্স মডিউল", value: "০৭ টি" },
];

export default function TravelAccountingCurriculum() {
  const [openModule, setOpenModule] = useState(0);

  // Live Countdown State
  const [timeLeft, setTimeLeft] = useState<CountdownTime | null>(null);

  useEffect(() => {
    const updateCountdown = () => {
      setTimeLeft(calculateTimeLeft());
    };

    updateCountdown();

    const timer = setInterval(updateCountdown, 1000);

    return () => clearInterval(timer);
  }, []);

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
                  ?.scrollIntoView({
                    behavior: "smooth",
                    block: "center",
                  })
              }
            >
              ▶
            </button>
          </div>

          <div className="curriculum-heading">
            <div>
              <span className="curriculum-eyebrow">
                CURRICULUM
              </span>
              <h2>কোর্স কন্টেন্ট</h2>
            </div>

            <span className="curriculum-total">
              ০৭ টি মডিউল
            </span>
          </div>

          <div className="curriculum-modules">
            {modules.map((module, index) => {
              const isOpen = openModule === index;

              return (
                <article
                  className={`curriculum-module ${
                    isOpen ? "is-open" : ""
                  }`}
                  key={module.title}
                >
                  <button
                    type="button"
                    className="curriculum-module__trigger"
                    aria-expanded={isOpen}
                    onClick={() =>
                      setOpenModule(isOpen ? -1 : index)
                    }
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
                        <span>
                          ◷ 2 hours
                        </span>
                      </span>
                    </span>

                    <span className="curriculum-module__chevron">
                      {isOpen ? "⌃" : "⌄"}
                    </span>
                  </button>

                  {isOpen && (
                    <div className="curriculum-lessons">
                      {module.lessons.map(
                        (lesson, lessonIndex) => (
                          <div
                            className="curriculum-lesson"
                            key={lesson}
                          >
                            <span className="curriculum-lesson__number">
                              {lessonIndex + 1}
                            </span>

                            <span className="curriculum-lesson__title">
                              {lesson}
                            </span>

                            <span className="curriculum-lesson__lock">
                              
                            </span>
                          </div>
                        )
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>

        <aside className="curriculum-sidebar">
          <div
            className="curriculum-buy-card"
            id="course-enrollment"
          >
            {/* Dynamic Admission Countdown */}
            <div className="curriculum-countdown">
              <p>
                ◷{" "}
                {timeLeft?.expired
                  ? "ভর্তির সময় শেষ!"
                  : "ভর্তি শেষ হতে বাকি আছে"}
              </p>

              <div
                className="curriculum-countdown__units"
                aria-live="off"
              >
                {[
                  [
                    timeLeft
                      ? formatTime(timeLeft.days)
                      : "--",
                    "দিন",
                  ],
                  [
                    timeLeft
                      ? formatTime(timeLeft.hours)
                      : "--",
                    "ঘণ্টা",
                  ],
                  [
                    timeLeft
                      ? formatTime(timeLeft.minutes)
                      : "--",
                    "মিনিট",
                  ],
                  [
                    timeLeft
                      ? formatTime(timeLeft.seconds)
                      : "--",
                    "সেকেন্ড",
                  ],
                ].map(([value, label]) => (
                  <div key={label}>
                    <strong>{value}</strong>
                    <small>{label}</small>
                  </div>
                ))}
              </div>
            </div>

            <div className="curriculum-price">
              <strong>৳৮,০০০</strong>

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
                <div
                  className="curriculum-course-fact"
                  key={item.label}
                >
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


          <a
            className="curriculum-sidebar-link"
            href="#course-enrollment"
          >
            <span>
              <strong>How To Enroll</strong>
              <small>◉ Watch More</small>
            </span>

            <span className="curriculum-sidebar-link__play">
              ▶
            </span>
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
