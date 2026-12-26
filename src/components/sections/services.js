import { Section } from "@/components/layout/section";
import { getServices } from "@/lib/content";

export async function Services() {
  const services = await getServices();
  if (services.length === 0) return null;

  return (
    <Section id="services" title="What I can help with" tone="surface">
      <ul className="border-t border-border">
        {services.map((service) => (
          <li
            key={service.id}
            className="grid gap-2 border-b border-border py-7 md:grid-cols-2 md:gap-12"
          >
            <h3 className="text-subheading">{service.title}</h3>
            <p className="max-w-prose text-muted">{service.description}</p>
          </li>
        ))}
      </ul>
    </Section>
  );
}
