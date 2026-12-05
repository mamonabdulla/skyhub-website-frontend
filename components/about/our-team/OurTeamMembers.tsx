
"use client";

const teamMembers = [
  { id: 1, name: "Md. Harun Ar Rashid", role: "CHIEF INSTRUCTOR", image: "/images/instructors/harun.jpeg" },
  { id: 2, name: "Azizul Hakim Pavel", role: "Manager", image: "/images/pavel.jpeg" },
  { id: 3, name: "Ayesha Akter", role: "Asst. Manager, HR & Admin", image: "/images/ayesha.png" },
  { id: 4, name: "Jannatul Ferdous Nupur", role: "Senior Executive, Student Cordinator", image: "/images/nupur.png" },
  { id: 5, name: "Takwa Hossain Bivor", role: "Executive, Student Cordinator", image: "/images/bivor.png" },
  { id: 6, name: "Md. Abdulla Al Mamon", role: "Jr. IT Support Executive", image: "/images/mamun.png" },
  { id: 7, name: "Fahim Hasan", role: "Senior Executive, Visa Support", image: "/images/fahimm.jpeg" },
  { id: 8, name: "Liton Ahmed", role: "Senior Executive, Accounts", image: "/images/liton-new.png" },
  { id: 9, name: "Md. Shariful Islam Emon", role: "Executive, Accounts", image: "/images/emon-new.png" },
  { id: 10, name: "Abdur Rahman Patwary", role: "SENIOR INSTRUCTOR VISA", image: "/images/instructors/patwary.jpeg" },
  { id: 11, name: "Amit Chakravorty", role: "SENIOR INSTRUCTOR", image: "/images/instructors/amit.png" },
  { id: 12, name: "Md. Saiful Islam Mazumder", role: "SENIOR INSTRUCTOR", image: "/images/instructors/saiful.png" },
  { id: 13, name: "Istiak Ahamed Nahin", role: "SENIOR INSTRUCTOR", image: "/images/instructors/nahin.png" },
  { id: 14, name: "Md. Nobir Hossain", role: "PRACTICE & LEARNING MENTOR", image: "/images/instructors/nobir-new.png" },
  { id: 15, name: "Yasin Arafat", role: "Practice & Learning Mentor", image: "/images/instructors/arafat.jpeg" },
  { id: 16, name: "Md Arif", role: "PRACTICE & LEARNING MENTOR", image: "/images/instructors/arif.jpeg" },

];

export default function OurTeamMembers() {
  return (
    <section className="our-team-members">
      <div className="our-team-members__inner">
        <header className="our-team-members__header">
          <p className="our-team-members__eyebrow">More Than a Team, Your Partners in Growth</p>
          <h2>Real People. Genuine Support. Shared Dreams.</h2>
          <p className="our-team-members__description">
            প্রতিটি সফল Learning Journey-এর পেছনে থাকে সঠিক Guidance ও Support। আমাদের Dedicated Team শিক্ষার্থীদের 
          </p>
          <p className="our-team-members__description">
             Skill Development থেকে Career Journey পর্যন্ত আন্তরিকতার সঙ্গে পাশে থাকে।
          </p>
        </header>

        <div className="our-team-members__grid">
          {teamMembers.map((member) => (
            <article className="our-team-card" key={member.id}>
              <img
                className="our-team-card__image"
                src={member.image}
                alt={member.name}
              />

              <div className="our-team-card__overlay">
                <div className="our-team-card__info">
                  <h3>{member.name}</h3>
                  <p>{member.role}</p>
                </div>

                <div className="our-team-card__socials">
                  <a href="#" aria-label={`${member.name} LinkedIn`}>in</a>
                  <a href="#" aria-label={`${member.name} Facebook`}>f</a>
                  <a href="#" aria-label={`${member.name} WhatsApp`}>☎</a>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
