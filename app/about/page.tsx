import Header from "@/components/Header";
import SiteFooter from "@/components/SiteFooter";
import AboutHero from "@/components/about/AboutHero";
import AboutWhoWeAre from "@/components/about/AboutWhoWeAre";
import FounderMessage from "@/components/FounderMessage";
import NSDACertification from "@/components/NSDACertification";
import AboutWhySkyHub from "@/components/about/AboutWhySkyHub";
import CareerCTA from "@/components/CareerCTA";
import CourseStudentReviews from "@/components/course/CourseStudentReviews";


export default function AboutPage() {
  return (
    <main>
      <div className="about-page-shell">
        <Header />
        <AboutHero />
        <AboutWhoWeAre />
        <FounderMessage />
        <NSDACertification />
        <AboutWhySkyHub />
        <CareerCTA />
        <CourseStudentReviews />

        <SiteFooter />
      </div>
    </main>
  );
}