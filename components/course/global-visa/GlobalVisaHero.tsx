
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

// Batch Start: 7 December 2026, 10:00 AM (Bangladesh Time)
const BATCH_START_DATE = new Date("2026-12-07T10:00:00+06:00");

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

const courseFeatures = [
  "45+ Countries Tourist Visa Processing",
  "Hajj, Umrah & Medical Visa Processing",
  "Real Case Studies & Practical Applications",
  "50+ Paid Tools & Professional Document Formats",
];

export default function GlobalVisaHero() {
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
            <span className="course-hero__badge">
              🎓 Batch - 13
            </span>

            <span className="course-hero__status">
              ◉ ভর্তি চলছে
            </span>

            <span className="course-hero__rating">
              <span>★</span> 4.8 <small>(90 reviews)</small>
            </span>
          </div>

          <h1 className="course-hero__title">
            Global Visa Processing
          </h1>

          <div className="course-hero__descriptions">
            <p>
              আপনি যদি Global Visa Processing-এ দক্ষতা অর্জন করে Travel & Visa Consultancy Industry-তে নিজের অবস্থান তৈরি করতে চান, তাহলে এই কোর্সটি আপনার জন্য।
            </p>

            <p>
              এখানে পাবেন Tourist Visa সাথে Hajj & Umrah Visa and Medical Visa Processing সম্পর্কে হাতে-কলমে প্রশিক্ষণ। এখানে শুধু ভিসা প্রসেসিংয়ের নিয়মই শেখানো হবে না-
            </p>

            <p>
              বরং ৪৫+ দেশের ভিসা প্রসেসিং, প্রফেশনাল ডকুমেন্ট প্রিপারেশন এবং রিয়েল কেস স্টাডির মাধ্যমে বাস্তব কাজ সম্পর্কে ধারণা ও প্রয়োজনীয় দক্ষতা অর্জনের সুযোগ পাবেন।
            </p>
          </div>

          <div className="course-hero__action">
            
<Link href="/admission" className="course-hero__enroll">
  ব্যাচ ভর্তি নিন <span>›</span>
</Link>


            <div className="course-hero__price">
              <div className="course-hero__price-main">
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
          </div>
        </div>

        <aside className="course-hero__card">

          {/* STATIC COURSE IMAGE - NO VIDEO */}

          <div className="course-hero__video">
            <Image
              src="/images/global-visa-processing.webp"
              alt="Global Visa Processing course preview"
              fill
              priority
              sizes="(max-width: 900px) 100vw, 440px"
              className="course-hero__video-image"
            />
          </div>

        

          <div className="course-hero__card-price">
            <div className="course-hero__card-price-main">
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
              <strong>Abdur Rahman Patwary</strong>
            </div>
          </div>

          <div className="course-hero__info-item">
            <div className="course-hero__info-icon">▥</div>

            <div className="course-hero__info-text">
              <span>COURSE LEVEL</span>
              <strong>Advance</strong>
            </div>
          </div>

          <div className="course-hero__info-item">
            <div className="course-hero__info-icon">◷</div>

            <div className="course-hero__info-text">
              <span>DURATION</span>
              <strong>২ মাস</strong>
            </div>
          </div>

          <div className="course-hero__info-item">
            <div className="course-hero__info-icon">♙</div>

            <div className="course-hero__info-text">
              <span>STUDENTS</span>
              <strong>৩৫০+</strong>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
