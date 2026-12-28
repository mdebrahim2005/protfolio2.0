import { notFound } from "next/navigation";
import { Container } from "@/components/layout/container";
import { AnimatedText } from "@/components/motion/animated-text";
import { ProjectCover } from "@/components/project/project-cover";
import { ProjectLinks } from "@/components/project/project-links";
import { TextLink } from "@/components/ui/text-link";
import { cn } from "@/lib/cn";
import { getProject, getProjects } from "@/lib/content";
import { staticSlugs } from "@/lib/static-slugs";

// Build each page once as static HTML. Unknown slugs get a real 404 status.
export const ensureStatic = "navigation";

export async function generateStaticParams() {
  return staticSlugs(await getProjects());
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return { title: "Project not found" };

  return {
    title: project.title,
    description: project.summary,
    alternates: { canonical: `/projects/${slug}` },
  };
}

export default async function ProjectPage({ params }) {
  const { slug } = await params;
  const projects = await getProjects();
  const index = projects.findIndex((project) => project.slug === slug);
  if (index === -1) notFound();

  const project = projects[index];
  const next = projects[(index + 1) % projects.length];

  return (
    <Container as="article" className="py-10 md:py-14">
      <TextLink href="/projects">All projects</TextLink>
      <h1 className="mt-6 text-display">
        <AnimatedText text={project.title} immediate />
      </h1>
      <p className="mt-5 max-w-2xl text-lead text-muted">{project.summary}</p>
      <ProjectLinks project={project} className="mt-8" />

      <ProjectCover
        project={project}
        index={index}
        sizes="(min-width: 1240px) 1100px, 100vw"
        preload
        className={cn("mt-12 min-h-60 rounded-card", project.cover && "md:min-h-[32rem]")}
      />

      <div className="mt-14 grid gap-12 md:grid-cols-2 lg:gap-20">
        <div>
          <h2 className="text-subheading">How it works</h2>
          <p className="mt-4 max-w-prose whitespace-pre-line text-muted">{project.details}</p>
          {project.skills.length > 0 && (
            <ul aria-label="Built with" className="mt-6 flex flex-wrap gap-2.5">
              {project.skills.map((skill) => (
                <li key={skill} className="rounded-full bg-surface px-4 py-1.5">
                  {skill}
                </li>
              ))}
            </ul>
          )}
          <ProjectLinks project={project} className="mt-8" />
        </div>
        {project.features.length > 0 && (
          <div>
            <h2 className="text-subheading">What it does</h2>
            <ul className="mt-3">
              {project.features.map((feature) => (
                <li key={feature} className="border-b border-border py-3.5">
                  {feature}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {next.slug !== project.slug && (
        <p className="mt-16 flex flex-wrap items-center gap-x-4 border-t border-border pt-8">
          <span className="text-muted">Next project</span>
          <TextLink href={`/projects/${next.slug}`}>{next.title}</TextLink>
        </p>
      )}
    </Container>
  );
}
