
"use client";

import { useEffect, useRef, useState } from "react";

const testimonials = [
  {
    id: 1,
    name: "Ibrahim Kholil",
    role: "Reservation officer at NZ Trip",
    image: "/images/testimonials/test-7.jpeg",
    quote:
      "স্কাইহাব এভিয়েশন একাডেমিতে কোর্স শুরু করার আগে কখনো ভাবিনি যে, একটি শিক্ষা প্রতিষ্ঠান এত আন্তরিকতা ও দায়িত্বশীলতার সঙ্গে শিক্ষার্থীদের গাইড করতে পারে। এখানে শুধু একটি কোর্স শেষ করা নয়, বরং বাস্তব কর্মজীবনে সফল হওয়ার জন্য সকল ধরনের গাইডলাইন প্রদান করে।",
  },
  {
    id: 3,
    name: "Hasibur R. Bhuyan",
    role: "Reservation officer in Travel House",
    image: "/images/testimonials/test-2.jpeg",
    quote:
      "একসঙ্গে তিনটি GDS লাইভ প্র্যাকটিস করতে পারাটা আমার শেখার আত্মবিশ্বাস অনেক গুন বাড়িয়ে দিয়েছে। মজার বিষয় হলো সপ্তাহে ছয় দিন সকাল ১১ টা থেকে বিকাল ৫ টা পর্যন্ত লাইভ GDS প্রাকটিসের সুযোগ ছিল রিজার্ভেশন অফিসারদের তত্ত্বাবধানে।",
  },
  {
    id: 4,
    name: "Md Maheraj Hasan",
    role: "",
    image: "/images/testimonials/test-3.jpeg",
    quote:
      "আমি বিশেষভাবে কৃতজ্ঞতা প্রকাশ করছি আমাদের শ্রদ্ধেয় মেন্টর ও ইন্সট্রাক্টরদের প্রতি। বিশেষ করে— হারুন স্যার (Harun Sir), নাঈম স্যার (Naim Sir), নাহিন স্যার (Nahin Sir) এবং অমিত স্যার (Amit Sir)কে। আপনাদের আন্তরিকতা, নিখুঁত দিকনির্দেশনা এবং পেশাদারিত্ব সত্যিই প্রশংসনীয়।",
  },
  {
    id: 7,
    name: "Md Yousuf Saif",
    role: "",
    image: "/images/testimonials/test-4.jpeg",
    quote:
      "কোর্স করার পর আমার নিজের প্রতি Confidence অনেক বেড়েছে। আগে যেসব বিষয় কঠিন মনে হতো, এখন সেগুলো নিয়ে কাজ করার সাহস পাই। বিশেষ করে GDS নিয়ে Practical Knowledge অর্জন করাটা আমার জন্য সবচেয়ে বড় পাওয়া।",
  },
  {
    id: 5,
    name: "Shahadat Hossain",
    role: "",
    image: "/images/testimonials/test-5.jpeg",
    quote:
      "Skyhub Aviation Academy-এর সবচেয়ে উল্লেখযোগ্য দিক হলো, এখানে জটিল বিষয়গুলোকে খুব সহজ, এবং ধারাবাহিকভাবে শেখানো হয়। এখানকার প্রতিটি শিক্ষকই ( হারুন স্যার, নাইম স্যার, নাহিন স্যার , সাইফুল স্যার ) GDS-এর অভিজ্ঞ Mentor। তাঁদের শেখানোর অভিজ্ঞতা এককথায় ইমপ্রেসিভ।",
  },
  {
    id: 6,
    name: "Johirul Islam",
    role: "Owner- SkyBlue Tours & Travels",
    image: "/images/testimonials/test-6.jpeg",
    quote:
      "আমি এখানে Air Ticket Booking & Reservation কোর্স সম্পন্ন করেছি। শুরু থেকেই বুঝতে পেরেছি, তাদের লক্ষ্য শুধু কোর্স শেষ করানো নয়; বরং একজন শিক্ষার্থীকে বাস্তব কাজের জন্য প্রস্তুত করে তোলা। প্রতিটি ক্লাস ছিল যত্নশীল, ব্যবহারিক এবং আত্মবিশ্বাস বাড়ানোর মতো।",
  },
  {
    id: 2,
    name: "Mehrab Hosen Sozib",
    role: "Visa Officer at Adnex Tours & Travels",
    image: "/images/testimonials/test-a.jpeg",
    quote:
      "আমার কাছে SkyHub Aviation Academy সবার সেরা মনে হওয়ার কারণ হলো—তারা শুধু কোর্স শেষ করিয়ে দায়িত্ব শেষ করে না; বরং শিক্ষার্থীদের সমস্যা সমাধান, প্র্যাকটিক্যাল গাইডলাইন এবং ক্যারিয়ার উন্নয়নের জন্য সবসময় পাশে থাকে।",
  },
];

const AUTO_SLIDE_DELAY = 5000;
const SWIPE_THRESHOLD = 50;
const TOTAL_DOTS = 5;

