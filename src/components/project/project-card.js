import Link from "next/link";
import { cn } from "@/lib/cn";
import { ProjectCover } from "./project-cover";

// `wide` places the cover beside the text. The link covers the whole card.
export function ProjectCard({ project, wide = false, headingLevel: Heading = "h3" }) {
  return (
    <article
      className={cn("group relative grid gap-5", wide && "md:grid-cols-[3fr_2fr] md:items-center md:gap-10")}
    >
      <ProjectCover
        project={project}
        sizes={wide ? "(min-width: 768px) 60vw, 100vw" : "(min-width: 768px) 50vw, 100vw"}
      />
      <div>
        <Heading className={wide ? "text-heading" : "text-subheading"}>
          <Link
            href={`/projects/${project.slug}`}
            className="decoration-accent decoration-2 underline-offset-4 group-hover:underline after:absolute after:inset-0"
          >
            {project.title}
          </Link>
        </Heading>
        <p className="mt-3 max-w-prose">{project.summary}</p>
        <p className="mt-3 text-small text-muted">{project.skills.join(", ")}</p>
      </div>
    </article>
  );
}
