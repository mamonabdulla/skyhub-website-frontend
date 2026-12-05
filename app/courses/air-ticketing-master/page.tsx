
import Header from "@/components/Header";
import AirTicketingMasterHero from "@/components/course/air-ticketing-master/AirTicketingMasterHero";
import AirTicketingMasterCurriculum from "@/components/course/air-ticketing-master/AirTicketingMasterCurriculum";
import AirTicketingMasterInstructor from "@/components/course/air-ticketing-master/AirTicketingMasterInstructor";
import FounderMessage from "@/components/FounderMessage";
import NSDACertification from "@/components/NSDACertification";
import AirTicketingMasterStudentReviews from "@/components/course/air-ticketing-master/AirTicketingMasterStudentReviews";
import SiteFooter from "@/components/SiteFooter";

export default function AirTicketingMasterPage() {
  return (
    <main>
      <Header />
      <AirTicketingMasterHero />
      <AirTicketingMasterCurriculum />
      <AirTicketingMasterInstructor />
      <FounderMessage />
      <NSDACertification />
      <AirTicketingMasterStudentReviews />
      <SiteFooter />
    </main>
  );
}
