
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
  "বুকিং ও PNR তৈরি",
  "টিকেট ইস্যু, রিফান্ড ও রিইস্যু ক্যালকুলেশন",
  "Fare Rules ও Ticketing Operations",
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

export default function AirTicketingMasterHero() {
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
            Air Ticketing Master
          </h1>

          <div className="course-hero__descriptions">
            <p>
              Air Ticketing-এ নিজের দক্ষতাকে Professional Level-এ নিতে একসঙ্গে শিখুন Air Ticketing & Airline Reservation এবং GDS Mastery Pro—দুটি Advanced Training।
            </p>

            <p>
              PNR Creation, Reservation Process, Reissue ও Refund Calculation-এ দক্ষতা অর্জনের পাশাপাশি নিজেকে আরও এক ধাপ এগিয়ে নিতে শিখুন Complex Reissue, Half-Flown Ticket, Manual Refund, EMD Operations এবং IATA BSP-এর মতো Advanced Operations।
            </p>

            <p>
              কারণ Professional Ticketing Expert হতে হলে প্রতিটি ধাপেই প্রয়োজন সমান দক্ষতা।এই Combo আপনাকে Ticketing-এর প্রতিটি ধাপে আরও দক্ষ ও আত্মবিশ্বাসী করে তুলবে।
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
              <strong>৳২৬,০০০</strong>
              <del>৳৩০,০০০</del>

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
              src="/images/air-master.jpeg"
              alt="Air Ticketing and Airline Reservation course preview"
              fill
              priority
              sizes="(max-width: 900px) 100vw, 440px"
              className="course-hero__video-image"
            />
          </div>

          <div className="course-hero__card-price">
            <div className="course-hero__card-price-main">
              <strong>৳২৬,০০০</strong>
              <del>৳৩০,০০০</del>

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