export default function TraineeTestimonials() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isInteracting, setIsInteracting] = useState(false);

  const touchStartX = useRef<number | null>(null);
  const mouseStartX = useRef<number | null>(null);
  const isDragging = useRef(false);

  // ========================================
  // AUTO SLIDE - EVERY 5 SECONDS
  // ========================================

  useEffect(() => {
    if (isInteracting) return;

    const interval = window.setInterval(() => {
      if (document.hidden) return;

      setActiveIndex(
        (current) => (current + 1) % testimonials.length
      );
    }, AUTO_SLIDE_DELAY);

    return () => window.clearInterval(interval);
  }, [isInteracting]);

  // ========================================
  // PREVIOUS / NEXT
  // ========================================

  const previous = () => {
    setActiveIndex((current) =>
      current === 0
        ? testimonials.length - 1
        : current - 1
    );
  };

  const next = () => {
    setActiveIndex(
      (current) => (current + 1) % testimonials.length
    );
  };

  // ========================================
  // TOUCH SWIPE FOR MOBILE
  // ========================================

  const handleTouchStart = (
    event: React.TouchEvent<HTMLDivElement>
  ) => {
    touchStartX.current = event.touches[0].clientX;
    setIsInteracting(true);
  };

  const handleTouchEnd = (
    event: React.TouchEvent<HTMLDivElement>
  ) => {
    if (touchStartX.current === null) {
      setIsInteracting(false);
      return;
    }

    const difference =
      touchStartX.current - event.changedTouches[0].clientX;

    if (difference > SWIPE_THRESHOLD) {
      next();
    } else if (difference < -SWIPE_THRESHOLD) {
      previous();
    }

    touchStartX.current = null;
    setIsInteracting(false);
  };

  const handleTouchCancel = () => {
    touchStartX.current = null;
    setIsInteracting(false);
  };

  // ========================================
  // MOUSE DRAG FOR DESKTOP
  // ========================================

  const handleMouseDown = (
    event: React.MouseEvent<HTMLDivElement>
  ) => {
    if (event.button !== 0) return;

    mouseStartX.current = event.clientX;
    isDragging.current = true;
    setIsInteracting(true);
  };

  const handleMouseUp = (
    event: React.MouseEvent<HTMLDivElement>
  ) => {
    if (!isDragging.current || mouseStartX.current === null) {
      return;
    }

    const difference =
      mouseStartX.current - event.clientX;

    if (difference > SWIPE_THRESHOLD) {
      next();
    } else if (difference < -SWIPE_THRESHOLD) {
      previous();
    }

    mouseStartX.current = null;
    isDragging.current = false;
    setIsInteracting(false);
  };

  const handleMouseLeave = () => {
    mouseStartX.current = null;
    isDragging.current = false;
    setIsInteracting(false);
  };

  // ========================================
  // VISIBLE TESTIMONIALS - 4 CARDS
  // ========================================

  const visibleTestimonials = [-1, 0, 1, 2].map(
    (offset) => {
      const index =
        (activeIndex + offset + testimonials.length) %
        testimonials.length;

      return {
        ...testimonials[index],
        position: offset,
      };
    }
  );

  // ========================================
  // PAGINATION DOTS
  // ========================================

  const activeDot = Math.min(
    TOTAL_DOTS - 1,
    Math.round(
      (activeIndex / (testimonials.length - 1)) *
        (TOTAL_DOTS - 1)
    )
  );

  const goToDot = (dotIndex: number) => {
    const testimonialIndex = Math.round(
      (dotIndex / (TOTAL_DOTS - 1)) *
        (testimonials.length - 1)
    );

    setActiveIndex(testimonialIndex);
  };

  return (
    <section
      className="trainee-testimonials"
      id="testimonials"
    >
      <div
        className="trainee-testimonials__pattern"
        aria-hidden="true"
      />

      <div className="trainee-testimonials__container">

        {/* SECTION HEADING */}

        <div className="trainee-testimonials__heading">
          <h2>Trainee Testimonials</h2>
          <span />
        </div>

        {/* AUTO SLIDING + MANUAL DRAG / SWIPE */}

        <div
          className="trainee-testimonials__track"
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onTouchCancel={handleTouchCancel}
          onMouseDown={handleMouseDown}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseLeave}
          onDragStart={(event) => event.preventDefault()}
          style={{
            cursor: "grab",
            userSelect: "none",
            touchAction: "pan-y",
          }}
        >
          {visibleTestimonials.map((item) => (
            <article
              className={`testimonial-card testimonial-card--position-${item.position}`}
              key={item.id}
            >
              {/* Student Image */}

              <div className="testimonial-card__photo">
                <img
                  src={item.image}
                  alt={`${item.name} testimonial`}
                  draggable={false}
                />
              </div>

              {/* White Testimonial Message */}

              <div className="testimonial-card__content">
                <p className="testimonial-card__quote">
                  “{item.quote}”
                </p>
              </div>

              {/* Student Name + Position */}

              <div className="testimonial-card__student">
                <h3>{item.name}</h3>
                <span>{item.role}</span>
              </div>
            </article>
          ))}
        </div>

        {/* PAGINATION DOTS */}

        <div
          className="trainee-testimonials__pagination"
          aria-label="Trainee testimonials pagination"
        >
          {Array.from(
            { length: TOTAL_DOTS },
            (_, index) => (
              <button
                type="button"
                key={index}
                className={`trainee-testimonials__dot ${
                  activeDot === index
                    ? "trainee-testimonials__dot--active"
                    : ""
                }`}
                aria-label={`Go to testimonial group ${
                  index + 1
                }`}
                aria-current={
                  activeDot === index
                    ? "step"
                    : undefined
                }
                onClick={() => goToDot(index)}
              />
            )
          )}
        </div>
      </div>
    </section>
  );
}
