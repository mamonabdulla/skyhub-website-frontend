
import Header from "@/components/Header";
import ExploreHero from "@/components/course/explore/ExploreHero";
import ExploreProgram from "@/components/course/explore/ExploreProgram";
import SiteFooter from "@/components/SiteFooter";

export default function ExplorePage() {
  return (
    <main>
      <Header />
      <ExploreHero />
      <ExploreProgram />
      <SiteFooter />
    </main>
  );
}
