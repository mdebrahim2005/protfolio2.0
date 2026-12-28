import { Container } from "@/components/layout/container";
import { AnimatedText } from "@/components/motion/animated-text";
import { ProjectList } from "@/components/project/project-list";
import { getProjects } from "@/lib/content";
import { pageMetadata } from "@/lib/page-metadata";

export function generateMetadata() {
  return pageMetadata("projects", "/projects");
}

export default async function ProjectsPage() {
  const projects = await getProjects();

  return (
    <Container className="py-14 md:py-20">
      <h1 className="text-display">
        <AnimatedText text="Projects" immediate />
      </h1>
      <div className="mt-12">
        <ProjectList projects={projects} headingLevel="h2" />
      </div>
    </Container>
  );
}
