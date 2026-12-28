import { Section } from "@/components/layout/section";
import { ScrollLine } from "@/components/motion/scroll-line";
import { getProcessSteps } from "@/lib/content";

export async function Process() {
  const steps = await getProcessSteps();
  if (steps.length === 0) return null;

  return (
    <Section id="process" title="How I work">
      <ScrollLine>
        <ol className="grid gap-10 pl-9 md:grid-cols-4 md:gap-7 md:pt-11 md:pl-0">
          {steps.map((step) => (
            <li
              key={step.id}
              className="relative before:absolute before:top-1 before:-left-[2.8125rem] before:size-5 before:rounded-full before:bg-primary before:ring-8 before:ring-background md:before:-top-[3.3125rem] md:before:left-0"
            >
              <h3 className="text-title">
                {step.title}
              </h3>
              <p className="mt-2 max-w-prose text-muted">{step.description}</p>
            </li>
          ))}
        </ol>
      </ScrollLine>
    </Section>
  );
}
