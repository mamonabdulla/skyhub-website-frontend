
"use client";

import { useRouter } from "next/navigation";

interface JourneyCTAProps {
  admissionHref?: string;
  counselorHref?: string;
}

export default function JourneyCTA({
  admissionHref = "/admission",
  counselorHref = "https://wa.me/8801978737737",
}: JourneyCTAProps) {
  const router = useRouter();

  return (
    <section className="journey-cta">
      <div className="journey-cta__content">
        <div className="journey-cta__text">
          <h2>Ready to Start Your Journey with SkyHub?</h2>
          <p>
            আপনার শেখার গল্পটা এবার এগিয়ে যাক Practical স্কিল ও নতুন সম্ভাবনার দিকে।
          </p>
        </div>

        <div className="journey-cta__actions">
          {/* ADMISSION BUTTON */}

          <button
            type="button"
            className="journey-cta__button journey-cta__button--admission"
            onClick={() => router.push(admissionHref)}
          >
            <span>
              এখনই
              <br />
              ভর্তি হন
            </span>
            <span
              className="journey-cta__arrow"
              aria-hidden="true"
            >
              →
            </span>
          </button>

          {/* WHATSAPP COUNSELOR BUTTON */}

          <a
            href={counselorHref}
            target="_blank"
            rel="noopener noreferrer"
            className="journey-cta__button journey-cta__button--counselor"
          >
            <span>
              কাউন্সেলরের
              <br />
              সাথে কথা বলুন
            </span>
            <span
              className="journey-cta__arrow"
              aria-hidden="true"
            >
              →
            </span>
          </a>
        </div>
      </div>
    </section>
  );
}
