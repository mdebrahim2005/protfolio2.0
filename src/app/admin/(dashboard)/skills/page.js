import { ResourceManager } from "@/components/admin/resource-manager";

export const metadata = { title: "Skills" };

export default function SkillsAdminPage() {
  return <ResourceManager name="skills" />;
}
