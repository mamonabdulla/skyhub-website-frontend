export default function CareerCTA() {
  return (
    <section className="career-cta" aria-labelledby="career-cta-title">
      <div className="career-cta__card">

        {/* Right-side message */}
        <div className="career-cta__tomorrow" aria-hidden="true">
          <span>More Than</span>
          <span>Training</span>
          <span>A Brighter</span>
          <span>Tomorrow</span>
        </div>

        <div className="career-cta__content">

          {/* Eyebrow */}
          <div className="career-cta__eyebrow">
            <span className="career-cta__eyebrow-icon">🌍</span>
            <span>BECOME A TRUSTED VISA CONSULTANT</span>
          </div>

          {/* Heading */}
          <h2 id="career-cta-title">
            প্রতিদিন অসংখ্য মানুষ খুঁজছেন সঠিক {" "}
            <span>Visa Guidance</span>
          </h2>

          {/* Description */}
          <p className="career-cta__description">
            প্রয়োজনীয় দক্ষতা অর্জন করে আপনিও হয়ে উঠতে পারেন তাদের সেই নির্ভরতার জায়গা
          </p>

          {/* Benefits */}
          <div className="career-cta__benefits">

            <div className="career-cta__benefit">
              <span className="career-cta__benefit-icon">
                <img
                  src="/images/icons/visa.png"
                  alt=""
                  aria-hidden="true"
                />
              </span>

              <span>45+ Countries Visa Processing</span>
            </div>

            <span className="career-cta__divider" />

            <div className="career-cta__benefit">
              <span className="career-cta__benefit-icon">
                <img
                  src="/images/icons/contract.png"
                  alt=""
                  aria-hidden="true"
                />
              </span>

              <span>Practical Documentation Training</span>
            </div>

            <span className="career-cta__divider" />

            <div className="career-cta__benefit">
              <span className="career-cta__benefit-icon">
                <img
                  src="/images/icons/job-offer.png"
                  alt=""
                  aria-hidden="true"
                />
              </span>

              <span>Career &amp; Business Support</span>
            </div>

          </div>
        </div>

        {/* Buttons */}
        <div className="career-cta__actions">

          <a
            href="/courses/explore"
            className="career-cta__button career-cta__button--primary"
          >
            <img
              src="/images/icons/search.png"
              alt=""
              aria-hidden="true"
              className="career-cta__button-icon career-cta__button-icon--search"
            />

            <span>Explore Courses</span>

            <span className="career-cta__button-arrow">→</span>
          </a>

          <a
            href="https://wa.me/8801978737737"
            target="_blank"
            rel="noopener noreferrer"
            className="career-cta__button career-cta__button--secondary"
          >
            <img
              src="/images/icons/discussion.png"
              alt=""
              aria-hidden="true"
              className="career-cta__button-icon career-cta__button-icon--discussion"
            />

            <span>Talk to a Counselor</span>
          </a>

        </div>

      </div>
    </section>
  );
}