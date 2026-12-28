import { About } from "@/components/sections/about";
import { Blog } from "@/components/sections/blog";
import { Contact } from "@/components/sections/contact";
import { Hero } from "@/components/sections/hero";
import { Education, Experience } from "@/components/sections/journey";
import { Process } from "@/components/sections/process";
import { Projects } from "@/components/sections/projects";
import { Services } from "@/components/sections/services";
import { Skills } from "@/components/sections/skills";
import { Stack } from "@/components/sections/stack";
import { Testimonials } from "@/components/sections/testimonials";
import { getProfile, getSocialLinks } from "@/lib/content";
import { pageMetadata } from "@/lib/page-metadata";
import { site } from "@/lib/site";

export function generateMetadata() {
  return pageMetadata("home", "/");
}

export default async function HomePage() {
  const [profile, links] = await Promise.all([getProfile(), getSocialLinks()]);

  // Tells search engines that this site is about a person.
  const personData = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.role,
    url: site.url,
    sameAs: links.filter((link) => link.label !== "WhatsApp").map((link) => link.href),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personData).replace(/</g, "\\u003c") }}
      />
      <Hero />
      <Stack />
      <About />
      <Skills />
      <Projects />
      <Experience />
      <Education />
      <Services />
      <Process />
      <Testimonials />
      <Blog />
      <Contact />
    </>
  );
}
