import { Section } from "@/components/layout/section";
import { ScrollLine } from "@/components/motion/scroll-line";
import { getProcessSteps } from "@/lib/content";

export async function Process() {
  const steps = await getProcessSteps();
  if (steps.length === 0) return null;

  return (
    <Section id="process" title="How I work">
      <ScrollLine>
        <ol className="grid gap-10 pl-6 md:grid-cols-2 md:pt-8 md:pl-0 lg:grid-cols-4 lg:gap-8">
          {steps.map((step, index) => (
            <li key={step.id}>
              <h3 className="text-title">
                {index + 1}. {step.title}
              </h3>
              <p className="mt-2 max-w-prose text-muted">{step.description}</p>
            </li>
          ))}
        </ol>
      </ScrollLine>
    </Section>
  );
}
