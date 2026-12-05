import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Programs from "@/components/Programs";
import AirTicketingBanner from "@/components/AirTicketingBanner";
import FounderInsight from "@/components/FounderInsight";
import TrustedPartners from "@/components/TrustedPartners";
import FounderMessage from "@/components/FounderMessage";
import NSDACertification from "@/components/NSDACertification";
import AFSHallOfFame from "@/components/AFSHallOfFame";
import CareerCTA from "@/components/CareerCTA";
import CertificationSection from "@/components/CertificationSection";
import TraineeTestimonials from "@/components/TraineeTestimonials";
import StudentReviews from "@/components/StudentReviews";
import JourneyCTA from "@/components/JourneyCTA";
import FAQSection from "@/components/FAQSection";
import SiteFooter from "@/components/SiteFooter";
import JobSuccessStories from "@/components/JobSuccessStories";
import BusinessSuccessStories from "@/components/BusinessSuccessStories";
export default function Home() {
  return (
    <main>
      <div className="hero-shell">
        <Header />
        <Hero />
      </div>

      
      <FounderInsight />
      <AirTicketingBanner />
      <FounderMessage />
      <CareerCTA />
      <AFSHallOfFame />
      <TrustedPartners />
      <JobSuccessStories />
      <CertificationSection />
      <BusinessSuccessStories />
      <TraineeTestimonials />
      <Programs />
      <NSDACertification />
      <StudentReviews />
      <JourneyCTA />
      <FAQSection />
      <SiteFooter />

    </main>
  );
}