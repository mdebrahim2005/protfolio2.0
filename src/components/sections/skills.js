import { Section } from "@/components/layout/section";
import { Reveal } from "@/components/motion/reveal";
import { getSkills } from "@/lib/content";
import { skillLevels } from "@/lib/skill-levels";

// The type size shows the level: the better I know it, the bigger it is written.
const sizes = {
  ADVANCED: "text-heading",
  INTERMEDIATE_TO_ADVANCED: "text-subheading",
  INTERMEDIATE: "text-title",
  BASIC: "text-lead",
  LEARNING: "text-lead text-accent",
};

export async function Skills() {
  const skills = await getSkills();
  if (skills.length === 0) return null;

  const namesAt = (level) => skills.filter((skill) => skill.level === level).map((skill) => skill.name);
  const rows = skillLevels
    .filter(({ value }) => sizes[value])
    .map(({ value, label }) => ({ value, label, names: namesAt(value) }))
    .filter((row) => row.names.length > 0);
  const otherNames = namesAt("ALSO_USE");

  return (
    <Section id="skills" title="Skills" intro="The bigger the name, the better I know it." tone="surface">
      <dl className="border-t border-border">
        {rows.map(({ value, label, names }) => (
          <Reveal
            key={value}
            className="grid gap-3 border-b border-border py-6 md:grid-cols-[1fr_3fr] md:items-baseline md:py-8"
          >
            <dt className="text-muted">{label}</dt>
            <dd>
              <ul
                className={`flex flex-wrap gap-x-8 gap-y-2 font-display font-semibold tracking-tight ${sizes[value]}`}
              >
                {names.map((name) => (
                  <li key={name}>{name}</li>
                ))}
              </ul>
            </dd>
          </Reveal>
        ))}
      </dl>
      {otherNames.length > 0 && (
        <>
          <h3 className="mt-10 text-title">I also work with</h3>
          <p className="mt-3 max-w-3xl text-muted">{otherNames.join(", ")}.</p>
        </>
      )}
    </Section>
  );
}
