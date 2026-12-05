
import Header from "@/components/Header";
import NDCReservationHero from "@/components/course/ndc-reservation/NDCReservationHero";
import NDCReservationCurriculum from "@/components/course/ndc-reservation/NDCReservationCurriculum";
import NDCReservationInstructor from "@/components/course/ndc-reservation/NDCReservationInstructor";
import FounderMessage from "@/components/FounderMessage";
import NSDACertification from "@/components/NSDACertification";
import NDCReservationStudentReviews from "@/components/course/ndc-reservation/NDCReservationStudentReviews";
import SiteFooter from "@/components/SiteFooter";

export default function NDCReservationPage() {
  return (
    <main>
      <Header />
      <NDCReservationHero />
      <NDCReservationCurriculum />
      <NDCReservationInstructor />
      <FounderMessage />
      <NSDACertification />
      <NDCReservationStudentReviews />
      <SiteFooter />
    </main>
  );
}
