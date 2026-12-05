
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

const courseFeatures = [
  "Travelport, Sabre ও Amadeus-এর মাধ্যমে Live GDS Practice",
  "45+ Countries Tourist Visa Processing",
  "টিকেট ইস্যু, রিফান্ড ও রিইস্যু ক্যালকুলেশন",
  "Hajj, Umrah & Medical Visa Processing",
];

// Batch starts: 15 November 2026, 10:00 AM Bangladesh Time
const BATCH_START_DATE = new Date("2026-11-15T10:00:00+06:00");

function calculateTimeLeft(): CountdownTime {
  const difference = Math.max(
    0,
    BATCH_START_DATE.getTime() - Date.now()
  );

  return {
    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((difference / (1000 * 60)) % 60),
    seconds: Math.floor((difference / 1000) % 60),
    isStarted: difference === 0,
  };
}

export default function JobReadyComboHero() {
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
      <div
        className="course-hero__background"
        aria-hidden="true"
      />

      <div className="course-hero__container">
        <div className="course-hero__content">
          <div className="course-hero__meta">
            <span className="course-hero__badge">
              🎓 Batch - 78
            </span>

            <span className="course-hero__status">
              ◉ ভর্তি চলছে
            </span>

            <span className="course-hero__rating">
              <span>★</span> 4.9 <small>(200 reviews)</small>
            </span>
          </div>

          <h1 className="course-hero__title">
            Job Ready Combo
          </h1>

          <div className="course-hero__descriptions">
            <p>
              একজন Fresher হিসেবে Travel Industry-তে প্রবেশের আগেই নিজেকে তৈরি করুন বাড়তি দক্ষতায়। আমাদের Job Ready Combo-তে থাকছে Air Ticketing & Airline Reservation এবং Global Visa Processing—দুটি Professional Training একসঙ্গে।
            </p>

            <p>
              Air Ticketing-এ শিখবেন Flight Search, Reservation, Ticket Issuance, Reissue ও Refund-এর বাস্তব কাজ। পাশাপাশি Global Visa Processing-এ অর্জন করবেন Visa Application, Documentation ও বিভিন্ন দেশের Visa Processing-এর দক্ষতা।
            </p>

            <p>
              দুটি বিভাগের দক্ষতা আপনাকে Airline, Travel Agency ও Visa Consultancy-তে কাজের ক্ষেত্রে এগিয়ে রাখবে। পাশাপাশি ভবিষ্যতে নিজের Travel Agency কিংবা Ticketing & Visa Business পরিচালনার জন্যও তৈরি হবে প্রয়োজনীয় Skill Set।
            </p>
          </div>

          <div className="course-hero__action">

            <Link
              href="/admission"
              className="course-hero__enroll"
            >
              ব্যাচ ভর্তি নিন <span>›</span>
            </Link>

            <div className="course-hero__price">
              <strong>৳২৩,০০০</strong>
              <del>৳২৭,০০০</del>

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
              src="/images/job-ready.jpeg"
              alt="Air Ticketing and Airline Reservation course preview"
              fill
              priority
              sizes="(max-width: 900px) 100vw, 440px"
              className="course-hero__video-image"
            />
          </div>

          <div className="course-hero__card-price">
            <div className="course-hero__card-price-main">
              <strong>৳২৩,০০০</strong>
              <del>৳২৭,০০০</del>

              <span className="course-hero__promo-text">
                <span>✓✓</span> স্পেশাল অফার
              </span>

              <span className="course-hero__promo-badge">
                <span>×</span> SKY026
              </span>
            </div>
          </div>

          <Link
            href="/admission"
            className="course-hero__card-button"
          >
            ব্যাচ ভর্তি নিন <span>›</span>
          </Link>

          {/* Dynamic Batch Countdown */}
          <div
            className="course-hero__countdown"
            aria-live="off"
          >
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
                <div
                  className="course-hero__feature"
                  key={feature}
                >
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
            <div className="course-hero__info-icon">
              👤
            </div>

            <div className="course-hero__info-text">
              <span>INSTRUCTOR</span>
              <strong>Md. Harun Ar-Rashid</strong>
              <strong>Abdur Rahman Patwary</strong>
            </div>
          </div>

          <div className="course-hero__info-item">
            <div className="course-hero__info-icon">
              ▥
            </div>

            <div className="course-hero__info-text">
              <span>COURSE LEVEL</span>
              <strong>Professional</strong>
            </div>
          </div>

          <div className="course-hero__info-item">
            <div className="course-hero__info-icon">
              ◷
            </div>

            <div className="course-hero__info-text">
              <span>DURATION</span>
              <strong>২ মাস</strong>
            </div>
          </div>

          <div className="course-hero__info-item">
            <div className="course-hero__info-icon">
              ♙
            </div>

            <div className="course-hero__info-text">
              <span>STUDENTS</span>
              <strong>২,০০০+</strong>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
