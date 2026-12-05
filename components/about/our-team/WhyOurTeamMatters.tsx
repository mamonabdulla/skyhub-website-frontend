
"use client";

import Image from "next/image";

type TeamImage = {
  src: string;
  alt: string;
  position: "one" | "two" | "three" | "four" | "five";
};

const teamImages: TeamImage[] = [
  {
    src: "/images/team-matters-1.webp",
    alt: "SkyHub achievement",
    position: "one",
  },
  {
    src: "/images/team-matters-2.webp",
    alt: "Student success story",
    position: "two",
  },
  {
    src: "/images/team-matters-3.webp",
    alt: "SkyHub training experience",
    position: "three",
  },
  {
    src: "/images/team-matters-4.webp",
    alt: "SkyHub certificate",
    position: "four",
  },
  {
    src: "/images/team-matters-5.webp",
    alt: "Team achievement",
    position: "five",
  },
];

export default function WhyOurTeamMatters() {
  return (
    <section className="team-matters">
      <div className="team-matters__inner">

        {/* LEFT CONTENT */}

        <div className="team-matters__content">
          <p className="team-matters__eyebrow">
            WHY OUR TEAM MATTERS
          </p>

          <h2>
            Your Dreams, Our Shared Commitment.
          </h2>

          <p className="team-matters__text">
            প্রতিটি শিক্ষার্থীর স্বপ্ন আমাদের কাছে গুরুত্বপূর্ণ।
            তাই শুধু Training নয়, সঠিক Guidance, Practical Learning
            এবং Support-এর মাধ্যমে আমরা পাশে থাকি তাদের Skill
            Development থেকে Career Journey পর্যন্ত।
          </p>

          <p className="team-matters__text">
            আমাদের লক্ষ্য একটাই প্রতিটি শিক্ষার্থী যেন
            আত্মবিশ্বাসের সাথে Aviation &amp; Travel Industry-তে
            নিজের ভবিষ্যৎ গড়ে তুলতে পারে।
          </p>
        </div>

        {/* RIGHT IMAGE COLLAGE - FIVE IMAGES */}

        <div className="team-matters__visual">
          {teamImages.map((image) => (
            <div
              key={image.position}
              className={`team-matters__image team-matters__image--${image.position}`}
            >
              <Image
                src={image.src}
                alt={image.alt}
                fill
                sizes="(max-width: 600px) 45vw, (max-width: 900px) 22vw, 220px"
                className="team-matters__photo"
              />
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
