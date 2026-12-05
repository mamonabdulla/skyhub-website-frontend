
"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";

const faqItems = [
  {
    question: "কোর্স ফি পেমেন্ট করার সিস্টেম কি?",
    answer:
      "আপনি চাইলে কোর্স ফি এককালীন পরিশোধ করে ভর্তি হতে পারবেন। এছাড়া পেমেন্টের ক্ষেত্রে আমাদের একটি সহজ ব্যবস্থা রয়েছে এডমিশনের সময় হাফ ফি পেমেন্ট করতে হবে এবং বাকি হাফ ক্লাস শুরুর আগে অথবা ক্লাস শুরুর দিন পরিশোধ করতে হবে। কোর্সের শুরুতেই শিক্ষার্থীদের প্রয়োজনীয় ম্যানুয়াল বুক ও অন্যান্য স্টাডি ম্যাটেরিয়াল দেওয়া হয়। যেহেতু এগুলো কোর্সের অংশ এবং সিস্টেমে সম্পূর্ণ পেমেন্ট ক্লিয়ার হওয়ার পরই বুক ইস্যু করা হয়, তাই এর বেশি সময় নিয়ে পেমেন্ট করার সুযোগ রাখা সম্ভব হয় না।",
  },
  {
    question: "কোর্স শেষে কতদিন পর্যন্ত  Practice Access পাব?",
    answer:
      "কোর্স সম্পন্নের পর শিক্ষার্থীরা Lifetime Practice Access পাবেন। এর মাধ্যমে নিজেদের শেখা বিষয়গুলো নিয়মিত অনুশীলন এবং দক্ষতা আরও উন্নত করার সুযোগ থাকবে।",
  },
  {
    question: "কোর্সে ভর্তি হওয়ার পর Refund Policy কী?",
    answer:
      "কোর্সে ভর্তি ও পেমেন্ট সম্পন্নের পর Refund-এর বিষয়টি SkyHub Aviation Academy-এর নির্ধারিত Refund Policy অনুযায়ী বিবেচিত হবে। ভর্তির আগে বিস্তারিত শর্তাবলি জেনে নেওয়ার পরামর্শ দেওয়া হচ্ছে।",
  },
  {
    question: "কোর্স সম্পন্ন করলে কি সার্টিফিকেট দেওয়া হয়?",
    answer:
      "হ্যাঁ, কোর্স সফলভাবে সম্পন্ন করার পর শিক্ষার্থীদের SkyHub Aviation Academy-এর Academic Certificate প্রদান করা হয়। পাশাপাশি Government Certificate অর্জনের জন্য SkyHub Aviation Academy-এর নিজস্ব ভেন্যুতে নির্ধারিত ফি দিয়ে Skill Assessment Exam-এ অংশগ্রহণের সুযোগ রয়েছে।",
  },
  {
    question: " লাইভ ক্লাসের Recording কি পরবর্তীতে পাওয়া যাবে?",
    answer:
      "SkyHub-এর সকল কোর্স সরাসরি Offline Classroom-এ পরিচালিত হয়। তাই ক্লাসের কোনো Recorded Video তৈরি বা সরবরাহ করা হয় না। শিক্ষার্থীরা সরাসরি ক্লাসে অংশগ্রহণের মাধ্যমে Practical Learning-এর সুযোগ পান।",
  },
  {
    question: "কোর্স চলাকালীন ও কোর্স শেষে কীভাবে Support পাব?",
    answer:
      "SkyHub Aviation Academy শিক্ষার্থীদের জন্য Course-related Guidance, Practical Learning Support, Career Guideline, Job Placement Support এবং Business Support প্রদান করে থাকে। শিক্ষার্থীর প্রয়োজন ও লক্ষ্য অনুযায়ী সংশ্লিষ্ট টিম থেকে প্রয়োজনীয় সহযোগিতা দেওয়া হয়।",
  },
  {
    question: "কোর্সে ভর্তি হওয়ার সিস্টেম কি?",
    answer:
      "সরাসরি একাডেমিতে এসে আমাদের এনভায়রনমেন্ট এবং ফ্যাসিলিটিজ দেখে বিবেচনা করে ভর্তি হতে পারেন।  আবার চাইলে অনলাইনে বিকাশ অথবা ব্যাংক ট্রান্সফারের মাধ্যমে পেমেন্ট করে আপনি সীটটি কনফার্ম করতে পারবেন.",
  },
];

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [isVisible, setIsVisible] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const section = sectionRef.current;

    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(section);
        }
      },
      {
        threshold: 0.12,
      }
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={sectionRef}
      className={`faq-section ${isVisible ? "is-visible" : ""}`}
      aria-labelledby="faq-heading"
    >
      <div className="faq-section__container">
        {/* HEADING */}

        <header className="faq-section__heading">
          <span className="faq-section__badge">
            <span aria-hidden="true">♧</span> FAQ
          </span>

          <h2 id="faq-heading">প্রায়শই জিজ্ঞাসিত প্রশ্ন</h2>

          <p>আপনার মনের প্রশ্নগুলোর উত্তর এক জায়গায়</p>
        </header>

        {/* ACCORDION */}

        <div className="faq-section__accordion">
          {faqItems.map((item, index) => {
            const isOpen = openIndex === index;
            const answerId = `faq-answer-${index}`;

            return (
              <div
                className={`faq-section__item ${
                  isOpen ? "is-open" : ""
                }`}
                key={item.question}
                style={
                  {
                    "--faq-item-index": index,
                  } as React.CSSProperties
                }
              >
                <button
                  type="button"
                  className="faq-section__question"
                  aria-expanded={isOpen}
                  aria-controls={answerId}
                  onClick={() =>
                    setOpenIndex(isOpen ? null : index)
                  }
                >
                  <span>{item.question}</span>

                  <svg
                    className={`faq-section__chevron ${
                      isOpen ? "is-open" : ""
                    }`}
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="m6 9 6 6 6-6"
                      stroke="currentColor"
                      strokeWidth="1.8"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>

                {/* Animated answer */}

                <div
                  id={answerId}
                  className={`faq-section__answer ${
                    isOpen ? "is-open" : ""
                  }`}
                  aria-hidden={!isOpen}
                  inert={!isOpen}
                >
                  <div className="faq-section__answer-inner">
                    <p>{item.answer}</p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* CONTACT */}

        <p className="faq-section__contact">
          আরো প্রশ্ন?{" "}
          <Link href="/contact">Contact Us</Link>
        </p>
      </div>
    </section>
  );
}
