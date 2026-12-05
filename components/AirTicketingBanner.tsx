"use client";

export default function AirTicketingBanner() {
  return (
    <section
      className="air-ticketing-banner"
      aria-label="Air Ticketing and Airline Reservation"
    >
      <div className="air-ticketing-banner__content">
        <div className="air-ticketing-banner__eyebrow">
          <span className="air-ticketing-banner__plane-icon">✈</span>
          <span>নিজের ক্যারিয়ারের Fast Growth চাচ্ছেন?</span>
        </div>

        <h2 className="air-ticketing-banner__title">
          Career-কে দিন নতুন গতি, Air Ticketing-
          <span>এ গড়ে তুলুন Professional Expertise!</span>
        </h2>

        <div className="air-ticketing-banner__benefits">
          <div className="air-ticketing-banner__benefit">
            <span className="air-ticketing-banner__benefit-icon">
              <img
                src="/images/icons/industry-focused.png"
                alt=""
                aria-hidden="true"
                className="air-ticketing-banner__benefit-icon-image"
              />
            </span>

            <span>
              Industry-Focused
              <br />
              Training
            </span>
          </div>

          <span className="air-ticketing-banner__divider" />

          <div className="air-ticketing-banner__benefit">
            <span className="air-ticketing-banner__benefit-icon">
              <img
                src="/images/icons/live-systems.png"
                alt=""
                aria-hidden="true"
                className="air-ticketing-banner__benefit-icon-image"
              />
            </span>

            <span>
              Live Systems
              <br />
              Practice
            </span>
          </div>

          <span className="air-ticketing-banner__divider" />

          <div className="air-ticketing-banner__benefit">
            <span className="air-ticketing-banner__benefit-icon">
              <img
                src="/images/icons/career-placement.png"
                alt=""
                aria-hidden="true"
                className="air-ticketing-banner__benefit-icon-image"
              />
            </span>

            <span>Career Placement Support</span>
          </div>
        </div>

        {/* ACTION BUTTONS */}
        <div className="air-ticketing-banner__actions">
          <a
            href="/courses/explore"
            className="air-ticketing-banner__button air-ticketing-banner__button--primary"
          >
            <img
              src="/images/icons/search.png"
              alt=""
              aria-hidden="true"
              className="air-ticketing-banner__button-icon air-ticketing-banner__button-icon--search"
            />

            Explore Courses

            <span aria-hidden="true">→</span>
          </a>

          <a
            href="https://wa.me/8801978737737"
            target="_blank"
            rel="noopener noreferrer"
            className="air-ticketing-banner__button air-ticketing-banner__button--secondary"
          >
            <img
              src="/images/icons/discussion.png"
              alt=""
              aria-hidden="true"
              className="air-ticketing-banner__button-icon air-ticketing-banner__button-icon--discussion"
            />

            Talk to a Counselor

            <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>

      {/* Banner background visual */}
      <div className="air-ticketing-banner__visual" aria-hidden="true" />
    </section>
  );
}