import { TextLink } from "@/components/ui/text-link";
import { cn } from "@/lib/cn";
import { ProjectCover } from "./project-cover";
import { ProjectLinks } from "./project-links";

// The picture is left and right in turn. Tilt follows the mouse over the whole <article>.
export function ProjectCard({ project, index, headingLevel: Heading = "h3" }) {
  const isPictureRight = index % 2 === 1;

  return (
    <article
      className={cn(
        "grid overflow-hidden rounded-card bg-surface",
        isPictureRight ? "md:grid-cols-[1fr_1.35fr]" : "md:grid-cols-[1.35fr_1fr]",
      )}
    >
      <ProjectCover
        project={project}
        index={index}
        sizes="(min-width: 1240px) 650px, (min-width: 768px) 57vw, 100vw"
        className={cn("min-h-60 md:min-h-96", isPictureRight && "md:order-last")}
      />
      <div className="self-center p-7 md:p-10">
        <Heading className="text-subheading">{project.title}</Heading>
        <p className="mt-3 max-w-prose text-muted">{project.summary}</p>
        {project.skills.length > 0 && <p className="mt-3 text-small text-muted">{project.skills.join(", ")}</p>}
        <ProjectLinks project={project} className="mt-6" />
        <TextLink href={`/projects/${project.slug}`} className="mt-3">
          Read more<span className="sr-only"> about {project.title}</span>
        </TextLink>
      </div>
    </article>
  );
}
