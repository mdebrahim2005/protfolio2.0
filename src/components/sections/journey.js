import { Section } from "@/components/layout/section";
import { Reveal } from "@/components/motion/reveal";
import { getEducation, getExperience } from "@/lib/content";
import { formatPeriod } from "@/lib/format-date";

function Timeline({ items }) {
  return (
    <ol className="grid gap-10">
      {items.map((item) => (
        <li key={item.id}>
          <Reveal className="border-l-2 border-primary pl-6">
            <h3 className="text-title">{item.title}</h3>
            <p className="mt-1 text-muted">
              {[item.company ?? item.institution, formatPeriod(item.startDate, item.endDate)]
                .filter(Boolean)
                .join(", ")}
            </p>
            {item.description && <p className="mt-3 max-w-prose">{item.description}</p>}
          </Reveal>
        </li>
      ))}
    </ol>
  );
}

// Both sections disappear when there is nothing true to show.
export async function Experience() {
  const items = await getExperience();
  if (items.length === 0) return null;

  return (
    <Section id="experience" title="Experience" layout="split">
      <Timeline items={items} />
    </Section>
  );
}

export async function Education() {
  const items = await getEducation();
  if (items.length === 0) return null;

  return (
    <Section id="education" title="Education" layout="split">
      <Timeline items={items} />
    </Section>
  );
}
