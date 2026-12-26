import { Section } from "@/components/layout/section";
import { Reveal } from "@/components/motion/reveal";
import { getTestimonials } from "@/lib/content";

export async function Testimonials() {
  const testimonials = await getTestimonials();
  if (testimonials.length === 0) return null;

  return (
    <Section id="testimonials" title="What people say" tone="surface">
      <div className="grid gap-12 md:grid-cols-2">
        {testimonials.map((item, index) => (
          <Reveal key={item.id} delay={index * 0.1}>
            <figure>
              <blockquote className="font-display text-subheading font-semibold tracking-tight text-balance">
                <p>“{item.quote}”</p>
              </blockquote>
              <figcaption className="mt-5">
                {item.authorName}
                {item.authorRole && <span className="text-muted">, {item.authorRole}</span>}
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>
    </Section>
  );
}
