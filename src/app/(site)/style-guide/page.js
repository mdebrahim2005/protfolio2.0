import { notFound } from "next/navigation";
import { Container } from "@/components/layout/container";
import { Section } from "@/components/layout/section";
import { Reveal } from "@/components/motion/reveal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field } from "@/components/ui/field";

export const metadata = { title: "Style guide" };

const colors = [
  ["background", "bg-background"],
  ["surface", "bg-surface"],
  ["raised", "bg-raised"],
  ["border", "bg-border"],
  ["control", "bg-control"],
  ["muted", "bg-muted"],
  ["foreground", "bg-foreground"],
  ["primary", "bg-primary"],
  ["accent", "bg-accent"],
  ["success", "bg-success"],
  ["danger", "bg-danger"],
];

// Development only: every token and component on one page. 404 in production.
export default function StyleGuidePage() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <>
      <Container className="pt-16">
        <h1 className="text-display">Style guide</h1>
      </Container>

      <Section id="colors" title="Colors">
        <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {colors.map(([name, className]) => (
            <li key={name} className="text-small">
              <div className={`h-16 rounded-control border border-border ${className}`} />
              <p className="mt-2">{name}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="type" title="Typography">
        <div className="grid gap-6">
          <p className="font-display text-display font-semibold tracking-tight">Display</p>
          <p className="font-display text-heading font-semibold tracking-tight">Heading</p>
          <p className="font-display text-title font-semibold tracking-tight">Title</p>
          <p className="text-lead">Lead text introduces a section.</p>
          <p className="max-w-prose">Body text is for reading. Lines stay short enough to follow easily.</p>
          <p className="text-small text-muted">Small text for hints and labels.</p>
        </div>
      </Section>

      <Section id="components" title="Components">
        <div className="grid gap-10">
          <div className="flex flex-wrap gap-3">
            <Button>Primary</Button>
            <Button variant="secondary">Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button disabled>Disabled</Button>
            <Button href="/">Link button</Button>
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge>Neutral</Badge>
            <Badge tone="accent">Accent</Badge>
            <Badge tone="success">Success</Badge>
            <Badge tone="danger">Danger</Badge>
          </div>
          <div className="grid max-w-xl gap-6">
            <Field label="Name" name="name" placeholder="Your name" />
            <Field label="Email" name="email" type="email" error="Enter a valid email address" />
            <Field label="Message" name="message" multiline hint="Up to 1000 characters" />
          </div>
        </div>
      </Section>

      <Section id="motion" title="Motion">
        <div className="grid gap-5 md:grid-cols-3">
          {["First", "Second", "Third"].map((label, index) => (
            <Reveal key={label} delay={index * 0.1}>
              <Card>
                <h3 className="text-title">{label}</h3>
                <p className="mt-2 text-muted">Appears once on scroll.</p>
              </Card>
            </Reveal>
          ))}
        </div>
      </Section>
    </>
  );
}
