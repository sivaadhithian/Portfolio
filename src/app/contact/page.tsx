import type { Metadata } from "next";
import ContactForm from "@/components/contact/ContactForm";
import ContactInfo from "@/components/contact/ContactInfo";
import Container from "@/components/ui/Container";
import PageHeading from "@/components/ui/PageHeading";
import Reveal from "@/components/ui/Reveal";
import { CONTACT, EMAIL } from "@/content/content";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Sivaadhithian about opportunities, projects or technology.",
};

export default function ContactPage() {
  return (
    <section className="min-h-dvh">
      <Container wide className="grid gap-12 pb-28 pt-32 bp-lg:grid-cols-2 bp-lg:gap-14 bp-lg:pt-36">
        <div>
          <Reveal>
            <PageHeading eyebrow="Contact" bold="Let's" rest="Connect" />
            <p className="mt-6 max-w-xl text-xl font-light leading-8 text-foreground/85">{CONTACT.intro}</p>
          </Reveal>
          <Reveal delay={0.15} className="mt-10">
            <ContactInfo emailNote={CONTACT.emailNote} locationTitle={CONTACT.locationTitle} locationNote={CONTACT.locationNote} />
          </Reveal>
        </div>
        <Reveal delay={0.25}>
          <ContactForm intro={CONTACT.formIntro} fallbackEmail={EMAIL} />
        </Reveal>
      </Container>
    </section>
  );
}
