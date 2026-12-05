import Header from "@/components/Header";
import SiteFooter from "@/components/SiteFooter";
import ContactHero from "@/components/contact/ContactHero";

export default function ContactPage() {
  return (
    <main>
      <div className="contact-page-shell">
        <Header />
        <ContactHero />
        <SiteFooter />
      </div>
    </main>
  );
}

