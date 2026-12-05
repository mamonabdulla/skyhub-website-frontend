
import Header from "@/components/Header";
import JobReadyComboHero from "@/components/course/job-ready-combo/JobReadyComboHero";
import JobReadyComboCurriculum from "@/components/course/job-ready-combo/JobReadyComboCurriculum";
import JobReadyComboInstructor from "@/components/course/job-ready-combo/JobReadyComboInstructor";
import FounderMessage from "@/components/FounderMessage";
import NSDACertification from "@/components/NSDACertification";
import JobReadyComboStudentReviews from "@/components/course/job-ready-combo/JobReadyComboStudentReviews";
import SiteFooter from "@/components/SiteFooter";

export default function JobReadyComboPage() {
  return (
    <main>
      <Header />
      <JobReadyComboHero />
      <JobReadyComboCurriculum />
      <JobReadyComboInstructor />
      <FounderMessage />
      <NSDACertification />
      <JobReadyComboStudentReviews />
      <SiteFooter />
    </main>
  );
}
