
"use client";

import Link from "next/link";
import { useState, type FormEvent, type CSSProperties } from "react";

interface SiteFooterProps {
  backgroundImage?: string;
}

const quickLinks = [
  { label: "Home", href: "/" },
  { label: "About Us", href: "/about" },
  { label: "Our Courses", href: "/courses/explore" },
  //{ label: "Why SkyHub", href: "/why-skyhub" },
  //{ label: "Success Stories", href: "/success-stories" },
  //{ label: "Gallery", href: "/gallery" },
  { label: "Contact Us", href: "/contact" },
];

const courses = [
  {
    label: "Air Ticketing & Airline Reservation",
    href: "/courses/air-ticketing",
  },
  {
    label: "Global Visa Processing",
    href: "/courses/global-visa-processing",
  },
  {
    label: "NDC Reservation",
    href: "/courses/ndc-reservation",
  },
  {
    label: "Travel Agency Accounts",
    href: "/courses/travel-accounting",
  },
  {
    label: "GDS Mastery Pro",
    href: "/courses/gds-mastery-pro",
  },
];


const socialLinks = [
  {
    label: "Facebook",
    href: "https://www.facebook.com/skyhub.academy",
    icon: "f",
  },
  {
    label: "YouTube",
    href: "https://www.youtube.com/@skyhubaviationacademy",
    icon: "▶",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/company/sky-hub-aviation/",
    icon: "in",
  },
  {
    label: "Instagram",
    href: "https://www.instagram.com/skyhub.aviation",
    icon: "◎",
  },
];


