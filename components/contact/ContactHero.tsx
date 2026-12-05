
"use client";

import { FormEvent } from "react";

export default function ContactHero() {
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    // পরে এখানে API / email submission যুক্ত করতে পারবেন
    console.log("Contact form submitted");
  };

  return (
    <section className="contact-hero">
      <div className="contact-hero__container">

        {/* ==============================
            HEADING
        ============================== */}

        <div className="contact-hero__heading">
          <h1>CONTACT US</h1>

          <p>
            Course Details, Admission কিংবা Career Guidance যেকোনো প্রশ্নে আমাদের টিম আছে আপনার পাশে। নিচের ফ্রমটি পূরণ করুন অথবা সরাসরি আমাদের অফিস ভিজিট করুন।
          </p>
        </div>


        {/* ==============================
            CONTACT INFORMATION
        ============================== */}

        <div className="contact-hero__info-grid">

          {/* EMAIL - CLICK TO OPEN MAIL APP */}

          <a
            
href="https://mail.google.com/mail/?view=cm&fs=1&to=academy.skyhub%40gmail.com"
target="_blank"
rel="noopener noreferrer"

            className="contact-hero__info-card"
            aria-label="Send Email to SkyHub Aviation Academy"
            style={{ color: "inherit", textDecoration: "none" }}
          >
            <div className="contact-hero__info-icon">
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M4 6h16v12H4z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />

                <path
                  d="m4 7 8 6 8-6"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <div className="contact-hero__info-content">
              <span>Email</span>

              <p>
                academy.skyhub@gmail.com
              </p>
            </div>
          </a>


          {/* LOCATION - CLICK TO OPEN GOOGLE MAPS */}

          <a
            href="https://www.google.com/maps/search/?api=1&query=SkyHub%20Aviation%20Academy%2C%20Motijheel%2C%20Dhaka"
            target="_blank"
            rel="noopener noreferrer"
            className="contact-hero__info-card"
            aria-label="View Our Academy Location on Google Maps"
            style={{ color: "inherit", textDecoration: "none" }}
          >
            <div className="contact-hero__info-icon">
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />

                <circle
                  cx="12"
                  cy="10"
                  r="2.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
              </svg>
            </div>

            <div className="contact-hero__info-content">
              <span>Visit Our Academy</span>

              <p>
                H.I Rezia Complex, Plot #18, Sadek Hossain Khoka Road, Motijheel C/A, Dhaka-1000
              </p>
            </div>
          </a>


          {/* PHONE - CLICK TO CALL */}

          <a
            href="tel:+8801978737737"
            className="contact-hero__info-card"
            aria-label="Call SkyHub Aviation Academy"
            style={{ color: "inherit", textDecoration: "none" }}
          >
            <div className="contact-hero__info-icon">
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M22 16.92v3a2 2 0 0 1-2.18 2A19.79 19.79 0 0 1 3.09 5.18 2 2 0 0 1 5.08 3h3a2 2 0 0 1 2 1.72c.12.96.35 1.91.68 2.81a2 2 0 0 1-.45 2.11L9.09 10.91a16 16 0 0 0 4 4l1.27-1.22a2 2 0 0 1 2.11-.45c.9.33 1.85.56 2.81.68 2 2 0 0 1 1.72 2z"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>

            <div className="contact-hero__info-content">
              <span>Phone</span>

              <p>
                +880 1978-737737
              </p>
            </div>
          </a>

        </div>


        {/* ==============================
            CONTACT FORM
        ============================== */}

        <div className="contact-hero__form-card">

          <form onSubmit={handleSubmit}>

            {/* NAME + EMAIL */}

            <div className="contact-hero__form-grid">

              <div className="contact-hero__field">
                <label htmlFor="contact-name">
                  নাম <span>*</span>
                </label>

                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  placeholder="আপনার নাম"
                  required
                />
              </div>


              <div className="contact-hero__field">
                <label htmlFor="contact-email">
                  ইমেইল <span>*</span>
                </label>

                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  placeholder="আপনার ইমেইল"
                  required
                />
              </div>


              {/* PHONE + SUBJECT */}

              <div className="contact-hero__field">
                <label htmlFor="contact-phone">
                  ফোন নম্বর <span>*</span>
                </label>

                <input
                  id="contact-phone"
                  name="phone"
                  type="tel"
                  placeholder="আপনার ফোন নম্বর"
                  required
                />
              </div>


              <div className="contact-hero__field">
                <label htmlFor="contact-subject">
                  বিষয় <span>*</span>
                </label>

                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  placeholder="মেসেজের বিষয়"
                  required
                />
              </div>

            </div>


            {/* MESSAGE */}

            <div className="contact-hero__field contact-hero__field--message">
              <label htmlFor="contact-message">
                মেসেজ <span>*</span>
              </label>

              <textarea
                id="contact-message"
                name="message"
                placeholder="আপনার মেসেজ লিখুন..."
                rows={5}
                required
              />
            </div>


            {/* PRIVACY NOTICE */}

            <div className="contact-hero__notice">
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <rect
                  x="5"
                  y="10"
                  width="14"
                  height="10"
                  rx="2"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />

                <path
                  d="M8 10V7a4 4 0 0 1 8 0v3"
                  stroke="currentColor"
                  strokeWidth="1.5"
                />
              </svg>

              <span>
                নিরাপত্তার জন্য নিচের তথ্যগুলো সঠিকভাবে পূরণ করুন।
              </span>
            </div>


            {/* SUBMIT */}

            <button
              type="submit"
              className="contact-hero__submit"
            >
              <span>মেসেজ পাঠান</span>

              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M22 2 11 13"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />

                <path
                  d="m22 2-7 20-4-9-9-4 20-7Z"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>

          </form>
        </div>

      </div>
    </section>
  );
}
