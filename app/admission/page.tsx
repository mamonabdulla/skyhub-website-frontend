
"use client";

import Link from "next/link";
import Image from "next/image";
import { useState } from "react";

type Course = {
  id: string;
  name: string;
  shortName: string;
  description: string;
  icon: string;
};

type Schedule = {
  id: string;
  name: string;
  time: string;
};

const individualCourses: Course[] = [
  {
    id: "air-ticketing",
    name: "Air Ticketing & Airline Reservation",
    shortName: "Air Ticketing & Reservation",
    description: "Live GDS practice, booking & fares",
    icon: "plane",
  },
  {
    id: "visa",
    name: "Global Visa Processing",
    shortName: "Global Visa Processing",
    description: "Visa application workflows & tools",
    icon: "globe",
  },
  {
    id: "gds",
    name: "GDS Mastery Pro",
    shortName: "GDS Mastery Pro",
    description: "Advanced refunds, reissue & EMD",
    icon: "settings",
  },
  {
    id: "ndc",
    name: "NDC Reservation",
    shortName: "NDC Reservation",
    description: "Airline portals & modern distribution",
    icon: "grid",
  },
  {
    id: "accounts",
    name: "Travel Agency Accounts Management",
    shortName: "Travel Agency Accounts",
    description: "BSP, reconciliation & travel finance",
    icon: "calculator",
  },
];



const careerCombos: Course[] = [
  {
    id: "ticket-visa",
    name: "Job Ready Combo",
    shortName: "Job Ready Combo",
    description: "Air Ticketing + Global Visa",
    icon: "briefcase",
  },
  {
    id: "ticket-ndc",
    name: "Air Ticketing Master",
    shortName: "Air Ticketing Master",
    description: "Advanced airline reservation skills",
    icon: "target",
  },
  {
    id: "ticket-accounts",
    name: "Travel Industry Master",
    shortName: "Travel Industry Master",
    description: "Ticketing + Visa + GDS mastery pro",
    icon: "sparkles",
  },
];


const schedules: Schedule[] = [
  {
    id: "evening",
    name: "Weekday evening",
    time: "Typically 6:00–8:00 PM",
  },
  {
    id: "friday-morning",
    name: "Friday morning",
    time: "Typically 10:00 AM–1:00 PM",
  },
  {
    id: "friday-afternoon",
    name: "Friday afternoon",
    time: "Typically 3:00–6:00 PM",
  },
  {
    id: "help",
    name: "Help me choose",
    time: "Ask about upcoming batches",
  },
];

function CourseIcon({ type }: { type: string }) {
  const common = {
    width: 17,
    height: 17,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth: 1.8,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    "aria-hidden": true as const,
  };

  
if (type === "briefcase") {
  return (
    <svg {...common}>
      <rect x="4" y="8" width="16" height="12" rx="2" />
      <path d="M9 8V6a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2" />
      <path d="M4 13h16" />
    </svg>
  );
}

if (type === "target") {
  return (
    <svg {...common}>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="5" />
      <circle cx="12" cy="12" r="1.5" />
    </svg>
  );
}

if (type === "sparkles") {
  return (
    <svg {...common}>
      <path d="m10 3 1.8 5.2L17 10l-5.2 1.8L10 17l-1.8-5.2L3 10l5.2-1.8L10 3Z" />
      <path d="m19 14 .8 2.2L22 17l-2.2.8L19 20l-.8-2.2L16 17l2.2-.8L19 14Z" />
    </svg>
  );
}


  if (type === "grid") {
    return (
      <svg {...common}>
        <rect x="3" y="3" width="7" height="7" rx="1" />
        <rect x="14" y="3" width="7" height="7" rx="1" />
        <rect x="3" y="14" width="7" height="7" rx="1" />
        <rect x="14" y="14" width="7" height="7" rx="1" />
      </svg>
    );
  }

  return (
    <svg {...common}>
      <rect x="5" y="2.5" width="14" height="19" rx="2" />
      <path d="M8 7h8M8 11h2M14 11h2M8 15h2M14 15h2M8 19h2M14 19h2" />
    </svg>
  );
}