export default function SiteFooter({
  backgroundImage = "/images/skyhub-complete-bg.png",
}: SiteFooterProps) {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  const wrapperStyle = {
    "--site-footer-image": `url("${backgroundImage}")`,
  } as CSSProperties;

  function handleSubscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!email.trim()) return;

    setMessage(
      "ধন্যবাদ! Newsletter subscription চালু করতে backend integration প্রয়োজন।"
    );
  }

  return (
    <div className="site-footer-wrapper" style={wrapperStyle}>
      {/* HERO BANNER */}
      <section
        className="site-footer-hero"
        aria-labelledby="site-footer-hero-title"
      >
        <div className="site-footer-hero__content">
          <p className="site-footer-hero__eyebrow">
            EVERY NEW SKILL OPENS A NEW DOOR
          </p>

          <span className="site-footer-hero__accent" />

          <h1 id="site-footer-hero-title">
            Learn with SkyHub
            <br />
            <span>Grow with Confidence</span>
          </h1>

          <p className="site-footer-hero__description">
            Explore real industry workflows, practice with live systems and
            build the confidence to work in the travel and aviation industry.
          </p>

          <div className="site-footer-hero__actions">
            <Link
              href="/courses/explore"
              className="site-footer-hero__button site-footer-hero__button--primary"
            >
              Explore Courses
              <span aria-hidden="true">→</span>
            </Link>

            
<a
  href="https://wa.me/8801978737737"
  target="_blank"
  rel="noopener noreferrer"
  className="site-footer-hero__button site-footer-hero__button--secondary"
  style={{ textDecoration: "none" }}
>
  <span aria-hidden="true">☏</span>
  Talk to a Counselor
</a>

          </div>
        </div>
      </section>

      {/* SITE FOOTER */}
      <footer className="site-footer">
        <div className="site-footer__main">
          <div className="site-footer__container">
            {/* BRAND */}
            <div className="site-footer__brand">
              <p className="site-footer__eyebrow">
                MASTER THE SKILLS
                <br />
                EXPLORE THE POSSIBILITIES
              </p>

              <span className="site-footer__accent" />

              <p className="site-footer__description">
                Get hands-on training and practical industry knowledge to
                shape your professional future.
              </p>

              <div className="site-footer__socials">
                {socialLinks.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="site-footer__social"
                  >
                    {social.icon}
                  </a>
                ))}
              </div>
            </div>

            {/* QUICK LINKS */}
            <nav className="site-footer__column" aria-label="Quick links">
              <h3>Quick Links</h3>
              <span className="site-footer__accent" />

              <ul>
                {quickLinks.map((link) => (
                  <li key={link.label}>
                    <Link href={link.href}>{link.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* COURSES */}
            <nav
              className="site-footer__column site-footer__courses"
              aria-label="Our courses"
            >
              <h3>Our Courses</h3>
              <span className="site-footer__accent" />

              <ul>
                {courses.map((course) => (
                  <li key={course.label}>
                    <Link href={course.href}>{course.label}</Link>
                  </li>
                ))}
              </ul>
            </nav>

            {/* CONTACT */}
            <div className="site-footer__column site-footer__contact">
              <h3>Contact Us</h3>
              <span className="site-footer__accent" />

              <div className="site-footer__contact-item">
                <span
                  className="site-footer__contact-icon"
                  aria-hidden="true"
                >
                  <svg viewBox="0 0 24 24" fill="none">
                    <path
                      d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"
                      stroke="currentColor"
                      strokeWidth="1.7"
                    />
                    <circle
                      cx="12"
                      cy="10"
                      r="2.5"
                      stroke="currentColor"
                      strokeWidth="1.7"
                    />
                  </svg>
                </span>

                <p>
                  𝗛.𝗜 𝗥𝗲𝘇𝗶𝗮 𝗖𝗼𝗺𝗽𝗹𝗲𝘅 (2nd Floor),
                  <br />
                  House: #18, Road: #01, Sadek Hossain Khoka Road, Motijheel
                  C/A, Dhaka-1000
                </p>
              </div>

              <a
                className="site-footer__contact-item"
                href="tel:+8801978737737"
              >
                <span
                  className="site-footer__contact-icon"
                  aria-hidden="true"
                >
                  <svg viewBox="0 0 24 24" fill="none">
                    <path
                      d="M7 3h3l2 5-2.2 1.8a15 15 0 0 0 4.4 4.4L16 12l5 2v3c0 1.1-.9 2-2 2C10.7 19 5 13.3 5 6c0-1.7.9-3 2-3Z"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>

                <span>+880 1978-737737</span>
              </a>

              <a
                className="site-footer__contact-item"
                href="mailto:academy.skyhub@gmail.com"
              >
                <span
                  className="site-footer__contact-icon"
                  aria-hidden="true"
                >
                  <svg viewBox="0 0 24 24" fill="none">
                    <rect
                      x="3"
                      y="5"
                      width="18"
                      height="14"
                      rx="2"
                      stroke="currentColor"
                      strokeWidth="1.7"
                    />
                    <path
                      d="m4 7 8 6 8-6"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinejoin="round"
                    />
                  </svg>
                </span>

                <span>academy.skyhub@gmail.com</span>
              </a>

              <div className="site-footer__contact-item">
                <span
                  className="site-footer__contact-icon"
                  aria-hidden="true"
                >
                  <svg viewBox="0 0 24 24" fill="none">
                    <circle
                      cx="12"
                      cy="12"
                      r="9"
                      stroke="currentColor"
                      strokeWidth="1.7"
                    />
                    <path
                      d="M12 7v5l3 2"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>

                <p>
                  Saturday – Thursday
                  <br />
                  10:00 AM – 08:00 PM
                </p>
              </div>

              <div className="site-footer__contact-item">
                <span
                  className="site-footer__contact-icon"
                  aria-hidden="true"
                >
                  <svg viewBox="0 0 24 24" fill="none">
                    <rect
                      x="4"
                      y="6"
                      width="16"
                      height="15"
                      rx="2"
                      stroke="currentColor"
                      strokeWidth="1.7"
                    />
                    <path
                      d="M8 3v6M16 3v6M4 11h16"
                      stroke="currentColor"
                      strokeWidth="1.7"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>

                <p>Friday: 10:00 AM – 06:00 PM</p>
              </div>
            </div>

            {/* NEWSLETTER */}
            <div className="site-footer__newsletter">
              <div className="site-footer__newsletter-heading">
                <span aria-hidden="true">✉</span>
                <h3>Stay Updated</h3>
              </div>

              <p>
                Get course updates, new batches and travel industry insights.
              </p>

              <form
                className="site-footer__newsletter-form"
                onSubmit={handleSubscribe}
              >
                <label
                  className="site-footer__sr-only"
                  htmlFor="site-footer-email"
                >
                  Your email address
                </label>

                <input
                  id="site-footer-email"
                  type="email"
                  placeholder="Your email address"
                  value={email}
                  onChange={(event) => {
                    setEmail(event.target.value);
                    setMessage("");
                  }}
                  required
                />

                <button type="submit" aria-label="Subscribe">
                  →
                </button>
              </form>

              {message && (
                <p
                  className="site-footer__newsletter-message"
                  role="status"
                >
                  {message}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* BOTTOM BAR */}
        <div className="site-footer__bottom">
          <div className="site-footer__bottom-inner">
            <p>
              © {new Date().getFullYear()} SkyHub Aviation Academy. All Rights
              Reserved.
            </p>

            <nav aria-label="Legal links">
              <Link href="/privacy-policy">Privacy Policy</Link>
              <span aria-hidden="true">|</span>
              <Link href="/terms-and-conditions">
                Terms &amp; Conditions
              </Link>
              <span aria-hidden="true">|</span>
              <Link href="/refund-policy">Refund Policy</Link>
              <span aria-hidden="true">|</span>
              <Link href="/sitemap">Sitemap</Link>
            </nav>
          </div>
        </div>

        {/* FOOTER SIGNATURE */}
        <div
          className="site-footer__signature"
          aria-label="More than training, a brighter tomorrow"
        >
          <span aria-hidden="true">✈</span>

          <p>
            More Than Training
            <br />
            A Brighter Tomorrow
          </p>
        </div>
      </footer>
    </div>
  );
}
