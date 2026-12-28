import { Container } from "@/components/layout/container";
import { LayerCards } from "@/components/stack/layer-cards";
import { getSkills } from "@/lib/content";
import { skillLevels } from "@/lib/skill-levels";
import { stackLayers } from "@/lib/stack-layers";

// Three 3D cards: the interface, the server and the database of a website.
export async function Stack() {
  const skills = await getSkills();

  const layers = stackLayers.map(({ title, text, skills: names }) => ({
    title,
    text,
    skills: names
      .map((name) => skills.find((skill) => skill.name === name))
      .filter(Boolean)
      .map(({ name, level }) => ({ name, level: skillLevels.find(({ value }) => value === level)?.label })),
  }));

  return (
    <section aria-labelledby="stack-heading" className="overflow-hidden py-16 md:py-24">
      <Container>
        <LayerCards layers={layers} />
      </Container>
    </section>
  );
}
