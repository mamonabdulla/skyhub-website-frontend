
import Header from "@/components/Header";
import GlobalVisaHero from "@/components/course/global-visa/GlobalVisaHero";
import GlobalVisaCurriculum from "@/components/course/global-visa/GlobalVisaCurriculum";
import GlobalVisaInstructor from "@/components/course/global-visa/GlobalVisaInstructor";
import FounderMessage from "@/components/FounderMessage";
import NSDACertification from "@/components/NSDACertification";
import GlobalVisaStudentReviews from "@/components/course/global-visa/GlobalVisaStudentReviews";
import SiteFooter from "@/components/SiteFooter";

export default function GlobalVisaProcessingPage() {
  return (
    <main>
      <Header />
      <GlobalVisaHero />
      <GlobalVisaCurriculum />
      <GlobalVisaInstructor />
      <FounderMessage />
      <NSDACertification />
      <GlobalVisaStudentReviews />
      <SiteFooter />
    </main>
  );
}
