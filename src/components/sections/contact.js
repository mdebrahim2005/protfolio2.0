import { ContactForm } from "@/components/contact/contact-form";
import { Section } from "@/components/layout/section";
import { TextLink } from "@/components/ui/text-link";
import { getProfile, whatsappUrl } from "@/lib/content";

export async function Contact() {
  const { email, whatsapp, meetingUrl, socialLinks } = await getProfile();
  const links = [
    email && { term: "Email", label: email, href: `mailto:${email}` },
    whatsapp && { term: "WhatsApp", label: whatsapp, href: whatsappUrl(whatsapp) },
    meetingUrl && { term: "Google Meet", label: "Book a meeting", href: meetingUrl },
    ...socialLinks.map(({ label, url }) => ({
      term: label,
      label: url.replace(/\/$/, "").split("/").pop(),
      href: url,
    })),
  ].filter(Boolean);

  return (
    <Section
      id="contact"
      title="Tell me what you want to build"
      intro="Write a few lines about your project, or message me directly."
      tone="surface"
    >
      <div className="grid gap-14 lg:grid-cols-[3fr_2fr] lg:gap-20">
        <ContactForm />
        <dl className="content-start">
          {links.map((link) => (
            <div key={link.term} className="border-b border-border py-3 first:pt-0">
              <dt className="text-muted">{link.term}</dt>
              <dd>
                <TextLink href={link.href} className="break-all">
                  {link.label}
                </TextLink>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </Section>
  );
}
