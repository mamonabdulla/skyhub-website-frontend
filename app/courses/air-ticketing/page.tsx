import Header from "@/components/Header";
import CourseHero from "@/components/course/CourseHero";
import CourseCurriculum from "@/components/course/CourseCurriculum";
import InstructorSection from "@/components/course/InstructorSection";
import FounderMessage from "@/components/FounderMessage";
import NSDACertification from "@/components/NSDACertification";
import CourseStudentReviews from "@/components/course/CourseStudentReviews";
import SiteFooter from "@/components/SiteFooter";


export default function AirTicketingPage() {
  return (
    <main>
      <Header />
      <CourseHero />
      <CourseCurriculum />
      <InstructorSection />
      <FounderMessage />
      <NSDACertification />
      <CourseStudentReviews />
      <SiteFooter />

    </main>
  );
}
