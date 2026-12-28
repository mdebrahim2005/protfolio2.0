import { Reveal } from "@/components/motion/reveal";
import { EmptyState } from "@/components/ui/empty-state";
import { TextLink } from "@/components/ui/text-link";
import { getSocialLinks } from "@/lib/content";
import { ProjectCard } from "./project-card";

export async function ProjectList({ projects, headingLevel }) {
  if (projects.length === 0) {
    const github = (await getSocialLinks()).find((link) => link.label === "GitHub");
    return (
      <EmptyState title="No projects here yet">
        <p>The first one is on its way.</p>
        {github && <TextLink href={github.href}>See my code on GitHub</TextLink>}
      </EmptyState>
    );
  }

  return (
    <div className="grid gap-6 md:gap-7">
      {projects.map((project, index) => (
        <Reveal key={project.slug}>
          <ProjectCard project={project} index={index} headingLevel={headingLevel} />
        </Reveal>
      ))}
    </div>
  );
}
