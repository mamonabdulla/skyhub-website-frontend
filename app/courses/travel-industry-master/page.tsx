
import Header from "@/components/Header";
import TravelIndustryMasterHero from "@/components/course/travel-industry-master/TravelIndustryMasterHero";
import TravelIndustryMasterCurriculum from "@/components/course/travel-industry-master/TravelIndustryMasterCurriculum";
import TravelIndustryMasterInstructor from "@/components/course/travel-industry-master/TravelIndustryMasterInstructor";
import FounderMessage from "@/components/FounderMessage";
import NSDACertification from "@/components/NSDACertification";
import TravelIndustryMasterStudentReviews from "@/components/course/travel-industry-master/TravelIndustryMasterStudentReviews";
import SiteFooter from "@/components/SiteFooter";

export default function TravelIndustryMasterPage() {
  return (
    <main>
      <Header />
      <TravelIndustryMasterHero />
      <TravelIndustryMasterCurriculum />
      <TravelIndustryMasterInstructor />
      <FounderMessage />
      <NSDACertification />
      <TravelIndustryMasterStudentReviews />
      <SiteFooter />
    </main>
  );
}
