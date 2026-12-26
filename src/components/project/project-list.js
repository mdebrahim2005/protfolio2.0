import { Reveal } from "@/components/motion/reveal";
import { EmptyState } from "@/components/ui/empty-state";
import { TextLink } from "@/components/ui/text-link";
import { ProjectCard } from "./project-card";

// The first project is shown large, the others in two columns.
export function ProjectList({ projects, headingLevel }) {
  if (projects.length === 0) {
    return (
      <EmptyState title="No projects here yet">
        <p>My code is on GitHub in the meantime.</p>
        <TextLink href="https://github.com/mdebrahim2005">Open GitHub</TextLink>
      </EmptyState>
    );
  }

  const [first, ...others] = projects;

  return (
    <div className="grid gap-x-8 gap-y-14 md:grid-cols-2 md:gap-y-20">
      <Reveal className="md:col-span-2">
        <ProjectCard project={first} headingLevel={headingLevel} wide />
      </Reveal>
      {others.map((project, index) => (
        <Reveal key={project.slug} delay={(index % 2) * 0.1}>
          <ProjectCard project={project} headingLevel={headingLevel} />
        </Reveal>
      ))}
    </div>
  );
}
