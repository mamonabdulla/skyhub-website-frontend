
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

// Same deadline as GlobalVisaHero: 7 December 2026, 10:00 AM (BD Time)
const ADMISSION_DEADLINE = new Date("2026-12-07T10:00:00+06:00");

type CountdownTime = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  expired: boolean;
};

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
];

const supportItems = [
  { icon: "◉", label: "ইনস্ট্রাক্টর", value: "Abdur Rahman Patwary" },
  { icon: "◷", label: "ব্যাচ", value: "১৩তম ব্যাচ" },
  { icon: "♙", label: "এনরোলমেন্ট:", value: "২০+" },
  { icon: "♧", label: "লাইভ ক্লাস", value: "২০ টি" },
  { icon: "▣", label: "কোর্স মডিউল", value: "১০ টি" },
];

export default function GlobalVisaCurriculum() {
  const [openModule, setOpenModule] = useState(0);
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
          <div className="curriculum-preview">
            <iframe
              className="curriculum-preview__video"
              src="https://www.youtube.com/embed/g_HavVHOfCM"
              title="Global Visa Processing Course Preview"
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
            <span className="curriculum-total">১০ টি মডিউল</span>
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
                <strong>৳১০,০০০</strong>
                <del>৳১৬,০০০</del>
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

      {/* Global Visa Course Overview Popup */}
      {isVideoOpen && (
        <div
          className="curriculum-video-overlay"
          onClick={() => setIsVideoOpen(false)}
        >
          <div
            className="curriculum-video-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Global Visa Course Overview Video"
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
                src="https://www.youtube.com/embed/g_HavVHOfCM?autoplay=1"
                title="Global Visa Processing Course Overview"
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