export default function AdmissionPage() {
  const [step, setStep] = useState(1);

  const [courseType, setCourseType] = useState<
    "individual" | "combo"
  >("individual");

  const [selectedCourse, setSelectedCourse] =
    useState("air-ticketing");

  const [selectedSchedule, setSelectedSchedule] =
    useState("evening");

  const [studentName, setStudentName] = useState("");
  const [studentPhone, setStudentPhone] = useState("");
  const [studentEmail, setStudentEmail] = useState("");
  const [learningGoal, setLearningGoal] = useState("");
  const [education, setEducation] = useState("");
  const [city, setCity] = useState("");
  const [background, setBackground] = useState("");

  const [detailsError, setDetailsError] = useState("");
  const [contactMethod, setContactMethod] = useState<"WhatsApp" | "Phone call">("WhatsApp");
  const [contactConsent, setContactConsent] = useState(false);
  const [reviewError, setReviewError] = useState("");
  const [previewFinished, setPreviewFinished] = useState(false);

  const startNewPreview = () => {
    setStep(1);
    setCourseType("individual");
    setSelectedCourse("air-ticketing");
    setSelectedSchedule("evening");
    setStudentName("");
    setStudentPhone("");
    setStudentEmail("");
    setLearningGoal("");
    setEducation("");
    setCity("");
    setBackground("");
    setDetailsError("");
    setContactMethod("WhatsApp");
    setContactConsent(false);
    setReviewError("");
    setPreviewFinished(false);
  };

  const courses =
    courseType === "individual"
      ? individualCourses
      : careerCombos;

  const activeCourse = [...individualCourses, ...careerCombos].find(
    (course) => course.id === selectedCourse
  );

  const activeSchedule = schedules.find(
    (schedule) => schedule.id === selectedSchedule
  );

  const chooseCourseType = (
    type: "individual" | "combo"
  ) => {
    setCourseType(type);
    setSelectedCourse(
      type === "individual"
        ? "air-ticketing"
        : "ticket-visa"
    );
  };

  const continueToReview = () => {
    if (!studentName.trim() || !/^01[3-9]\d{8}$/.test(studentPhone.trim()) || !education || !learningGoal) {
      setDetailsError(
        "Please enter your name, a valid Bangladeshi mobile number, education and learning goal."
      );
      return;
    }

    setDetailsError("");
    setStep(3);
  };

  return (
    
<main
  className={`admission-page ${
    previewFinished ? "admission-page--complete" : ""
  }`}
>

      {/* =====================================
          HEADER
      ===================================== */}

      <header className="admission-header">
        
<Link href="/" className="admission-header__logo">
  <Image
    src="/logos/skyhub_logo.webp"
    alt="SkyHub Aviation Academy"
    fill
    sizes="(max-width: 768px) 140px, 168px"
    priority
    style={{
      objectFit: "contain",
    }}
  />
</Link>


        <div className="admission-header__support">
          <div>
            <span>Questions about admission?</span>
            <strong>Our counselors can help</strong>
          </div>

          <a
            href="https://wa.me/8801978737737"
            target="_blank"
            rel="noopener noreferrer"
          >
            ☎ Help &amp; Support
          </a>
        </div>
      </header>

      <div className="admission-layout">
        {/* =====================================
            LEFT PROMOTIONAL PANEL
        ===================================== */}

        <section className="admission-promo">
          <div
            className="admission-promo__decoration"
            aria-hidden="true"
          >
            <span className="admission-promo__circle admission-promo__circle--one" />
            <span className="admission-promo__circle admission-promo__circle--two" />
            <span className="admission-promo__circle admission-promo__circle--three" />

            <svg
              className="admission-promo__flight"
              viewBox="0 0 210 210"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                d="M8 178 C 55 172, 58 121, 105 126 S 155 100, 178 39"
                stroke="white"
                strokeWidth="1.4"
                strokeDasharray="4 8"
                opacity="0.65"
              />
              <path
                d="M166 40 L201 23 L189 61 L181 47 L166 40Z"
                fill="#FFA69D"
              />
              <path
                d="M181 47 L201 23 L185 52"
                fill="#FFCDC7"
              />
            </svg>
          </div>

          <div className="admission-promo__content">
            <div className="admission-promo__badge">
              <span className="admission-promo__badge-dot" />
              YOUR FUTURE STARTS HERE
            </div>

            <h1 className="admission-promo__title">
              A new career is
              <span>ready for takeoff.</span>
            </h1>

            <p className="admission-promo__description">
              Build your place in aviation and tourism
              with practical skills, real industry tools,
              and guidance that goes beyond the classroom.
            </p>

            <span
              className="admission-promo__accent"
              aria-hidden="true"
            />

            <div className="admission-promo__benefits">
              <span>✓ &nbsp;Practical training</span>
              <span>✓ &nbsp;Industry-led courses</span>
              <span>✓ &nbsp;Career support</span>
            </div>
          </div>

          {/* LEARNING PASS */}

          <div className="admission-pass-area">
            <div className="admission-pass-area__heading">
              <span>YOUR LEARNING PASS</span>
              <span>
                Interactive preview · not a ticket
              </span>
            </div>

            <div className="admission-ticket">
              <div className="admission-ticket__header">
                <div className="admission-ticket__brand">
                  <strong>SkyHub</strong>
                  <span>Academy</span>
                </div>

                <span className="admission-ticket__badge">
                  CAREER JOURNEY
                </span>
              </div>

              <div className="admission-ticket__journey">
                <div className="admission-ticket__destination">
                  <strong>NOW</strong>
                  <span>YOUR START</span>
                </div>

                <div className="admission-ticket__route">
                  <span className="admission-ticket__line" />

                  <svg
                    viewBox="0 0 24 24"
                    width="22"
                    height="22"
                    fill="none"
                    stroke="#1949E8"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M21 3 10 14" />
                    <path d="m21 3-7 18-4-7-7-4 18-7Z" />
                  </svg>

                  <span className="admission-ticket__line" />
                </div>

                <div className="admission-ticket__destination admission-ticket__destination--right">
                  <strong>NEXT</strong>
                  <span>YOUR FUTURE</span>
                </div>
              </div>

              <div className="admission-ticket__information">
                <div>
                  <span>STUDENT</span>
                  <strong>{studentName.trim() || "Your name"}</strong>
                </div>

                <div>
                  <span>PROGRAM</span>
                  <strong>
                    {activeCourse?.shortName || "To be selected"}
                  </strong>
                </div>

                <div>
                  <span>LEARNING FORMAT</span>
                  <strong>
                    {activeSchedule?.name || "To be selected"}
                  </strong>
                </div>

                <div>
                  <span>LEARNING GOAL</span>
                  <strong>
                    {learningGoal || "To be selected"}
                  </strong>
                </div>
              </div>

              <div className="admission-ticket__footer">
                <div
                  className="admission-ticket__barcode"
                  aria-hidden="true"
                />
                <span>LEARN · GROW · FLY</span>
              </div>
            </div>
          </div>
        </section>

        {/* =====================================
            RIGHT ADMISSION FORM
        ===================================== */}

        <section className="admission-form">
          <div className="admission-form__eyebrow">
            <span className="admission-eyebrow-line" />
            SKYHUB ADMISSIONS
          </div>

          <div className="admission-form__top">
            <div>
              <h2>{step === 2 ? "A little about you." : previewFinished ? "Preview complete." : step === 3 ? "Almost ready for takeoff." : "Your journey begins here."}</h2>
              <p>
                {step === 2
                  ? "Tell us how to support your next move."
                  : previewFinished
                  ? "Here is what your student would experience."
                  : step === 3
                  ? "Make sure everything looks right."
                  : "Three simple steps to share your enrollment interest."}
              </p>
            </div>

            <span className="admission-time-badge">
              ◷ &nbsp;~3 minutes
            </span>
          </div>

          {/* STEP PROGRESS */}

          {!previewFinished && (
          <div
            className="admission-steps"
            aria-label="Admission progress"
          >
            {[
              { number: 1, title: "Your course" },
              { number: 2, title: "Your details" },
              { number: 3, title: "Review" },
            ].map((item, index) => (
              <div
                className={`admission-step ${
                  step === item.number
                    ? "admission-step--active"
                    : ""
                } ${
                  step > item.number
                    ? "admission-step--completed"
                    : ""
                }`}
                key={item.number}
                aria-current={
                  step === item.number ? "step" : undefined
                }
              >
                <span className="admission-step__number">
                  {step > item.number
                    ? "✓"
                    : item.number}
                </span>

                <span className="admission-step__label">
                  {item.title}
                </span>

                {index < 2 && (
                  <span className="admission-step__line" />
                )}
              </div>
            ))}
          </div>

          )}

          {previewFinished && (
            <div className="admission-complete" role="status" aria-live="polite">
              <div className="admission-complete__check" aria-hidden="true">
                <svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m5 12 4.5 4.5L19 7" />
                </svg>
              </div>
              <h3>You're ready to take flight.</h3>
              <p>
                Your enrollment inquiry preview is complete. On the live SkyHub website,
                an admissions counselor would receive this information and contact you
                through your selected channel.
              </p>
              <div className="admission-complete__notice">
                <strong>Demo notice:</strong> This is an interactive design concept only.
                No application was sent, no seat was reserved, and no payment was made.
              </div>
              <button type="button" className="admission-complete__restart" onClick={startNewPreview}>
                Start a new preview <span aria-hidden="true">→</span>
              </button>
            </div>
          )}

          {/* =====================================
              STEP 1 - COURSE SELECTION
          ===================================== */}

          {step === 1 && !previewFinished && (
            <>
              <div className="admission-pathway-heading">
                <h3>01 / Pick your pathway</h3>
                <p>
                  Choose the skills you&apos;d like to
                  build. You can discuss the best option
                  with our counselors later.
                </p>
              </div>

              {/* COURSE TYPE TABS */}

              <div
                className="admission-course-tabs"
                role="group"
                aria-label="Course category"
              >
                <button
                  type="button"
                  className={`admission-course-tab ${
                    courseType === "individual"
                      ? "admission-course-tab--active"
                      : ""
                  }`}
                  aria-pressed={courseType === "individual"}
                  onClick={() =>
                    chooseCourseType("individual")
                  }
                >
                  Individual courses
                </button>

                <button
                  type="button"
                  className={`admission-course-tab ${
                    courseType === "combo"
                      ? "admission-course-tab--active"
                      : ""
                  }`}
                  aria-pressed={courseType === "combo"}
                  onClick={() =>
                    chooseCourseType("combo")
                  }
                >
                  Career combos
                </button>
              </div>

              {/* COURSE CARDS */}

              <div className="admission-course-grid">
                {courses.map((course) => {
                  const isSelected =
                    selectedCourse === course.id;

                  return (
                    <button
                      type="button"
                      key={course.id}
                      className={`admission-course-card ${
                        isSelected
                          ? "admission-course-card--selected"
                          : ""
                      }`}
                      aria-pressed={isSelected}
                      onClick={() =>
                        setSelectedCourse(course.id)
                      }
                    >
                      <span className="admission-course-card__icon">
                        <CourseIcon type={course.icon} />
                      </span>

                      <span className="admission-course-card__content">
                        <strong>{course.name}</strong>
                        <small>{course.description}</small>
                      </span>

                      <span
                        className={`admission-radio ${
                          isSelected
                            ? "admission-radio--checked"
                            : ""
                        }`}
                        aria-hidden="true"
                      />
                    </button>
                  );
                })}
              </div>

              {/* SCHEDULE SECTION */}

              <div className="admission-schedule-section">
                <div className="admission-schedule-heading">
                  <h3>Preferred learning schedule</h3>
                  <span>Subject to batch availability</span>
                </div>

                <div className="admission-schedule-grid">
                  {schedules.map((schedule) => {
                    const isSelected =
                      selectedSchedule === schedule.id;

                    return (
                      <button
                        type="button"
                        key={schedule.id}
                        aria-pressed={isSelected}
                        className={`admission-schedule-card ${
                          isSelected
                            ? "admission-schedule-card--selected"
                            : ""
                        }`}
                        onClick={() =>
                          setSelectedSchedule(schedule.id)
                        }
                      >
                        <span className="admission-schedule-card__content">
                          <strong>{schedule.name}</strong>
                          <small>{schedule.time}</small>
                        </span>

                        <span className="admission-schedule-card__indicator">
                          {isSelected ? "✓" : "◷"}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="admission-form__actions">
                <Link href="/">← &nbsp;Back to website</Link>

                <button
                  type="button"
                  onClick={() => setStep(2)}
                >
                  Continue to details
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </>
          )}

          {/* =====================================
              STEP 2 - STUDENT DETAILS
          ===================================== */}

          {step === 2 && !previewFinished && (
            <>
              <div className="admission-pathway-heading">
                <h3>02 / Tell us about yourself</h3>
                <p>
                  Just the essentials for our admissions team to understand your goals and reach you.
                </p>
              </div>

              <div className="admission-details-fields admission-details-fields--step2">
                <label className="admission-details-field admission-details-field--full">
                  <span className="admission-details-field__label">Full name <em>*</em></span>
                  <input
                    type="text"
                    autoComplete="name"
                    value={studentName}
                    onChange={(event) => setStudentName(event.target.value)}
                    placeholder="Enter your full name"
                  />
                </label>

                <label className="admission-details-field">
                  <span className="admission-details-field__label">Mobile / WhatsApp <em>*</em></span>
                  <input
                    type="tel"
                    autoComplete="tel"
                    inputMode="numeric"
                    maxLength={11}
                    value={studentPhone}
                    onChange={(event) => setStudentPhone(event.target.value.replace(/\D/g, "").slice(0, 11))}
                    placeholder="01XXXXXXXXX"
                  />
                  <small className="admission-details-field__hint">Bangladesh mobile number</small>
                </label>

                <label className="admission-details-field">
                  <span className="admission-details-field__label">Email address <small>Optional</small></span>
                  <input
                    type="email"
                    autoComplete="email"
                    value={studentEmail}
                    onChange={(event) => setStudentEmail(event.target.value)}
                    placeholder="you@example.com"
                  />
                </label>

                <label className="admission-details-field">
                  <span className="admission-details-field__label">Education <em>*</em></span>
                  <select value={education} onChange={(event) => setEducation(event.target.value)}>
                    <option value="">Select education</option>
                    <option value="SSC / Equivalent">SSC / Equivalent</option>
                    <option value="HSC / Equivalent">HSC / Equivalent</option>
                    <option value="Diploma">Diploma</option>
                    <option value="Undergraduate">Undergraduate</option>
                    <option value="Graduate">Graduate</option>
                    <option value="Postgraduate">Postgraduate</option>
                    <option value="Other">Other</option>
                  </select>
                </label>

                <label className="admission-details-field">
                  <span className="admission-details-field__label">City / District <small>Optional</small></span>
                  <input
                    type="text"
                    autoComplete="address-level2"
                    value={city}
                    onChange={(event) => setCity(event.target.value)}
                    placeholder="e.g., Dhaka"
                  />
                </label>

                <fieldset className="admission-goal-fieldset admission-details-field--full">
                  <legend>What brings you here? <em>*</em></legend>
                  <div className="admission-goal-options">
                    {[
                      { value: "Get a job", icon: "♧" },
                      { value: "Start a business", icon: "▤" },
                      { value: "Upskill myself", icon: "◎" },
                    ].map((goal) => (
                      <button
                        type="button"
                        key={goal.value}
                        className={`admission-goal-card ${learningGoal === goal.value ? "admission-goal-card--selected" : ""}`}
                        aria-pressed={learningGoal === goal.value}
                        onClick={() => setLearningGoal(goal.value)}
                      >
                        <span className="admission-goal-card__icon" aria-hidden="true">{goal.icon}</span>
                        <strong>{goal.value}</strong>
                      </button>
                    ))}
                  </div>
                </fieldset>

                <label className="admission-details-field admission-details-field--full">
                  <span className="admission-details-field__label admission-details-field__label--split">
                    Current background <small>Optional</small>
                  </span>
                  <select value={background} onChange={(event) => setBackground(event.target.value)}>
                    <option value="">Select your background</option>
                    <option value="Student">Student</option>
                    <option value="Fresh graduate">Fresh graduate</option>
                    <option value="Employed">Employed</option>
                    <option value="Business owner">Business owner</option>
                    <option value="Travel industry professional">Travel industry professional</option>
                    <option value="Other">Other</option>
                  </select>
                </label>

                {detailsError && (
                  <p className="admission-details-error" role="alert">{detailsError}</p>
                )}

                <div className="admission-privacy-note admission-details-field--full">
                  <span aria-hidden="true">♢</span>
                  <p>
                    We keep the first step simple. Sensitive documents such as NID or passport copies
                    are <strong>not required</strong> for this initial expression of interest.
                  </p>
                </div>
              </div>

              <div className="admission-form__actions">
                <button type="button" className="admission-back-button" onClick={() => setStep(1)}>
                  ← Previous step
                </button>
                <button type="button" onClick={continueToReview}>
                  Review application <span aria-hidden="true">→</span>
                </button>
              </div>
            </>
          )}

          {/* =====================================
              STEP 3 - REVIEW APPLICATION
          ===================================== */}

          {step === 3 && !previewFinished && (
            <>
              <div className="admission-pathway-heading">
                <h3>03 / Review your application</h3>
                <p>Double-check your selections before requesting a call from admissions.</p>
              </div>

              <div className="admission-review-panels">
                <section className="admission-review-panel">
                  <div className="admission-review-panel__heading">
                    <h4>Learning preferences</h4>
                    <button type="button" onClick={() => { setPreviewFinished(false); setStep(1); }}>
                      Edit
                    </button>
                  </div>
                  <div className="admission-review-panel__fields">
                    <div>
                      <span>PROGRAMME</span>
                      <strong>{activeCourse?.name || "Not selected"}</strong>
                    </div>
                    <div>
                      <span>PREFERRED SCHEDULE</span>
                      <strong>{activeSchedule?.name || "Not selected"}</strong>
                    </div>
                  </div>
                </section>

                <section className="admission-review-panel">
                  <div className="admission-review-panel__heading">
                    <h4>Student information</h4>
                    <button type="button" onClick={() => { setPreviewFinished(false); setStep(2); }}>
                      Edit
                    </button>
                  </div>
                  <div className="admission-review-panel__fields">
                    <div>
                      <span>FULL NAME</span>
                      <strong>{studentName}</strong>
                    </div>
                    <div>
                      <span>MOBILE</span>
                      <strong>{studentPhone}</strong>
                    </div>
                    <div>
                      <span>EDUCATION</span>
                      <strong>{education}</strong>
                    </div>
                    <div>
                      <span>CAREER GOAL</span>
                      <strong>{learningGoal}</strong>
                    </div>
                  </div>
                </section>
              </div>

              <fieldset className="admission-review-contact">
                <legend>How would you prefer we contact you?</legend>
                <div className="admission-review-contact__options">
                  {(["WhatsApp", "Phone call"] as const).map((method) => (
                    <button
                      type="button"
                      key={method}
                      className={`admission-review-contact__option ${contactMethod === method ? "admission-review-contact__option--active" : ""}`}
                      aria-pressed={contactMethod === method}
                      onClick={() => setContactMethod(method)}
                    >
                      {method === "WhatsApp" ? (
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M20 11.5a8.5 8.5 0 0 1-12.4 7.6L3.5 20.5l1.4-4.1A8.5 8.5 0 1 1 20 11.5Z" />
                          <path d="M9 9.2c.7 2.1 2.1 3.6 4.3 4.5l1.2-1.1 2.1.9-.6 1.8c-3.3.7-7.5-3.2-7.9-6.1L9 9.2Z" />
                        </svg>
                      ) : (
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M6.6 2.8 9.4 6l-1.7 2.4a16 16 0 0 0 7.9 7.9l2.4-1.7 3.2 2.8-1.1 3.1c-.3.9-1.3 1.4-2.2 1.2C9.2 20.7 3.3 14.8 2.3 6.2c-.2-.9.3-1.9 1.2-2.2l3.1-1.2Z" />
                        </svg>
                      )}
                      <span>{method}</span>
                    </button>
                  ))}
                </div>
              </fieldset>

              <label className="admission-review-consent">
                <input
                  type="checkbox"
                  checked={contactConsent}
                  onChange={(event) => { setContactConsent(event.target.checked); setReviewError(""); }}
                />
                <span>
                  I agree to be contacted by SkyHub Aviation Academy about my course inquiry.
                  <strong> No enrollment or payment is confirmed at this stage.</strong>
                </span>
              </label>

              <div className="admission-review-information">
                <span aria-hidden="true">ⓘ</span>
                <p>On the live website, this step can send the lead to your admission CRM, trigger an acknowledgement, and assign a counselor.</p>
              </div>

              {reviewError && <p className="admission-review-error" role="alert">{reviewError}</p>}

              <div className="admission-form__actions">
                <button
                  type="button"
                  className="admission-back-button"
                  onClick={() => { setPreviewFinished(false); setStep(2); }}
                >
                  ← Previous step
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (!contactConsent) {
                      setReviewError("Please agree to be contacted before finishing the preview.");
                      return;
                    }
                    setReviewError("");
                    setPreviewFinished(true);
                  }}
                >
                  {previewFinished ? "Preview complete" : "Finish preview"}
                  <span aria-hidden="true">→</span>
                </button>
              </div>
            </>
          )}

          <div className="admission-form__security">
            ♧ &nbsp; Secure-by-design concept ·
            No real data submission
          </div>
        </section>
      </div>
    </main>
  );
}
