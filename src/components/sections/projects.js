import { Section } from "@/components/layout/section";
import { ProjectList } from "@/components/project/project-list";
import { TextLink } from "@/components/ui/text-link";
import { getProjects } from "@/lib/content";

export async function Projects() {
  const projects = await getProjects();

  return (
    <Section
      id="projects"
      title="Projects"
      intro="Things I have built, with the code open to read."
      action={<TextLink href="/projects">All projects</TextLink>}
    >
      <ProjectList projects={projects.slice(0, 3)} />
    </Section>
  );
}
