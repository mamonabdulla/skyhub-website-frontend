
import Header from "@/components/Header";
import OurTeamHero from "@/components/about/our-team/OurTeamHero";
import ChiefInstructorSection from "@/components/about/our-team/ChiefInstructorSection";
import OurTeamMembers from "@/components/about/our-team/OurTeamMembers";
import WhyOurTeamMatters from "@/components/about/our-team/WhyOurTeamMatters";
import SiteFooter from "@/components/SiteFooter";


export default function OurTeamPage() {
  return (
    <>
      <Header />
      <main>
        <OurTeamHero />
        <ChiefInstructorSection />
        <OurTeamMembers />
        <WhyOurTeamMatters />
        <SiteFooter />
      </main>
    </>
  );
}
