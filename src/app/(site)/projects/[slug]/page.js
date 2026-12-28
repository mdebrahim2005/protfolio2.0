import { notFound } from "next/navigation";
import { Container } from "@/components/layout/container";
import { AnimatedText } from "@/components/motion/animated-text";
import { ProjectCover } from "@/components/project/project-cover";
import { Button } from "@/components/ui/button";
import { TextLink } from "@/components/ui/text-link";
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

function LinedList({ items }) {
  return (
    <ul className="mt-5 border-t border-border">
      {items.map((item) => (
        <li key={item} className="border-b border-border py-3.5">
          {item}
        </li>
      ))}
    </ul>
  );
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
      <div className="mt-8 flex flex-wrap gap-3">
        {project.liveUrl && <Button href={project.liveUrl}>Open the live site</Button>}
        {project.repoUrl && (
          <Button href={project.repoUrl} variant="secondary">
            Read the code
          </Button>
        )}
      </div>

      <div className="mt-12">
        <ProjectCover project={project} sizes="(min-width: 1152px) 1088px, 100vw" preload />
      </div>

      <div className="mt-14 grid gap-12 md:grid-cols-[3fr_2fr] lg:gap-20">
        <div>
          {project.features.length > 0 && (
            <div className="mb-12">
              <h2 className="text-subheading">What it does</h2>
              <LinedList items={project.features} />
            </div>
          )}
          <h2 className="text-subheading">How it works</h2>
          <p className="mt-4 max-w-prose whitespace-pre-line">{project.details}</p>
        </div>
        {project.skills.length > 0 && (
          <div>
            <h2 className="text-subheading">Built with</h2>
            <LinedList items={project.skills} />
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
