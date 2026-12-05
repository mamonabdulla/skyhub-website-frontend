
"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";

// TypeScript Countdown Type
type CountdownTime = {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isStarted: boolean;
};

// Batch Start: 15 November 2026, 10:00 AM (Bangladesh Time)
const BATCH_START_DATE = new Date("2026-11-15T10:00:00+06:00");

function calculateTimeLeft(): CountdownTime {
  const difference = Math.max(
    0,
    BATCH_START_DATE.getTime() - Date.now()
  );

  return {
    days: Math.floor(difference / 86400000),
    hours: Math.floor((difference / 3600000) % 24),
    minutes: Math.floor((difference / 60000) % 60),
    seconds: Math.floor((difference / 1000) % 60),
    isStarted: difference === 0,
  };
}

const courseFeatures = [
  "Live Airline NDC Portal – Complete Reservation Training",
  "NDC Operations Through Sabre GDS",
  "NDC Operations Through Amadeus GDS",
  "10+ LCC Airlines Reservation Training",
];

export default function NDCReservationHero() {
  // TypeScript-safe Countdown State
  const [timeLeft, setTimeLeft] = useState<CountdownTime | null>(null);

  useEffect(() => {
    const updateCountdown = () => {
      setTimeLeft(calculateTimeLeft());
    };

    updateCountdown();

    const timer = setInterval(updateCountdown, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (value: number): string => {
    return String(value).padStart(2, "0");
  };

  return (
    <section className="course-hero">
      <div className="course-hero__background" aria-hidden="true" />

      <div className="course-hero__container">
        <div className="course-hero__content">
          <div className="course-hero__meta">
            <span className="course-hero__badge">🎓 Batch - 30</span>
            <span className="course-hero__status">◉ ভর্তি চলছে</span>
            <span className="course-hero__rating">
              <span>★</span> 4.8 <small>(313 reviews)</small>
            </span>
          </div>

          <h1 className="course-hero__title">NDC Reservation</h1>

          <div className="course-hero__descriptions">
            <p>
              আপনি যদি Air Ticketing ও Airline Reservation-এ দক্ষতা অর্জনের
              পাশাপাশি আধুনিক NDC এবং LCC Reservation System সম্পর্কে ব্যবহারিক
              জ্ঞান অর্জন করতে চান তাহলে NDC &amp; LCC Reservation Course আপনার জন্য।
            </p>

            <p>
              এই কোর্সে থাকছে Live Airline NDC Portal, Sabre ও Amadeus GDS-এর
              মাধ্যমে NDC Operations এবং বিভিন্ন LCC Airlines-এর Reservation
              Training সম্পর্কে হাতে-কলমে শেখার সুযোগ।
            </p>

            <p>
              এই কোর্সের মাধ্যমে Multiple Sales Channels এবং Multiple
              Reservation Systems-এ কাজ করার সক্ষমতা তৈরি করুন, নিজের বিদ্যমান
              Reservation Knowledge আরও সমৃদ্ধ করুন এবং Travel Industry-তে
              Professional Expertise-কে নিয়ে যান আরও এক ধাপ সামনে।
            </p>
          </div>

          <div className="course-hero__action">
            
<Link href="/admission" className="course-hero__enroll">
  ব্যাচ ভর্তি নিন <span>›</span>
</Link>


            <div className="course-hero__price">
              <strong>৳১০,০০০</strong>

              <span className="course-hero__promo-text">
                <span>✓✓</span> স্পেশাল অফার
              </span>

              <span className="course-hero__promo-badge">
                <span>×</span> SKY026
              </span>
            </div>
          </div>
        </div>

        <aside className="course-hero__card">

          {/* STATIC COURSE IMAGE - NO VIDEO */}

          <div className="course-hero__video">
            <Image
              src="/images/ndc-reservation-new.webp"
              alt="NDC Reservation Course"
              fill
              priority
              sizes="(max-width: 900px) 100vw, 440px"
              className="course-hero__video-image"
            />
          </div>

          

          <div className="course-hero__card-price">
            <div className="course-hero__card-price-main">
              <strong>৳১০,০০০</strong>
            </div>

            <span className="course-hero__promo-text">
              <span>✓✓</span> স্পেশাল অফার
            </span>

            <span className="course-hero__promo-badge">
              <span>×</span> SKY026
            </span>
          </div>

          
<Link href="/admission" className="course-hero__card-button">
  ব্যাচ ভর্তি নিন <span>›</span>
</Link>


          {/* Dynamic Batch Countdown */}
          <div className="course-hero__countdown" aria-live="off">
            <span>⏱</span>

            {timeLeft === null ? (
              <span>ব্যাচের সময় গণনা হচ্ছে...</span>
            ) : timeLeft.isStarted ? (
              <strong>ব্যাচ শুরু হয়ে গেছে!</strong>
            ) : (
              <>
                <span>ব্যাচ শুরু হতে বাকি:</span>
                <strong>
                  {formatTime(timeLeft.days)}d :{" "}
                  {formatTime(timeLeft.hours)}h :{" "}
                  {formatTime(timeLeft.minutes)}m :{" "}
                  {formatTime(timeLeft.seconds)}s
                </strong>
              </>
            )}
          </div>

          <div className="course-hero__features">
            <h2>এই কোর্সে আপনি শিখবেন:</h2>

            <div className="course-hero__feature-grid">
              {courseFeatures.map((feature) => (
                <div className="course-hero__feature" key={feature}>
                  <span aria-hidden="true">✓</span>
                  {feature}
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>

      <div className="course-hero__info-wrapper">
        <div className="course-hero__info">
          <div className="course-hero__info-item">
            <div className="course-hero__info-icon">👤</div>
            <div className="course-hero__info-text">
              <span>INSTRUCTOR</span>
              <strong>Md. Harun Ar-Rashid</strong>
            </div>
          </div>

          <div className="course-hero__info-item">
            <div className="course-hero__info-icon">▥</div>
            <div className="course-hero__info-text">
              <span>COURSE LEVEL</span>
              <strong>Advanced</strong>
            </div>
          </div>

          <div className="course-hero__info-item">
            <div className="course-hero__info-icon">◷</div>
            <div className="course-hero__info-text">
              <span>DURATION</span>
              <strong>১ মাস</strong>
            </div>
          </div>

          <div className="course-hero__info-item">
            <div className="course-hero__info-icon">♙</div>
            <div className="course-hero__info-text">
              <span>STUDENTS</span>
              <strong>১৮৫০+</strong>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
