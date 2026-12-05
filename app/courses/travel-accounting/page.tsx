
import Header from "@/components/Header";
import TravelAccountingHero from "@/components/course/travel-accounting/TravelAccountingHero";
import TravelAccountingCurriculum from "@/components/course/travel-accounting/TravelAccountingCurriculum";
import TravelAccountingInstructor from "@/components/course/travel-accounting/TravelAccountingInstructor";
import FounderMessage from "@/components/FounderMessage";
import NSDACertification from "@/components/NSDACertification";
import TravelAccountingStudentReviews from "@/components/course/travel-accounting/TravelAccountingStudentReviews";
import SiteFooter from "@/components/SiteFooter";

export default function TravelAccountingPage() {
  return (
    <main>
      <Header />
      <TravelAccountingHero />
      <TravelAccountingCurriculum />
      <TravelAccountingInstructor />
      <FounderMessage />
      <NSDACertification />
      <TravelAccountingStudentReviews />
      <SiteFooter />
    </main>
  );
}
