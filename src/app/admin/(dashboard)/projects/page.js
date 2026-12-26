import { ResourceManager } from "@/components/admin/resource-manager";

export const metadata = { title: "Projects" };

export default function ProjectsAdminPage() {
  return <ResourceManager name="projects" />;
}
