
"use client";

export default function ChiefInstructorSection() {
  return (
    <section className="chief-instructor">
      <div className="chief-instructor__inner">

        {/* LEFT - CHIEF INSTRUCTOR PHOTO */}

        <div className="chief-instructor__photo">
          <img
            src="/images/chief-instructor.jpeg"
            alt="Chief Instructor"
          />
        </div>

        {/* RIGHT CONTENT */}

        <div className="chief-instructor__content">
          <p className="chief-instructor__eyebrow">
            CHIEF INSTRUCTOR
          </p>

          <h2>Md. Harun-Ar-Rashid</h2>

          <p className="chief-instructor__paragraph">
            শুধু শেখানো নয়, প্রতিটি শিক্ষার্থীকে দক্ষ ও
            আত্মবিশ্বাসী করে তোলাই তাঁর লক্ষ্য।
            Practical Learning ও সঠিক Guidance-এর
            মাধ্যমে তিনি শিক্ষার্থীদের প্রস্তুত করেন
            Real-World Travel Industry-এর জন্য।
          </p>

          {/* BOTTOM TEXT BOX */}

          <div className="chief-instructor__feature">
            <div className="chief-instructor__feature-content">
              <h3>Learning Beyond the Classroom</h3>

              <p>
                আমাদের প্রতিটি Training Session-এ গুরুত্ব
                পায় Hands-on Practice, Industry Knowledge
                এবং বাস্তব কাজের অভিজ্ঞতা। শিক্ষার্থীরা
                যেন আত্মবিশ্বাসের সাথে Travel Industry-তে
                নিজেদের দক্ষতা কাজে লাগাতে পারে,
                সেই লক্ষ্যেই আমাদের প্রতিটি পদক্ষেপ।
              </p>
            </div>
          </div>

        </div>
      </div>
    </section>
  );
}
