
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type CountdownTime = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
};

// Same deadline as Air Ticketing Hero: 15 November 2026, 10:00 AM (BD Time)
const ADMISSION_DEADLINE = new Date("2026-11-15T10:00:00+06:00");

function getTimeLeft(): CountdownTime {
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

const modules = [
  {
    title: "Air Ticketing & Airline Reservation-এর বিস্তারিত ধারণা",
    tag: "FOUNDATION MODULE",
    lessons: [
      "Air Ticketing ও Airline Reservation-এর পরিচিতি",
      "Reality Check/মৌলিক ধারণা ও কার্যপদ্ধতি",
      "টিকেটিংয়ের বিভিন্ন ধাপ ও প্রক্রিয়া",
      "প্রয়োজনীয় অপারেশনাল প্রসিডিউর",
    ],
  },
  {
    title: "Itinerary Creation & Modification",
    tag: "ADVANCED",
    lessons: [
      "Flight Itinerary তৈরি",
      "Itinerary Modification",
      "যাত্রীর বাজেট অনুযায়ী Flight Selection",
      "যাত্রীর পছন্দ ও চাহিদা অনুযায়ী Travel Options নির্বাচন",
      "Flight Booking ও Ticket Issuance",
      "উপযুক্ত ভ্রমণ পরিকল্পনায় পরামর্শ ও সহায়তা",
    ],
  },
  {
    title: "Availability Checking",
    tag: "ADVANCED",
    lessons: [
      "Flight Availability Checking",
      "Flight Schedule যাচাই",
      "Accommodation Availability Checking",
      "Transportation Availability Checking",
      "যাত্রীর চাহিদা অনুযায়ী উপযুক্ত Travel Options নির্বাচন",
    ],
  },
  {
    title: "GDS ব্যবহার করে Reservation & PNR Creation",
    tag: "TOP SECRET",
    lessons: [
      "Product research",
      "Galileo (Travelport), Sabre ও Amadeus GDS পরিচিতি",
      "GDS ব্যবহার করে Flight Search",
      "Flight Availability Checking",
      "Passenger Reservation ও Booking Creation",
      "PNR (Passenger Name Record) Creation",
      "বাস্তবভিত্তিক GDS Practice",
    ],
  },
  {
    title: "DOCS, CTCE, CTCM Entry & PNR Preparation",
    lessons: [
      "- DOCS Entry (Passport Information)",
      "- CTCE Entry (Email Address)",
      "- CTCM Entry (Contact Number)",
      "- PNR Preparation ও Verification",
      "- Ticket Issuance-এর আগে PNR Ready করা",
    ],
  },
  {
    title: "Fare Rules, Refund & Reissue Rules",
    tag: "PRO LEVEL",
    lessons: [
      "Airline-wise Fare Rules যাচাই",
      "Baggage Allowance সম্পর্কে ধারণা",
      "Ticket Change Policy",
      "Cancellation Rules & Conditions",
      "Ticket Refund Rules & Charges",
      "Ticket Reissue Rules & Charges",
    ],
  },
  {
    title: "Ticket Issuance & Void",
    tag: "MOST POWERFUL",
    lessons: [
      "বুকিং চেক ও তথ্য যাচাই",
      "টিকেট ইস্যু করার নিয়ম",
      "ইস্যু করা টিকেটের স্ট্যাটাস চেক",
      "টিকেট ভয়েড করার পদ্ধতি",
      "Airline Rules অনুযায়ী Ticket Void করা",
    ],
  },
  {
    title: "Fare Load, Fare Cancel, Claim Airline PNR & Ticket Mask",
    lessons: [
      "Fare Load ও Fare Cancel করার পদ্ধতি",
      "Airline থেকে PNR Claim করা",
      "Ticket Mask ব্যবহার",
      "টিকেটের তথ্য যাচাই ও প্রয়োজনীয় কাজ সম্পন্ন করা",
    ],
  },
  {
    title: "Refund & Reissue Calculation",
    tag: "PREMIUM MODULE",
    lessons: [
      "টিকেট রিফান্ডের হিসাব করা",
      "টিকেট রিইস্যুর হিসাব করা",
      "ফেয়ার ডিফারেন্স নির্ধারণ",
      "পেনাল্টি ও অন্যান্য চার্জ হিসাব করা",
      "রিফান্ড অ্যামাউন্ট নির্ধারণ",
      "অতিরিক্ত টাকা (Additional Collection) হিসাব করা",
    ],
  },
  {
    title: "Introduction to IATA BSP Portal",
    tag: "STARTER MODULE",
    lessons: [
      "IATA BSP-এর পরিচিতি ও কার্যপদ্ধতি",
      "Travel Agency-র সঙ্গে BSP-এর সম্পর্ক",
      "টিকেট বিক্রির হিসাব রাখা",
      "Billing ও Settlement সম্পর্কে ধারণা",
      "BSP Portal-এর ব্যবহার পরিচিতি",
    ],
  },
  {
    title: "Booking & Reservation-related Problem Solving",
    tag: "MASTER MODULE",
    lessons: [
      "বুকিংয়ের বিভিন্ন সমস্যা চিহ্নিত করা",
      "PNR সংক্রান্ত সমস্যা সমাধান",
      "টিকেটিংয়ের ভুল ও এর সমাধান",
      "প্রয়োজন অনুযায়ী এয়ারলাইনের সঙ্গে যোগাযোগ প্রক্রিয়া",
      "অপারেশনাল সমস্যা সমাধানের পদ্ধতি",
    ],
  },
  {
    title: "Additional Tips & Tricks of Ticketing Operations",
    tag: "BONUS",
    lessons: [
      "টিকেটিংয়ের কাজ সহজ করার টিপস ও ট্রিকস",
      "দ্রুত ও নির্ভুলভাবে কাজ করার কৌশল",
      "দৈনন্দিন টিকেটিংয়ের প্রয়োজনীয় টেকনিক",
      "ট্রাভেল ইন্ডাস্ট্রির প্রচলিত কাজের নিয়ম",
      "কাজের দক্ষতা বাড়ানোর প্র্যাকটিক্যাল টিপস",
    ],
  },
   {
    title: "গ্লোবাল ভিসা প্রসেসিং-এর পরিচিতি",
    tag: "FOUNDATION MODULE",
    lessons: [
      "ভিসা প্রসেসিংয়ের মৌলিক ধারণা",
      "বিভিন্ন ধরনের ভিসার পরিচিতি",
      "গ্লোবাল ভিসা প্রসেসিং ইন্ডাস্ট্রির পরিচিতি",
      "ভিসা প্রসেসিংয়ের কার্যপদ্ধতি",
    ],
  },
  {
    title: "Country-wise Visa Processing",
    tag: "ADVANCED",
    lessons: [
      "৪৫টিরও বেশি দেশের ভিসা প্রসেসিং",
      "দেশ অনুযায়ী ভিসার রিকোয়ারমেন্ট",
      "ভিসার আবেদন করার নিয়ম ও পদ্ধতি",
    ],
  },
  {
    title: "টুরিস্ট ভিসা প্রসেসিং",
    tag: "ADVANCED",
    lessons: [
      "Flight Availability Checking",
      "বিভিন্ন দেশের Tourist Visa Application",
      "ভিসা আবেদনের নিয়ম ও প্রয়োজনীয় কাগজপত্র",
      "Visa Application Submission-এর পদ্ধতি",
    ],
  },
  {
    title: "হজ, ওমরাহ ও মেডিকেল ভিসা প্রসেসিং",
    tag: "TOP SECRET",
    lessons: [
      "হজ ও ওমরাহ ভিসার আবেদন",
      "মেডিকেল ভিসা প্রসেসিং",
      "ভিসা করার নিয়ম ও প্রয়োজনীয় কাগজপত্র",
      "ওমরাহ প্যাকেজ সম্পর্কে ধারণা",
    ],
  },
  {
    title: "প্রফেশনাল ভিসা ডকুমেন্ট তৈরি",
    lessons: [
      "Cover Letter ও NOC তৈরি",
      "Invitation Letter প্রস্তুত",
      "Financial Documents তৈরি ও যাচাই",
      "৫০টিরও বেশি Editable Document Formats-এর ব্যবহার",
    ],
  },
  {
    title: "লাইভ অ্যাপ্লিকেশন ও অনলাইন প্রসেসিং",
    tag: "PRO LEVEL",
    lessons: [
      "Online Visa Form Fill-up",
      "প্রয়োজনীয় কাগজপত্র Upload",
      "Visa Application তৈরি",
      "অনলাইনে Visa Application Submit করা",
    ],
  },
  {
    title: "পেইড টুলস এর ব্যবহার",
    tag: "MOST POWERFUL",
    lessons: [
      "৫০টিরও বেশি Paid Tools-এর পরিচিতি",
      "Visa Processing-এ প্রয়োজনীয় Tools-এর ব্যবহার",
      "Practical Processing Techniques শেখা",
    ],
  },
  {
    title: "বাস্তব কাজের অভিজ্ঞতা ও কাজের নিয়ম",
    lessons: [
      "বাস্তব ভিসা কেস নিয়ে কাজ করা",
      "ক্লায়েন্টের সঙ্গে কথা বলা ও যোগাযোগ রাখা",
      "ভিসা প্রসেসিংয়ের কাজ ও Business Operations সম্পর্কে ধারণা",
    ],
  },
  {
    title: "ভিসা রিজেকশন সলভিং টেকনিক",
    tag: "PREMIUM MODULE",
    lessons: [
      "ভিসা রিজেকশনের কারণ খুঁজে বের করা",
      "রিজেকশন অনুযায়ী সমাধানের উপায়",
      "পুনরায় আবেদন করার প্রস্তুতি",
    ],
  },
  {
    title: "ভিসা ইন্টারভিউ প্রস্তুতি",
    tag: "STARTER MODULE",
    lessons: [
      "সম্ভাব্য প্রশ্ন ও উত্তর সম্পর্কে ধারণা",
      "ইন্টারভিউয়ের জন্য Simulation Training",
    ],
  },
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
  { icon: "◉", label: "ইনস্ট্রাক্টর", value: "Md. Harun Ar Rashid & Abdur Rahman Patwary" },
  //{ icon: "◷", label: "ব্যাচ", value: "৭৮তম ব্যাচ" },
  { icon: "♙", label: "এনরোলমেন্ট:", value: "২০+" },
  { icon: "♧", label: "লাইভ ক্লাস", value: "৬০ টি" },
  { icon: "▣", label: "কোর্স মডিউল", value: "৩০ টি" },
];

export default function TravelIndustryMasterCurriculum() {
  const [openModule, setOpenModule] = useState(0);
  const [courseType, setCourseType] = useState("personal");
  const [isVideoOpen, setIsVideoOpen] = useState(false);

  // Dynamic Admission Countdown
  const [timeLeft, setTimeLeft] = useState<CountdownTime | null>(null);

  useEffect(() => {
    const updateCountdown = () => {
      setTimeLeft(getTimeLeft());
    };

    updateCountdown();

    const timer = setInterval(updateCountdown, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (value: number): string => {
    return String(value).padStart(2, "0");
  };

  return (
    <section className="curriculum-page">
      <div className="curriculum-layout">
        <div className="curriculum-main">
          {/* YouTube Course Preview */}
          <div className="curriculum-preview">
            <iframe
              className="curriculum-preview__video"
              src="https://www.youtube.com/embed/QnOit7tVok0"
              title="Air Ticketing Course Preview"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          </div>

          <div className="curriculum-heading">
            <div>
              <span className="curriculum-eyebrow">CURRICULUM</span>
              <h2>কোর্স কন্টেন্ট</h2>
            </div>
            <span className="curriculum-total">১২ টি মডিউল</span>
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

            {/* Dynamic Admission Countdown */}
            <div className="curriculum-countdown">
              <p>◷ ভর্তি শেষ হতে বাকি আছে</p>

              <div className="curriculum-countdown__units">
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

              {timeLeft?.expired && (
                <p className="curriculum-countdown__expired">
                  ভর্তির সময় শেষ!
                </p>
              )}
            </div>

            {/* Price + Promo Offer */}
            <div className="curriculum-price">
              <div className="curriculum-price__main">
                <strong>৳৩৭,০০০</strong>
              <del>৳৪২,০০০</del>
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


          

<button
  type="button"
  className="curriculum-sidebar-link curriculum-overview-button"
  onClick={() => setIsVideoOpen(true)}
>
  <span>
    <strong>Course Overview</strong>
    <small>◉ Watch Video</small>
  </span>

  <span className="curriculum-sidebar-link__play">
    ▶
  </span>
</button>



          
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

      {/* Course Overview Video Popup */}
      {isVideoOpen && (
        <div
          className="curriculum-video-overlay"
          onClick={() => setIsVideoOpen(false)}
        >
          <div
            className="curriculum-video-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Course Overview Video"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="curriculum-video-close"
              onClick={() => setIsVideoOpen(false)}
              aria-label="Close Video"
            >
              ×
            </button>

            <div className="curriculum-video-frame">
              <iframe
                src="https://www.youtube.com/embed/QnOit7tVok0?autoplay=1"
                title="Air Ticketing Course Overview"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                allowFullScreen
              />
            </div>
          </div>
        </div>
      )}
    </section>

  );
}
