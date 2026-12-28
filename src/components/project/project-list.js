import { Reveal } from "@/components/motion/reveal";
import { EmptyState } from "@/components/ui/empty-state";
import { TextLink } from "@/components/ui/text-link";
import { getSocialLinks } from "@/lib/content";
import { ProjectCard } from "./project-card";

// The first project is shown large, the others in two columns.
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
