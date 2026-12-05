
import Image from "next/image";

export default function AboutWhoWeAre() {
  return (
    <section className="about-who">
      <div className="about-who__inner">
        {/* LEFT IMAGE */}
        <div className="about-who__image">
          <Image
            src="/images/who-we-are.webp"
            alt="SkyHub Aviation Academy training"
            fill
            priority={false}
            sizes="(max-width: 760px) 100vw, 34vw"
          />
        </div>

        {/* RIGHT CONTENT */}
        <div className="about-who__content">
          <span className="about-who__eyebrow">
            WHO WE ARE
          </span>

          <h2>
            Learning That Goes Beyond
            <br className="about-who__desktop-break" />
             the Classroom
          </h2>

          <div className="about-who__description">
            <p>
              আমরা বিশ্বাস করি, ভালো ট্রেইনিং শুধু ক্লাসরুম-এর মধ্যে সীমাবদ্ধ থাকা উচিত নয়। শেখার প্রতিটি বিষয় যেন বাস্তব কাজের সঙ্গে connect করা যায়, সেটাই হওয়া উচিত একটি effective learning experience-এর মূল উদ্দেশ্য।
            </p>

            <p>
              এই ভাবনা থেকেই SkyHub Aviation Academy-তে আমরা structured lessons-এর পাশাপাশি hands-on practice, Live GDS Software এবং industry-focused training-কে গুরুত্ব দিই।
            </p>

            <p>
              যারা নতুন করে শুরু করতে চান কিংবা নিজেদের দক্ষতাকে আরও এক ধাপ এগিয়ে নিতে চান, তাদের জন্য আমরা তৈরি করতে চাই এমন একটি learning environment, যেখানে knowledge-এর পাশাপাশি তৈরি হবে confidence, clarity এবং নতুন সম্ভাবনার পথ।
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
