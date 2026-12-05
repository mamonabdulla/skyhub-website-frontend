
const reasons = [
  {
    number: "01",
    title: "Practical, Hands-On Training",
    description:
      "শুধু বইয়ের বিষয় বা নিয়ম মুখস্থ নয়, প্রতিটি বিষয়ের বাস্তব প্রয়োগ শেখার ওপর আমরা গুরুত্ব দিই। Practical Session, Case Study ও হাতে-কলমে কাজের মাধ্যমে তৈরি হয় বাস্তব কাজের প্রস্তুতি।",
  },
  {
    number: "02",
    title: "Industry-Focused Curriculum",
    description:
      "ইন্ডাস্ট্রিতে প্রতিদিন যেসব কাজ ও Operations-এর মুখোমুখি হতে হয়, সেগুলোকে গুরুত্ব দিয়েই সাজানো হয়েছে আমাদের Course Curriculum। ফলে শেখার প্রতিটি বিষয় বাস্তব কাজের সঙ্গে সম্পর্কিত থাকে।",
  },
  {
    number: "03",
    title: "Experienced Instructor Team",
    description:
      "যাদের কাছ থেকে শিখছেন, তাদেরও রয়েছে Travel Industry-তে কাজের বাস্তব অভিজ্ঞতা। তাই ক্লাসে শুধু পাঠ্যবিষয় নয়, কাজের অভিজ্ঞতা, প্রয়োজনীয় কৌশল ও Industry Insights জানার সুযোগও থাকে।",
  },
  {
    number: "04",
    title: "Live GDS & SKYMULATOR Practice",
    description:
      "Amadeus, Sabre ও Travelport-এ Live GDS Practice-এর মাধ্যমে বাস্তব Reservation ও Ticketing Operations শেখার সুযোগ। পাশাপাশি নিজস্ব GDS Simulator SKYMULATOR-এ বিভিন্ন Operation বারবার অনুশীলন করে দক্ষতা বাড়ানোর সুযোগ রয়েছে।",
  },
  {
    number: "05",
    title: "Career & Business Guidance",
    description:
      "কেউ চাকরির প্রস্তুতি নিতে চান, কেউবা নিজের Travel Agency প্রতিষ্ঠা করতে চান। শিক্ষার্থীর লক্ষ্য অনুযায়ী Career Guideline, Interview Preparation, Job Placement Support ও Business Consultation-এর মাধ্যমে প্রয়োজনীয় দিকনির্দেশনা দেওয়া হয়।",
  },
  {
    number: "06",
    title: "Support Beyond the Classroom",
    description:
      "ক্লাস শেষ হলেই শেখার সম্পর্ক শেষ হয়ে যায় না। শিক্ষার্থীদের জন্য রয়েছে Lifetime Practice Access, Career Support, Job Placement Assistance এবং নিজের Travel Business শুরু ও পরিচালনায় প্রয়োজনীয় Business Support।",
  },
];

export default function AboutWhySkyHub() {
  return (
    <section className="about-why" id="why-skyhub">
      <div className="about-why__container">
        <header className="about-why__header">
          <span className="about-why__eyebrow">
            OUR STRENGTHS
          </span>

          <h2 className="about-why__title">
            WHY <span>SKYHUB?</span>
          </h2>

          <span
            className="about-why__underline"
            aria-hidden="true"
          />

          <p className="about-why__subtitle">
            Don't Just Learn. Understand How the Industry Works.
          </p>
        </header>

        <div className="about-why__grid">
          {reasons.map((reason) => (
            <article
              className="about-why__item"
              key={reason.number}
            >
              <span
                className="about-why__number"
                aria-hidden="true"
              >
                {reason.number}
              </span>

              <div className="about-why__body">
                <h3>{reason.title}</h3>
                <p>{reason.description}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
