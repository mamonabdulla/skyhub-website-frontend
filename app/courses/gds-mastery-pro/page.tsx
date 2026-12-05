
import Header from "@/components/Header";
import GDSMasteryProHero from "@/components/course/gds-mastery-pro/GDSMasteryProHero";
import GDSMasteryProCurriculum from "@/components/course/gds-mastery-pro/GDSMasteryProCurriculum";
import GDSMasteryProInstructor from "@/components/course/gds-mastery-pro/GDSMasteryProInstructor";
import FounderMessage from "@/components/FounderMessage";
import NSDACertification from "@/components/NSDACertification";
import GDSMasteryProStudentReviews from "@/components/course/gds-mastery-pro/GDSMasteryProStudentReviews";
import SiteFooter from "@/components/SiteFooter";

export default function GDSMasteryProPage() {
  return (
    <main>
      <Header />
      <GDSMasteryProHero />
      <GDSMasteryProCurriculum />
      <GDSMasteryProInstructor />
      <FounderMessage />
      <NSDACertification />
      <GDSMasteryProStudentReviews />
      <SiteFooter />
    </main>
  );
}
